"""Real Linux process ownership checks for the long-run resource sampler."""
import contextlib
import errno
import os
from pathlib import Path
import json
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch

from process_resources import ProcessFamily, arguments, role


class ProcessResourcesTest(unittest.TestCase):
    def test_detached_companion_requires_both_handler_name_and_private_marker(self):
        # A detached handler is not a descendant of Chrome. Including every
        # same-UID handler would also include unrelated browser profiles.
        processes = []
        with tempfile.TemporaryDirectory(prefix='rx-resource-owner-') as marker:
            try:
                for executable, extra in [
                        ('owned-root', 'owned-resource-root'),
                        ('/owned/chrome_crashpad_handler', '--database=' + marker),
                        ('/owned/chrome_crashpad_handler', '--database=/unrelated-profile'),
                        ('/owned/unrelated-handler', '--database=' + marker)]:
                    processes.append(subprocess.Popen(
                        [executable, '-c', 'import time;time.sleep(20)', extra],
                        executable=sys.executable))
                root, selected, unrelated, wrong_name = processes
                family = ProcessFamily(root.pid, root_argument='owned-resource-root',
                                       detached_marker=marker)
                sample = family.sample()
                self.assertTrue(sample['completeStableFamily'], sample)
                self.assertEqual({row['pid'] for row in sample['processes']},
                                 {root.pid, selected.pid})
                self.assertNotIn(unrelated.pid, family.members())
                self.assertNotIn(wrong_name.pid, family.members())
                self.assertEqual(next(row['role'] for row in sample['processes']
                                      if row['pid'] == selected.pid), 'crashpad')
            finally:
                for process in processes:
                    process.terminate()
                    process.wait(timeout=3)

    def test_chrome_process_title_preserves_renderer_and_utility_roles(self):
        # Exercise the actual Linux argv[0] form, not a mocked /proc record.
        title = '/opt/google/chrome/chrome --type=utility --utility-sub-type=audio.mojom.AudioService'
        process = subprocess.Popen([title], executable='/bin/cat',
                                   stdin=subprocess.PIPE, stdout=subprocess.DEVNULL)
        try:
            deadline = time.monotonic() + 2
            args = arguments(process.pid)
            while not args and process.poll() is None and time.monotonic() < deadline:
                time.sleep(.01)
                args = arguments(process.pid)
            self.assertEqual(args[0], '/opt/google/chrome/chrome')
            self.assertEqual(role(args),
                             'utility:audio.mojom.AudioService')
            self.assertEqual(role(['/opt/google/chrome/chrome', '--type=renderer']),
                             'renderer')
        finally:
            process.stdin.close()
            process.terminate()
            process.wait(timeout=3)

    def test_family_includes_real_child_but_excludes_sibling_and_rejects_wrong_identity(self):
        # Both children are owned by this test. Only the child of the qualified
        # root belongs to its measured family, even though all share a UID.
        program = '''import subprocess,sys,json,time
child=subprocess.Popen([sys.executable,'-c','import time;data=bytearray(12*1024*1024);time.sleep(20)'])
print(json.dumps({'child':child.pid}),flush=True)
try:sys.stdin.read()
finally:child.terminate();child.wait(timeout=3)
'''
        root = subprocess.Popen([sys.executable, '-u', '-c', program, 'owned-resource-root'],
                                stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
        sibling = subprocess.Popen([sys.executable, '-c', 'import time;time.sleep(20)'])
        try:
            child = json.loads(root.stdout.readline())['child']
            family = ProcessFamily(root.pid, root_argument='owned-resource-root')
            sample = family.sample()
            self.assertTrue(sample['completeStableFamily'], sample)
            self.assertEqual({row['pid'] for row in sample['processes']}, {root.pid, child})
            self.assertNotIn(sibling.pid, family.members())
            self.assertGreater(sample['totalsKiB']['Pss_Anon'], 0)
            self.assertEqual(sample['totalsKiB']['PssAnonPlusSwapPss'],
                             sample['totalsKiB']['Pss_Anon'] + sample['totalsKiB']['SwapPss'])
            with self.assertRaisesRegex(RuntimeError, 'command-line'):
                ProcessFamily(root.pid, root_argument='unrelated-resource-root')
            family.root['startTicks'] += 1
            with self.assertRaisesRegex(RuntimeError, 'identity'):
                family.sample()
        finally:
            root.stdin.close()
            with contextlib.suppress(subprocess.TimeoutExpired):
                root.wait(timeout=5)
            if root.poll() is None:
                root.kill()
                root.wait(timeout=3)
            root.stdout.close()
            sibling.terminate()
            sibling.wait(timeout=3)


class ProcessResourcesExitRaceTest(unittest.TestCase):
    def child(self):
        child = subprocess.Popen(
            [sys.executable, '-u', '-c',
             'import time;print("ready",flush=True);time.sleep(30)'],
            stdout=subprocess.PIPE, text=True)

        def cleanup():
            child.stdout.close()
            if child.poll() is None:
                child.terminate()
                child.wait(timeout=5)

        self.addCleanup(cleanup)
        self.assertEqual(child.stdout.readline(), 'ready\n')
        child.stdout.close()
        return child

    def sampled_failure(self, child, error):
        family = ProcessFamily(os.getpid())
        self.assertIn(child.pid, family.members())
        original = Path.read_text
        target = Path('/proc', str(child.pid), 'smaps_rollup')

        def read(path, *args, **kwargs):
            if path == target:
                raise error
            return original(path, *args, **kwargs)

        with patch.object(Path, 'read_text', read):
            return family.sample()

    def test_actual_kernel_esrch_after_owned_child_exit_is_explicit_churn(self):
        child = self.child()
        family = ProcessFamily(os.getpid())
        self.assertIn(child.pid, family.members())
        original = Path.read_text
        target = Path('/proc', str(child.pid), 'smaps_rollup')
        events = []

        def read(path, *args, **kwargs):
            if path == target:
                # Force the real kernel race after open, not a mocked ESRCH.
                with path.open() as opened:
                    child.terminate()
                    child.wait(timeout=5)
                    try:
                        return opened.read()
                    except ProcessLookupError as error:
                        events.append(error.errno)
                        raise
            return original(path, *args, **kwargs)

        with patch.object(Path, 'read_text', read):
            sample = family.sample()
        self.assertEqual(events, [errno.ESRCH])
        self.assertEqual(sample['unreadable'], [])
        self.assertIn(child.pid, sample['exitedDuringSample'])
        self.assertFalse(sample['completeStableFamily'])
        self.assertFalse(any(row['pid'] == child.pid for row in sample['processes']))

    def test_live_permission_denial_remains_unreadable(self):
        child = self.child()
        sample = self.sampled_failure(child, PermissionError(errno.EACCES, 'test'))
        self.assertFalse(sample['completeStableFamily'])
        self.assertTrue(any(row['pid'] == child.pid for row in sample['unreadable']))
        self.assertNotIn(child.pid, sample['exitedDuringSample'])

    def test_live_process_esrch_without_identity_proof_is_unreadable(self):
        child = self.child()
        sample = self.sampled_failure(child, ProcessLookupError(errno.ESRCH, 'test'))
        self.assertTrue(any(row['pid'] == child.pid for row in sample['unreadable']))
        self.assertNotIn(child.pid, sample['exitedDuringSample'])

    def test_live_missing_rollup_is_unreadable_not_a_proved_exit(self):
        child = self.child()
        sample = self.sampled_failure(child, FileNotFoundError(errno.ENOENT, 'test'))
        self.assertTrue(any(row['pid'] == child.pid for row in sample['unreadable']))
        self.assertNotIn(child.pid, sample['exitedDuringSample'])

    def test_real_stable_family_has_nonzero_identity_fenced_pss(self):
        child = self.child()
        sample = ProcessFamily(os.getpid()).sample()
        self.assertTrue(sample['completeStableFamily'])
        self.assertFalse(sample['unreadable'])
        self.assertIn(child.pid, [row['pid'] for row in sample['processes']])
        self.assertGreater(sample['totalsKiB']['Pss_Anon'], 0)


if __name__ == '__main__':
    unittest.main()
