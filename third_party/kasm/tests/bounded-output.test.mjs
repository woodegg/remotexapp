import test from 'node:test';
import {mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const source=process.env.KASM_SERVER_SOURCE;
test('applied native descriptor output never waits for a nonreader and stays bounded', {skip:!source},()=>{
  const work=mkdtempSync(join(tmpdir(),'native-output-'));
  try {
    execFileSync(process.env.KASM_TEST_CXX||'c++',['-std=c++20','-g','-pthread','-fsanitize=address,undefined','-fno-omit-frame-pointer',
      '-I'+join(source,'common'),fileURLToPath(new URL('bounded-output.cpp',import.meta.url)),
      ...['rdr/BufferedOutStream.cxx','rdr/FdOutStream.cxx','rdr/Exception.cxx','rfb/util.cxx'].map(n=>join(source,'common',n)),
      '-o',join(work,'test')]);
    execFileSync(join(work,'test'),[],{env:{...process.env,ASAN_OPTIONS:'detect_leaks=1:halt_on_error=1'},timeout:10000});
  } finally {rmSync(work,{recursive:true,force:true});}
});
