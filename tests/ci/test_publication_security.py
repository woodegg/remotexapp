import importlib.util
import io
import json
import os
from pathlib import Path
import sys
import tarfile
import tempfile
import time
import unittest
from unittest import mock


ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("publication_security", ROOT / "scripts/check-publication-security.py")
SECURITY = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(SECURITY)
READ_DATABASE = SECURITY.read_database
COMMIT = "a" * 40
DATABASE = {"modified": "2026-12-13T00:00:00Z"}


class PublicationSecurityTest(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        self.archive = self.root / "candidate.tar.gz"
        with tarfile.open(self.archive, "w:gz") as archive:
            for name in SECURITY.BINARIES:
                content = ("synthetic binary " + name).encode()
                member = tarfile.TarInfo("remotexapp-test-linux-amd64/bin/" + name)
                member.size = len(content)
                archive.addfile(member, io.BytesIO(content))
        self.checksums = self.root / "SHA256SUMS"
        self.checksums.write_text(SECURITY.digest(self.archive))
        self.evidence = self.root / "candidate-evidence.json"
        self.evidence.write_text(json.dumps({"details": {"version": "test"}}))
        self.output = self.root / "receipt"
        self.calls = []
        for name, value in [("source_identity", COMMIT),
                            ("tool_identity", {"go": "go1.27.5", "govulncheckVersion": "v1.7.0"}),
                            ("read_database", DATABASE)]:
            patch = mock.patch.object(SECURITY, name, return_value=value)
            patch.start()
            self.addCleanup(patch.stop)

    def execute(self, failing=None, mutate=False):
        def runner(argv, log, env):
            name = Path(log).stem
            self.calls.append((name, argv, env))
            Path(log).write_text("synthetic scanner result\n")
            if mutate and name == SECURITY.BINARIES[-1]:
                self.archive.write_bytes(b"changed candidate bytes")
            return 3 if name == failing else 0
        with mock.patch.object(SECURITY, "run_logged", side_effect=runner):
            return SECURITY.qualify(self.archive, self.checksums, self.evidence, COMMIT, self.output)

    def receipt(self):
        return json.loads((self.output / "publication-security.json").read_text())

    def test_success_scans_source_and_each_archived_binary_without_rebuilding(self):
        before = SECURITY.digest(self.archive)
        result = self.execute()
        self.assertEqual(result["status"], "passed")
        self.assertEqual([x[0] for x in self.calls], ["candidate-identity", "source", *SECURITY.BINARIES])
        self.assertEqual(result["inputSHA256"][str(self.archive)], before)
        self.assertEqual(SECURITY.digest(self.archive), before)
        for name, argv, env in self.calls[1:]:
            self.assertEqual(env["GOVULNDB"], "https://vuln.go.dev")
            self.assertIn("https://vuln.go.dev", argv)
            self.assertNotIn("build", argv)
            if name != "source":
                self.assertEqual(Path(argv[-1]).name, name)
        self.assertFalse(result["candidateRebuilt"])

    def test_current_source_finding_blocks_even_with_previously_passed_candidate(self):
        with self.assertRaisesRegex(RuntimeError, "source failed"):
            self.execute(failing="source")
        self.assertEqual([x[0] for x in self.calls], ["candidate-identity", "source"])
        self.assertEqual(self.receipt()["status"], "failed")

    def test_any_archived_binary_finding_blocks_publication(self):
        with self.assertRaisesRegex(RuntimeError, "remotexapp-status failed"):
            self.execute(failing="remotexapp-status")
        self.assertEqual(self.calls[-1][0], "remotexapp-status")
        self.assertEqual(self.receipt()["status"], "failed")

    def test_database_transport_failure_blocks_and_retains_receipt(self):
        with mock.patch.object(SECURITY, "read_database", side_effect=TimeoutError("database unavailable")):
            with self.assertRaisesRegex(TimeoutError, "database unavailable"):
                self.execute()
        self.assertEqual(self.receipt()["status"], "failed")

    def test_database_change_requires_new_complete_scan(self):
        with mock.patch.object(SECURITY, "read_database", side_effect=[DATABASE, {"modified": "2026-12-13T01:00:00Z"}]):
            with self.assertRaisesRegex(ValueError, "database changed"):
                self.execute()
        self.assertEqual(self.receipt()["status"], "failed")

    def test_source_or_candidate_mutation_prevents_a_passing_receipt(self):
        with self.assertRaisesRegex(ValueError, "bytes or source changed"):
            self.execute(mutate=True)
        self.assertEqual(self.receipt()["status"], "failed")

    def test_source_commit_drift_prevents_a_passing_receipt(self):
        with mock.patch.object(SECURITY, "source_identity", side_effect=[COMMIT, "b" * 40]):
            with self.assertRaisesRegex(ValueError, "bytes or source changed"):
                self.execute()
        self.assertEqual(self.receipt()["status"], "failed")

    def test_malformed_database_metadata_is_rejected(self):
        # Exercise the actual HTTP-response parser, not the qualification mock.
        for value in [b"not JSON", b"{}", b'{"modified":"2026-12-13T00:00:00"}']:
            with self.subTest(value=value):
                with mock.patch.object(SECURITY.urllib.request, "urlopen", return_value=io.BytesIO(value)):
                    with self.assertRaises((ValueError, KeyError)):
                        READ_DATABASE()

    def test_receipt_cannot_overwrite_an_earlier_result(self):
        self.execute()
        before = (self.output / "publication-security.json").read_bytes()
        with self.assertRaises(FileExistsError):
            self.execute()
        self.assertEqual((self.output / "publication-security.json").read_bytes(), before)

    def test_timeout_retires_owned_scanner_process_group(self):
        pidfile = self.root / "child.pid"
        code = ("import subprocess,time;from pathlib import Path;"
                "p=subprocess.Popen(['sleep','20']);"
                f"Path({str(pidfile)!r}).write_text(str(p.pid));time.sleep(20)")
        with self.assertRaises(TimeoutError):
            SECURITY.run_logged([sys.executable, "-c", code], self.root / "timeout.log",
                                dict(os.environ), timeout=0.5)
        if pidfile.exists():
            process = Path("/proc") / pidfile.read_text().strip() / "stat"
            deadline = time.monotonic() + 2
            while process.exists() and time.monotonic() < deadline:
                if process.read_text().rsplit(")", 1)[1].split()[0] == "Z":
                    break
                time.sleep(0.02)
            if process.exists():
                self.assertEqual(process.read_text().rsplit(")", 1)[1].split()[0], "Z")
