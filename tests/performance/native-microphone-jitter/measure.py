"""Deterministic microphone priming control, not native timing qualification."""
from pathlib import Path
import hashlib,json,subprocess,sys
root=Path(__file__).resolve().parents[3]
run=subprocess.run(['go','test','./internal/sessionaudio','-run','^$','-bench','^BenchmarkMicrophoneJitter$','-benchtime=1x','-count=1'],cwd=root,text=True,capture_output=True,check=True)
cases={}
for line in run.stdout.splitlines():
 if not line.startswith('BenchmarkMicrophoneJitter/'):continue
 fields=line.split();name=fields[0].split('/')[1].rsplit('-',1)[0]
 cases[name]={fields[i+1]:float(fields[i]) for i in range(2,len(fields)-1,2) if fields[i+1]!='ns/op'}
assert set(cases)=={'immediate','three-frame-prime'},cases
assert cases['immediate']['interior-gaps/op']==1 and cases['three-frame-prime']['interior-gaps/op']==0
assert all(v['dropped-frames/op']==0 for v in cases.values())
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
result={'experiment':'P25','outcome':'pending','status':'Three-frame priming eliminates one interior gap in the controlled ordered-arrival replay. Rebuilt default native, long-run and resource qualification remain pending.','primaryVariable':'Immediate reading versus three complete frames of priming; both controls use the same eight-frame queue and arrival timeline.','scope':'Forty virtual20ms ticks, ordered two-frame bursts on ticks0 and3 of each four-tick cycle. Uses the explicit historical three-frame reference, not current priming, physical scheduling or Pulse.','cases':cases,'currentSourceSHA256':sha(root/'internal/sessionaudio/stream.go'),'referenceCapacity':8,'referencePrime':3,'historicalPlayoutReference':True,'benchmarkSourceSHA256':sha(root/'internal/sessionaudio/stream_test.go'),'harnessSHA256':sha(Path(__file__)),'limits':['This replay starts at60ms rather than0ms; fewer frames leave within the same finite window because priming retains lookahead.','Queue capacity5-to8, native writer latency20-to60ms and SDK batch admission are separate changes, not isolated by this control.','An eight-frame queue is160ms of PCM; true overload still drops whole old packets.','No claim of lossless transport, total hardware latency or full native recovery qualification.']}
text=json.dumps(result,indent=2)+'\n'
if len(sys.argv)>1:Path(sys.argv[1]).write_text(text)
else:print(text,end='')
