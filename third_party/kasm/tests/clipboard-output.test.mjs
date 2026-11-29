import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('native delivery credit retains the latest A-B-A snapshot and rejects stale receipts', () => {
  const patch=readFileSync(new URL('../patches/0032-server-nonblocking-clipboard-output.patch', import.meta.url),'utf8');
  const section=patch.split('+++ b/common/rfb/NativeClipboardOutput.h\n')[1]?.split('\n--- ')[0];
  assert.ok(section);
  const header=section.split('\n').filter(line=>line.startsWith('+')).map(line=>line.slice(1)).join('\n')+'\n';
  const work=mkdtempSync(join(tmpdir(),'clipboard-output-'));
  try {
    writeFileSync(join(work,'NativeClipboardOutput.h'),header);
    writeFileSync(join(work,'test.cpp'),readFileSync(new URL('clipboard-output.cpp',import.meta.url)));
    execFileSync(process.env.KASM_TEST_CXX||'c++',['-std=c++11','-g','-fsanitize=address,undefined','-fno-omit-frame-pointer',join(work,'test.cpp'),'-o',join(work,'test')]);
    execFileSync(join(work,'test'),[],{env:{...process.env,ASAN_OPTIONS:'detect_leaks=1:halt_on_error=1'}});
  } finally {rmSync(work,{recursive:true,force:true});}
});
