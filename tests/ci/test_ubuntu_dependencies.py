import importlib.util
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location(
    "ubuntu_apt", ROOT / "scripts/ci/configure-ubuntu-apt.py")
APT = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(APT)


class UbuntuDependenciesTest(unittest.TestCase):
    def test_mirrors_preserve_repository_policy(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "sources.list.d").mkdir()
            for name in ["apt-mirrors.txt", "apt-security-mirrors.txt"]:
                (root / name).write_text("http://regional.invalid/ubuntu/\n")
            sources = root / "sources.list.d/ubuntu.sources"
            sources.write_text(
                "Types: deb\nURIs: http://us-east-1.ec2.archive.ubuntu.com/ubuntu\n"
                "Suites: noble noble-updates\nComponents: main universe\n"
                "Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n")
            legacy = root / "sources.list"
            legacy.write_text("deb https://eu-west-1.ec2.archive.ubuntu.com/ubuntu/ noble main\n")
            third_party = root / "sources.list.d/other.list"
            other = "deb [signed-by=/example/key] https://packages.example/ubuntu/ stable main\n"
            third_party.write_text(other)
            lookalike = root / "sources.list.d/lookalike.list"
            invalid = "deb https://us.ec2.archive.ubuntu.com/ubuntu/other noble main\n"
            lookalike.write_text(invalid)
            APT.configure(root)
            self.assertEqual((root / "apt-mirrors.txt").read_text(), "https://archive.ubuntu.com/ubuntu/\n")
            self.assertEqual((root / "apt-security-mirrors.txt").read_text(), "https://security.ubuntu.com/ubuntu/\n")
            self.assertIn("URIs: https://archive.ubuntu.com/ubuntu/\n", sources.read_text())
            self.assertIn("Suites: noble noble-updates\nComponents: main universe\nSigned-By:", sources.read_text())
            self.assertEqual(legacy.read_text(), "deb https://archive.ubuntu.com/ubuntu/ noble main\n")
            self.assertEqual(third_party.read_text(), other)
            self.assertEqual(lookalike.read_text(), invalid)
            before = {p: p.read_bytes() for p in root.rglob("*") if p.is_file()}
            APT.configure(root)
            self.assertEqual(before, {p: p.read_bytes() for p in before})

    def test_missing_optional_sources_are_not_created(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            APT.configure(root)
            self.assertEqual(list(root.iterdir()), [])

    def run_installer(self, profile, fail=""):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            peer = root / "peer"
            peer.write_text("""#!/usr/bin/env python3
import json, os, sys
from pathlib import Path
name = Path(sys.argv[0]).name
args = sys.argv[1:]
with open(os.environ['CI_PEER_LOG'], 'a') as log:
    log.write(json.dumps([name, *args]) + '\\n')
if name == 'sudo':
    if args[0] == 'python3':
        if os.environ.get('CI_PEER_FAIL') == 'configure':
            sys.exit(42)
        sys.exit(0)  # never configure the test machine's /etc/apt
    os.execvp(args[0], args)
if (name == 'apt-get' and os.environ.get('CI_PEER_FAIL') in args) or name == os.environ.get('CI_PEER_FAIL'):
    sys.exit(42)
""")
            peer.chmod(0o755)
            for name in ["sudo", "apt-get", "npm"]:
                (root / name).symlink_to(peer)
            log = root / "commands.jsonl"
            env = dict(os.environ, PATH=str(root) + os.pathsep + os.environ["PATH"],
                       CI_PEER_LOG=str(log), CI_PEER_FAIL=fail)
            result = subprocess.run(["bash", str(ROOT / "scripts/ci/install-dependencies.sh"), profile],
                                    env=env, capture_output=True, text=True)
            calls = [json.loads(line) for line in log.read_text().splitlines()] if log.exists() else []
            return result, calls

    def test_profiles_bounds_and_package_sets(self):
        base = ["libx11-dev", "libxtst-dev", "libxdo-dev", "ripgrep"]
        x11 = ["xvfb", "xclip", "dbus-x11", "xfce4-clipman", "xfce4-settings", "libglib2.0-bin"]
        for profile, packages in [("check", base + x11), ("candidate", base + ["rsync"] + x11),
                                  ("release", ["ripgrep"])]:
            with self.subTest(profile=profile):
                result, calls = self.run_installer(profile)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(calls[0][0:2], ["sudo", "python3"])
                self.assertEqual(calls[0][-1], "/etc/apt")
                apt = [call[1:] for call in calls if call[0] == "apt-get"]
                options = ["-o", "Acquire::Retries=2", "-o", "Acquire::http::Timeout=15",
                           "-o", "Acquire::https::Timeout=15"]
                self.assertEqual(apt, [options + ["update"], options + ["install", "--yes"] + packages])
                npm = [call for call in calls if call[0] == "npm"]
                self.assertEqual(len(npm), 0 if profile == "release" else 1)
                if npm:
                    self.assertEqual(npm[0][1:], ["install", "--global", "esbuild@0.20.1",
                                     "--fetch-retries=2", "--fetch-timeout=30000", "--fetch-retry-maxtimeout=10000"])

    def test_failures_stop_setup(self):
        for stage in ["configure", "update", "install", "npm"]:
            with self.subTest(stage=stage):
                result, calls = self.run_installer("check", fail=stage)
                self.assertEqual(result.returncode, 42)
                if stage != "npm":
                    self.assertFalse(any(call[0] == "npm" for call in calls))
                if stage == "configure":
                    self.assertFalse(any(call[0] == "apt-get" for call in calls))
                if stage == "update":
                    self.assertFalse(any(call[0] == "apt-get" and "install" in call for call in calls))

    def test_invalid_profile_has_no_side_effects(self):
        result, calls = self.run_installer("unknown")
        self.assertEqual(result.returncode, 2)
        self.assertEqual(calls, [])


if __name__ == "__main__":
    unittest.main()
