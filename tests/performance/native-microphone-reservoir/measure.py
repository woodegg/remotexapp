"""Content-free ordered arrival replay; not native audio/duration qualification."""
from pathlib import Path
import hashlib,json,subprocess,sys
root=Path(__file__).resolve().parents[3]
r=subprocess.run(['go','test','./internal/sessionaudio','-run','^TestMicrophoneOrderedCaptureArrivalBursts$','-bench','^BenchmarkMicrophoneArrivalReservoir$','-benchtime=1x','-count=1'],cwd=root,capture_output=True,text=True,check=True)
cases={}
for line in r.stdout.splitlines():
 if not line.startswith('BenchmarkMicrophoneArrivalReservoir/'):continue
 f=line.split();name=f[0].split('/')[1].rsplit('-',1)[0]
 cases[name]={f[i+1]:float(f[i]) for i in range(2,len(f)-1,2) if f[i+1]!='ns/op'}
old=cases['legacy-eight-three'];new=cases['current-twelve-six']
assert old['minimum-interior-gap-frames']==2 and old['maximum-interior-gap-frames']==3 and old['dropped-frames/phase']>1
assert new['minimum-interior-gap-frames']==0 and new['maximum-interior-gap-frames']==0 and new['dropped-frames/phase']==0 and new['delivered-frames/phase']==400
assert old['phases/op']==new['phases/op']==80 and new['startup-maximum-ms']<=200
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
out={'experiment':'P34','outcome':'pending','status':'Production replay passes80phases; equivalent-bound short native controls support selection. Exact rebuilt full product, native faults, resources and long runs remain required.','primaryVariable':'Go FIFO8/prime3 versus FIFO12/prime6;20ms frame/deadline clock, catchup8 and native100ms request unchanged.','scope':'400ordered20ms frames using content-free relative delivery times at80virtual clock phases; before-first-input and post-stream silence excluded from interior gaps. No hardware timing claim.','cases':cases,'candidateSourceSHA256':sha(root/'internal/sessionaudio/stream.go'),'regressionSHA256':sha(root/'internal/sessionaudio/arrival_test.go'),'benchmarkReferenceSHA256':sha(root/'internal/sessionaudio/stream_test.go'),'arrivalFixtureSHA256':sha(root/'internal/sessionaudio/testdata/microphone-arrival-bursts.json'),'harnessSHA256':sha(Path(__file__)),'limits':['Go payload bound rises15,360to23,040bytes; allocated/native memory includes other overhead.','Six-frame admission retains100ms after the first emitted frame, versus40ms before; latency rises. Native buffering/hardware delay is not guaranteed.','Long suspension and sustained overload can still lose sound; off/retirement continues immediate cancellation, not backlog drain.','Does not repair separate Chromium input FIFO loss or qualify all24 faults/natural8h/separate90min1000ops/UAT.']}
s=json.dumps(out,indent=2)+'\n'
if len(sys.argv)>1:Path(sys.argv[1]).write_text(s)
else:print(s,end='')
