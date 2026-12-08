import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

test('native C and C++ builds normalize assertion/source paths before packaging',()=>{
  const result=execFileSync('python3',['-c',String.raw`
from pathlib import Path
import importlib.util, subprocess, tempfile, os, shlex
spec=importlib.util.spec_from_file_location('kasm_build', 'scripts/build-kasm-component.py')
builder=importlib.util.module_from_spec(spec);spec.loader.exec_module(builder)
os.environ.pop('CFLAGS',None);os.environ.pop('CXXFLAGS',None)
with tempfile.TemporaryDirectory(prefix='native-build-path-') as temporary:
    root=Path(temporary)
    for compiler,suffix in [('cc','c'),('c++','cpp')]:
        normalized=[]
        for name in ['first build','second build']:
            work=root/name;work.mkdir(exist_ok=True)
            source=work/('probe.'+suffix)
            source.write_text('#include <stdio.h>\nint main(void) { puts(__FILE__); return 0; }\n')
            old=work/('old-'+suffix);new=work/('new-'+suffix)
            subprocess.run([compiler,'-g',str(source),'-o',str(old)],cwd=work,check=True,capture_output=True)
            assert subprocess.check_output([str(old)],text=True).strip()==str(source)
            subprocess.run([compiler,'-g',*builder.source_path_flags(work),str(source),'-o',str(new)],cwd=work,check=True,capture_output=True)
            assert subprocess.check_output([str(new)],text=True).strip()=='/usr/src/remotexapp-kasm/probe.'+suffix
            assert str(work).encode() not in subprocess.check_output(['strings',str(new)])
            normalized.append(new.read_bytes())
        assert normalized[0]==normalized[1], 'Changing builder directory changed normalized binary'
        source.write_text('#ifndef __OPTIMIZE__\n#error configure lost its optimization defaults\n#endif\nint main(void) { return 0; }\n')
        flags=builder.native_build_environment(work)['CFLAGS' if suffix=='c' else 'CXXFLAGS']
        subprocess.run([compiler,*shlex.split(flags),str(source),'-o',str(work/'optimized')],cwd=work,check=True,capture_output=True)
        os.environ['CFLAGS']='-O0';os.environ['CXXFLAGS']=''
        supplied=builder.native_build_environment(work)
        assert '-O2' not in supplied['CFLAGS'] and '-O0' in supplied['CFLAGS']
        assert '-O2' not in supplied['CXXFLAGS']
        os.environ.pop('CFLAGS');os.environ.pop('CXXFLAGS')
print('native source paths normalized for C and C++')
`],{encoding:'utf8'});
  assert.match(result,/native source paths normalized for C and C\+\+/);
});
