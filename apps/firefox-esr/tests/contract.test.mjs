import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const manifest = JSON.parse(readFileSync('apps/firefox-esr/manifest.json'));
const session = readFileSync('apps/firefox-esr/session.sh', 'utf8');

test('Firefox owns its persistent WebDriver BiDi contract', () => {
  assert.equal(manifest.driverVersion, '3.0.2');
  assert.deepEqual([manifest.runMode, manifest.singleton, manifest.profileRef], ['shared', true, 'default']);
  assert.deepEqual([manifest.server.geometry, manifest.server.depth, manifest.server.frameRate, manifest.server.allowClientResize], ['1280x720', 16, 5, true]);
  assert.deepEqual([manifest.session.activation, manifest.session.vacantTimeout, manifest.session.vacantAction], ['on-attach', '6h', 'stop-instance']);
  assert.deepEqual([manifest.driver.config.protocol, manifest.driver.config.path], ['webdriver-bidi', '/session']);
  assert.match(session, /REMOTEXAPP_RESOURCES/);
  assert.match(session, /session\.status/);
  assert.match(session, /--detail-json/);
  assert.doesNotMatch(session, /REMOTEXAPP_CONTROL_/);
});

function launchWithPathFirefox(available) {
  const root = mkdtempSync(join(tmpdir(), 'firefox-path-test-'));
  const bin = join(root, 'runtime bin');
  const runtime = join(root, 'runtime');
  const core = join(root, 'core');
  for (const dir of [bin, runtime, core]) mkdirSync(dir);
  for (const name of ['mkdir', 'dirname', 'seq', 'sleep', 'rm', 'cat']) {
    symlinkSync(`/bin/${name}`, join(bin, name));
  }
  copyFileSync('apps/firefox-esr/session.sh', join(root, 'session.sh'));
  writeFileSync(join(root, 'probe.py'), 'raise SystemExit(1)\n');
  writeFileSync(join(core, 'session-status.sh'), 'session_status_report() { :; }\n');
  writeFileSync(join(bin, 'matchbox-window-manager'), '#!/bin/sh\nprintf started >"$TEST_WM_MARKER"\n', { mode:0o700 });
  writeFileSync(join(bin, 'xdotool'), '#!/bin/sh\nexit 1\n', { mode:0o700 });
  if (available) {
    writeFileSync(join(bin, 'firefox-esr'), '#!/bin/sh\nprintf "%s\\0" "$@" >"$TEST_FIREFOX_ARGV"\nprintf "%s\\n" "$MOZ_APP_REMOTINGNAME" "$MOZ_CRASHREPORTER_DISABLE" "$MOZ_ENABLE_WAYLAND" >"$TEST_FIREFOX_ENV"\nexit 42\n', { mode:0o700 });
  }
  const startUrl = `https://example.com/?literal=spaces &;$(touch ${root}/injected)`;
  const parameters = join(root, 'parameters.json');
  const resources = join(root, 'resources.json');
  const config = join(root, 'config.json');
  writeFileSync(parameters, JSON.stringify({ startUrl }));
  writeFileSync(resources, JSON.stringify({ control:{ address:'127.0.0.1', port:65534 } }));
  writeFileSync(config, JSON.stringify({ protocol:'webdriver-bidi', path:'/session' }));
  const result = spawnSync('/bin/sh', [join(root, 'session.sh')], {
    encoding:'utf8', timeout:5000,
    env:{ ...process.env, PATH:bin, HOME:root, DISPLAY:':65534', WAYLAND_DISPLAY:'',
      REMOTEXAPP_RUNTIME:runtime, REMOTEXAPP_PARAMETERS:parameters,
      REMOTEXAPP_RESOURCES:resources, REMOTEXAPP_DRIVER_CONFIG:config,
      REMOTEXAPP_STATUS_PATH:join(runtime, 'status.json'),
      REMOTEXAPP_SESSION_SERVICES:'core-v1', REMOTEXAPP_CORE_DRIVER_DIR:core,
      TEST_WM_MARKER:join(root, 'wm-started'), TEST_FIREFOX_ARGV:join(root, 'argv'),
      TEST_FIREFOX_ENV:join(root, 'environment') },
  });
  return { root, runtime, result, startUrl };
}

test('Firefox executes its PATH dependency from a directory with spaces and preserves literal arguments', () => {
  const { root, runtime, result, startUrl } = launchWithPathFirefox(true);
  try {
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Firefox ESR exited before its browser window became ready/);
    assert.ok(existsSync(join(root, 'argv')), 'the declared PATH executable must actually run');
    assert.deepEqual(readFileSync(join(root, 'argv'), 'utf8').split('\0'), [
      '--no-remote', '--new-instance', '--profile', join(root, '.mozilla/firefox-remote'),
      '--remote-debugging-port', '65534', startUrl, '',
    ]);
    assert.equal(readFileSync(join(root, 'environment'), 'utf8'), 'firefox-esr\n1\n0\n');
    assert.equal(existsSync(join(root, 'injected')), false);
    assert.equal(existsSync(join(runtime, 'firefox-esr-process.pid')), false);
    assert.equal(existsSync(join(runtime, 'firefox-esr.pid')), false);
  } finally {
    rmSync(root, { recursive:true, force:true });
  }
});

test('Firefox rejects a missing PATH dependency before launching window manager or browser', () => {
  const { root, result } = launchWithPathFirefox(false);
  try {
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Firefox ESR executable is unavailable on PATH/);
    assert.equal(existsSync(join(root, 'wm-started')), false);
    assert.equal(existsSync(join(root, 'argv')), false);
  } finally {
    rmSync(root, { recursive:true, force:true });
  }
});

test('Firefox preserves native IME focus without disabling BiDi recommended preferences', () => {
  const preferences = session.match(/cat >"\$profile_dir\/user.js" <<'EOF'\n([\s\S]*?)\nEOF/)[1];
  assert.match(preferences, /user_pref\("focusmanager\.testmode", false\);/);
  assert.doesNotMatch(preferences, /user_pref\("remote\.prefs\.recommended", false\)/);
  assert.ok(session.indexOf('focusmanager.testmode') < session.indexOf('--remote-debugging-port'));
  assert.match(session, /--remote-debugging-port "\$control_port"/);
  assert.match(session, /select\(\. == "127\.0\.0\.1"\)/);
});

test('Firefox rewrites stale test-mode preferences on every profile launch', () => {
  const profile = mkdtempSync(join(tmpdir(), 'firefox-prefs-test-'));
  try {
    const block = session.match(/cat >"\$profile_dir\/user.js" <<'EOF'\n[\s\S]*?\nEOF/)[0];
    for (const previous of ['', 'user_pref("focusmanager.testmode", true);\n']) {
      writeFileSync(join(profile, 'user.js'), previous);
      execFileSync('/bin/sh', ['-eu', '-c', block], { env:{ ...process.env, profile_dir:profile } });
      const actual = readFileSync(join(profile, 'user.js'), 'utf8');
      assert.match(actual, /user_pref\("focusmanager\.testmode", false\);/);
      assert.doesNotMatch(actual, /user_pref\("focusmanager\.testmode", true\);/);
    }
  } finally {
    rmSync(profile, { recursive:true, force:true });
  }
});
