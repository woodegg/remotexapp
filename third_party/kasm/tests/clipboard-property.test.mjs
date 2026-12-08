import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const source=process.env.KASM_SERVER_SOURCE;
test('applied Xorg clipboard guard accepts bounded INCR Append before allocation', {skip:!source},()=>{
  const input=readFileSync(join(source,'unix/xserver/hw/vnc/vncSelection.c'),'utf8');
  const start=input.indexOf('static int vncProcChangeProperty(ClientPtr client)\n{');
  const end=input.indexOf('#define SEND_EVENT_BIT',start);
  assert(start>=0 && end>start);
  const work=mkdtempSync(join(tmpdir(),'clipboard-property-'));
  try {
    const harness=readFileSync(new URL('clipboard-property.cpp',import.meta.url),'utf8');
    writeFileSync(join(work,'test.cpp'),harness.replace('// INSERT_APPLIED_PROPERTY_GUARD',input.slice(start,end)));
    execFileSync(process.env.KASM_TEST_CXX||'c++',['-std=c++11','-g','-fsanitize=address,undefined','-fno-omit-frame-pointer','-I'+join(source,'common'),join(work,'test.cpp'),'-o',join(work,'test')]);
    execFileSync(join(work,'test'),[],{env:{...process.env,ASAN_OPTIONS:'detect_leaks=1:halt_on_error=1'}});
  } finally {rmSync(work,{recursive:true,force:true});}
});
