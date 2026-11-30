"""Production elapsed-deadline accounting against coalesced receive semantics."""
from pathlib import Path
import hashlib,json,subprocess,sys
root=Path(__file__).resolve().parents[3]
run=subprocess.run(['go','test','./internal/sessionaudio','-run','^TestMicrophoneClock','-bench','^BenchmarkMicrophoneClock$','-benchtime=1x','-count=1'],cwd=root,text=True,capture_output=True,check=True)
cases={}
for line in run.stdout.splitlines():
 if not line.startswith('BenchmarkMicrophoneClock/'):continue
 fields=line.split();name=fields[0].split('/')[1].rsplit('-',1)[0]
 cases[name]={fields[i+1]:float(fields[i]) for i in range(2,len(fields)-1,2) if fields[i+1]!='ns/op'}
assert cases['one-frame-per-receive']['emitted-frames/op']==250
assert cases['one-frame-per-receive']['dropped-frames/op']==46
assert cases['elapsed-deadlines']['emitted-frames/op']==300
assert cases['elapsed-deadlines']['dropped-frames/op']==0
assert cases['elapsed-deadlines']['max-catch-up']==2
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
r={'experiment':'P32','outcome':'pending','status':'Elapsed deadlines remove lost timer accounting in the bounded virtual replay. Native pause controls are recorded separately; rebuilt complete browser, faults and long qualification remain pending.','primaryVariable':'One write per timer receive versus actual elapsed20ms deadlines, bounded by the unchanged eight-frame FIFO.','scope':'Three-frame prime,300 source frames over virtual6s; one of six timer receives coalesced into the next. Uses the production clock with the explicit historical8/3 playout reference. This is not native scheduling.','cases':cases,'currentSourceSHA256':sha(root/'internal/sessionaudio/stream.go'),'referenceCapacity':8,'referencePrime':3,'historicalPlayoutReference':True,'benchmarkSourceSHA256':sha(root/'internal/sessionaudio/stream_test.go'),'harnessSHA256':sha(Path(__file__)),'limits':['Native Pulse requested latency60-to100ms is separate from this clock replay.','Catch-up never exceeds8 frames; sustained pressure and long suspensions may lose audio.','Native latency is a request, not measured end-to-end hardware delay.','No complete browser,24fault,resource,natural8h,separate90min1000ops or UAT qualification.']}
text=json.dumps(r,indent=2)+'\n'
if len(sys.argv)>1:Path(sys.argv[1]).write_text(text)
else:print(text,end='')
