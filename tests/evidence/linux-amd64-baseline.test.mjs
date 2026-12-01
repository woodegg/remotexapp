import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

// Minimal executable program headers and GNU property notes; no host CPU or
// compiler is required to prove rejection of the release portability defect.
function executable(mask, { propertySize = 4, propertyType = 0xc0008002 } = {}) {
  const note = mask === null ? Buffer.alloc(0) : Buffer.alloc(32);
  if (mask !== null) {
    note.writeUInt32LE(4, 0);
    note.writeUInt32LE(16, 4);
    note.writeUInt32LE(5, 8);
    note.write('GNU\0', 12);
    note.writeUInt32LE(propertyType, 16);
    note.writeUInt32LE(propertySize, 20);
    note.writeUInt32LE(mask, 24);
  }
  const data = Buffer.alloc(120 + note.length);
  Buffer.from([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1]).copy(data);
  data.writeUInt16LE(2, 16);
  data.writeUInt16LE(62, 18);
  data.writeUInt32LE(1, 20);
  data.writeBigUInt64LE(64n, 32);
  data.writeUInt16LE(56, 54);
  data.writeUInt16LE(1, 56);
  data.writeUInt32LE(4, 64);
  data.writeBigUInt64LE(120n, 72);
  data.writeBigUInt64LE(BigInt(note.length), 96);
  note.copy(data, 120);
  return data;
}

function run(data) {
  const root = mkdtempSync(join(tmpdir(), 'rx-isa-'));
  try {
    const path = join(root, 'gateway');
    writeFileSync(path, data);
    return spawnSync('python3', ['scripts/check-linux-amd64-baseline.py', path], { encoding: 'utf8' });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('baseline and unmarked Go ELF files are accepted', () => {
  for (const mask of [null, 0, 1]) assert.equal(run(executable(mask)).status, 0);
});

test('CGO v2/v3/v4 and unknown required ISA bits are rejected', () => {
  for (const mask of [2, 7, 15, 0x80000001]) {
    const result = run(executable(mask));
    assert.equal(result.status, 1);
    assert.match(result.stderr, /exceeds x86-64 baseline/);
  }
});

test('optional used-ISA property does not raise the required ISA floor', () => {
  assert.equal(run(executable(7, { propertyType: 0xc0010002 })).status, 0);
});

test('malformed, truncated, wrong-architecture and invalid property data fail closed', () => {
  const wrongArch = executable(1);
  wrongArch.writeUInt16LE(183, 18);
  const badHeader = executable(1);
  badHeader.writeBigUInt64LE(10000n, 32);
  for (const data of [Buffer.from('bad'), executable(1).subarray(0, 151), wrongArch, badHeader, executable(1, { propertySize: 8 })]) {
    assert.equal(run(data).status, 1);
  }
});

test('packaging and downloaded-candidate verification both enforce native ISA', () => {
  for (const path of ['scripts/package-release.sh', 'scripts/verify-release-candidate.sh']) {
    assert.match(readFileSync(path, 'utf8'), /check-linux-amd64-baseline\.py/);
  }
});
