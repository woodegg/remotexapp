"""Focused production factory regression; native observations are separate."""
from pathlib import Path
import json,hashlib,subprocess,sys
root=Path(__file__).resolve().parents[3]
run=subprocess.run(['node','--test','--test-name-pattern=initial and replacement graphs','cmd/remotexappd/web/sdk/remotexapp-audio.test.mjs'],cwd=root,capture_output=True,text=True,check=True)
assert '# pass 1' in run.stdout and '# fail 0' in run.stdout
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
r={'experiment':'P33','outcome':'pending','status':'Production factory regression requests40ms for initial and replacement owned contexts without getUserMedia; two fresh constructor-proxy native controls recorded separately. Exact default artifact and long qualification pending.','primaryVariable':'Owned AudioContext latencyHint interactive versus numeric0.04; no new SDK queue or capture authority.','candidateSourceSHA256':sha(root/'cmd/remotexappd/web/sdk/remotexapp-audio.js'),'testSourceSHA256':sha(root/'cmd/remotexappd/web/sdk/remotexapp-audio.test.mjs'),'harnessSHA256':sha(Path(__file__)),'factoryRegressionPassed':True,'nativeObservationSHA256':sha(Path(__file__).with_name('native-observation.json')),'remaining':['Exact changed-source immutable default browser/native qualification','Full24,boundaries,platform,privacy/native retirement and resources','Natural8h,separate90min1000ops and finalUAT']}
text=json.dumps(r,indent=2)+'\n'
if len(sys.argv)>1:Path(sys.argv[1]).write_text(text)
else:print(text,end='')
