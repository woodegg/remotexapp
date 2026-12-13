#!/usr/bin/env python3
"""Requalify unchanged candidate bytes against the current Go vulnerability DB."""
import datetime
import contextlib
import hashlib
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.request


ROOT = Path(__file__).resolve().parents[1]
DATABASE = "https://vuln.go.dev"
BINARIES = ("remotexappd", "novnc-input", "remotexapp-status", "remotexapp-operator-helper")


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def run_logged(argv, log, env, timeout=120):
    """Bound the owned process group, including a go-tool child, on failure."""
    with Path(log).open("wb") as output:
        process = subprocess.Popen(argv, cwd=ROOT, env=env, stdout=output,
                                   stderr=subprocess.STDOUT, start_new_session=True)
        try:
            return process.wait(timeout=timeout)
        except subprocess.TimeoutExpired:
            with contextlib.suppress(ProcessLookupError):
                os.killpg(process.pid, signal.SIGTERM)
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                with contextlib.suppress(ProcessLookupError):
                    os.killpg(process.pid, signal.SIGKILL)
                process.wait(timeout=5)
            raise TimeoutError(f"security command exceeded {timeout} seconds: {Path(argv[0]).name}")


def source_identity():
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT,
                                     text=True, timeout=10).strip()
    dirty = subprocess.check_output(["git", "status", "--porcelain", "--untracked-files=no"],
                                    cwd=ROOT, text=True, timeout=10)
    if dirty:
        raise ValueError("publication source has tracked changes")
    return commit


def tool_identity(env):
    version = subprocess.check_output(["go", "env", "GOVERSION"], cwd=ROOT,
                                      env=env, text=True, timeout=30).strip()
    pin = next(line.split()[1] for line in (ROOT / "go.mod").read_text().splitlines()
               if line.startswith("toolchain "))
    if version != pin:
        raise ValueError(f"publication toolchain {version} does not match {pin}")
    scanner = json.loads(subprocess.check_output(
        ["go", "list", "-m", "-json", "golang.org/x/vuln"], cwd=ROOT,
        env=env, text=True, timeout=30))
    return {"go": version, "govulncheckModule": scanner["Path"],
            "govulncheckVersion": scanner["Version"]}


def read_database():
    request = urllib.request.Request(DATABASE + "/index/db.json",
                                     headers={"Cache-Control": "no-cache"})
    with urllib.request.urlopen(request, timeout=15) as response:
        metadata = json.load(response)
    modified = datetime.datetime.fromisoformat(metadata["modified"].replace("Z", "+00:00"))
    if modified.tzinfo is None:
        raise ValueError("vulnerability database timestamp has no timezone")
    return metadata


def qualify(archive, checksums, evidence, commit, output):
    archive, checksums, evidence, output = map(Path, (archive, checksums, evidence, output))
    output.mkdir(mode=0o700)  # never overwrite an earlier qualification receipt
    receipt = {"status": "failed", "startedAt": time.time(), "commit": commit,
               "databaseURL": DATABASE, "commands": [], "candidateRebuilt": False}
    env = dict(os.environ, GOTOOLCHAIN="local", GOVULNDB=DATABASE)

    def run(name, argv):
        log = output / (name + ".log")
        record = {"name": name, "exit": None, "log": log.name}
        receipt["commands"].append(record)
        result = run_logged(argv, log, env)
        record["exit"] = result
        if result:
            raise RuntimeError(f"{name} failed with exit {result}; publication is blocked")

    try:
        inputs = {str(path): digest(path) for path in (archive, checksums, evidence)}
        receipt["inputSHA256"] = inputs
        if source_identity() != commit:
            raise ValueError("publication source is not the accepted candidate commit")
        receipt["toolchain"] = tool_identity(env)
        run("candidate-identity", [str(ROOT / "scripts/verify-release-candidate.sh"),
                                  str(archive), str(checksums), str(evidence), commit])
        receipt["databaseBefore"] = read_database()
        run("source", ["go", "tool", "govulncheck", "-db", DATABASE, "./..."])
        version = json.loads(evidence.read_text())["details"]["version"]
        with tempfile.TemporaryDirectory(prefix="remotexapp-publication-security-") as directory:
            with tarfile.open(archive) as bundle:
                for name in BINARIES:
                    member = bundle.getmember(f"remotexapp-{version}-linux-amd64/bin/{name}")
                    if not member.isfile():
                        raise ValueError(f"candidate binary is not a regular file: {name}")
                    binary = Path(directory) / name
                    binary.write_bytes(bundle.extractfile(member).read())
                    run(name, ["go", "tool", "govulncheck", "-db", DATABASE,
                               "-mode", "binary", str(binary)])
        receipt["databaseAfter"] = read_database()
        if receipt["databaseBefore"] != receipt["databaseAfter"]:
            raise ValueError("vulnerability database changed during qualification; scan again")
        if source_identity() != commit or inputs != {str(path): digest(path) for path in
                                                     (archive, checksums, evidence)}:
            raise ValueError("candidate bytes or source changed during security qualification")
        receipt["status"] = "passed"
        return receipt
    except BaseException as error:
        receipt["error"] = str(error)
        raise
    finally:
        receipt["finishedAt"] = time.time()
        (output / "publication-security.json").write_text(json.dumps(receipt, indent=2) + "\n")


if __name__ == "__main__":
    if len(sys.argv) != 6:
        raise SystemExit("usage: check-publication-security.py ARCHIVE SHA256SUMS EVIDENCE COMMIT OUTPUT")
    result = qualify(*sys.argv[1:])
    print(f"current publication security passed for {result['commit']}; candidate bytes unchanged")
