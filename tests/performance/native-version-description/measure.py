"""One-variable warm version-description cost; never activates a runtime."""
from pathlib import Path
import hashlib,json,subprocess,sys
root=Path(__file__).resolve().parents[3]
run=subprocess.run(['go','test','./cmd/remotexappd','-run','^$','-bench','^BenchmarkVersionDescriptions$','-benchtime=30x','-count=1'],cwd=root,capture_output=True,text=True,check=True)
cases={}
for line in run.stdout.splitlines():
 if not line.startswith('BenchmarkVersionDescriptions/'):continue
 fields=line.split();name=fields[0].split('/')[1].rsplit('-',1)[0]
 cases[name]={'operations':int(fields[1]),**{fields[i+1]:float(fields[i]) for i in range(2,len(fields)-1,2)}}
assert set(cases)=={'verify-every-description','metadata-fenced-description'},cases
assert cases['verify-every-description']['read-B/op']>=4<<20
assert cases['metadata-fenced-description']['read-B/op']<(4<<20)/16
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
native_path=Path(__file__).with_name('native-after.json')
native_after=json.loads(native_path.read_text()) if native_path.exists() else None
result={'experiment':'P24','outcome':'pending','status':'Warm metadata-fenced descriptions avoid repeated component payload reads; native query controls are recorded separately and full product qualification remains pending.','primaryVariable':'Strict verification for every advisory description versus a bounded metadata-fenced description cache; activation validation remains strict.','scope':'Thirty warm operations per case over the same synthetic4MiB Kasm bundle. File reads are process rchar counters, not physical disk bandwidth. No audio, workload scaling or long-run slope inferred.','baselineSourceCommit':'603eb9afb8fe52a50c8415a3c336ec605055727c','baselineFunction':'versionFor (strict, still used outside advisory status)','candidateFunction':'manager.descriptionVersionFor','candidateSourcesSHA256':{str(p.relative_to(root)):sha(p) for p in [root/'cmd/remotexappd'/name for name in ['version_description.go','upgrade.go','managed.go','model.go']]},'harnessSHA256':sha(Path(__file__)),'benchmarkSourceSHA256':sha(root/'cmd/remotexappd/version_description_test.go'),'fixturePayloadBytes':4<<20,'cases':cases,'nativeAfter':native_after,'limits':['Native before/after controls use nine equivalent stopped synthetic runtimes, not identical runtime IDs; separate media repairs in the candidate are inactive in this workload.','No sole-cause claim for audio/render/transport failures.','Separate native fault, resource, natural/stress and final UAT gates remain.']}
text=json.dumps(result,indent=2)+'\n'
if len(sys.argv)>1:Path(sys.argv[1]).write_text(text)
else:print(text,end='')
