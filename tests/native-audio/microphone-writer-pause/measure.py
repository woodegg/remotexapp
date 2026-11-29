from pathlib import Path
import os,sys,json,time,subprocess,signal,threading,traceback
import argparse,tempfile,tarfile,io,shutil
REPO=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(REPO/'tests/native-audio/pcm_probe'))
from client import Probe
sys.path.insert(0,str(REPO/'tests/native-audio'))
from virtual_pulse import pcm_summary

def isolated_summary(pcm,channels,hz):
 code='import sys,json;sys.path.insert(0,sys.argv[1]);from virtual_pulse import pcm_summary;print(json.dumps(pcm_summary(sys.stdin.buffer.read(),int(sys.argv[2]),811)))'
 return json.loads(subprocess.check_output([sys.executable,'-c',code,str(REPO/'tests/native-audio'),str(channels)],input=pcm,timeout=15))
parser=argparse.ArgumentParser(description='Native writer pause control on a disposable private Pulse domain, not duration qualification.')
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--helper',type=Path,help='Prebuilt helper for runtime-only hosts; requires an externally verified source hash.')
parser.add_argument('--source-sha256',help='Source hash from the external helper build receipt; not independently proven by this runner.')
parser.add_argument('--source-ref',help='Optional Git source to compare; default is the working-tree sessionaudio source.')
args=parser.parse_args()
P=Path(__file__).parent;OUT=args.output.resolve()
assert not OUT.is_relative_to(REPO),'Keep raw native evidence outside Git'
OUT.mkdir();OUT.chmod(0o700)
R={'diagnosticOnly':True,'scope':'Actual production sessionaudio source, private native domain, no browser/Manager. Identity-fenced 30ms helper pauses; native children and receiver keep running. Four 2s windows are not full fault or duration qualification.','status':'running','rows':[]}
p=None;probe=None;fault=None;build=None;parent=None

def save():
 t=OUT/'results.pending';t.write_text(json.dumps(R,indent=2)+'\n');t.replace(OUT/'results.json')
def ident(pid):
 p=Path('/proc',str(pid));return {'pid':pid,'uid':p.stat().st_uid,'startTicks':int((p/'stat').read_text().rsplit(')',1)[1].split()[19])}
def stats():
 p.stdin.write('stats\n');p.stdin.flush();return json.loads(p.stdout.readline())
try:
 assert os.getuid()!=0,'Run under a disposable non-root account'
 if args.helper:
  assert not args.source_ref and args.source_sha256 and len(args.source_sha256)==64 and all(c in '0123456789abcdef' for c in args.source_sha256)
  helper=args.helper.resolve();assert helper.is_file()
  R['sourceSHA256']=args.source_sha256;R['buildMode']='externally-pinned-prebuilt-helper'
 else:
  build=tempfile.TemporaryDirectory(prefix='rx-writer-build-');source=Path(build.name)
  if args.source_ref:
   data=subprocess.check_output(['git','archive',args.source_ref,'go.mod','go.sum','internal/sessionaudio'],cwd=REPO)
   with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(source,filter='data')
  else:
   for name in ['go.mod','go.sum']:shutil.copy2(REPO/name,source/name)
   shutil.copytree(REPO/'internal/sessionaudio',source/'internal/sessionaudio')
  (source/'cmd/probe').mkdir(parents=True);shutil.copy2(P/'main.go',source/'cmd/probe/main.go')
  import hashlib
  R['sourceSHA256']=hashlib.sha256((source/'internal/sessionaudio/stream.go').read_bytes()).hexdigest()
  subprocess.run(['go','build','-o',str(source/'native-pacer'),'./cmd/probe'],cwd=source,check=True,capture_output=True,timeout=90)
  helper=source/'native-pacer';R['buildMode']='runner-built-from-recorded-source'
 import hashlib
 R['helperSHA256']=hashlib.sha256(helper.read_bytes()).hexdigest()
 parent=Path(tempfile.mkdtemp(prefix='rx-wp-',dir='/tmp'))
 p=subprocess.Popen([str(helper),str(parent)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=(OUT/'helper.log').open('w'),text=True,bufsize=1)
 ready=json.loads(p.stdout.readline());assert ready['kind']=='ready';R['ready']=ready;identity=ident(p.pid);R['helperIdentity']=identity;root=Path(ready['record']['root'])
 env={**os.environ,'PULSE_SERVER':'unix:'+str(root/'run/native'),'PULSE_COOKIE':str(root/'cookie'),'PULSE_CLIENTCONFIG':str(root/'config/client.conf')}
 probe=Probe({'speaker':{'device':'rx_speaker.monitor','channels':2},'mic':{'device':'rx_mic','channels':1}},'rx_speaker',OUT/'probe.log',env=env);R['probeReady']=probe.ready
 time.sleep(2)
 for trial,paused in enumerate([False,True,False,True]):
  events=[];errors=[];before=stats()
  R['nativeSinkInputs']=json.loads(subprocess.check_output(['pactl','--format=json','list','sink-inputs'],env=env,text=True,timeout=5))
  a=probe.capture('speaker',2);b=probe.capture('mic',2)
  def inject():
   try:
    time.sleep(.2)
    for i in range(12):
     assert ident(p.pid)==identity and p.poll() is None
     start=time.time();os.kill(p.pid,signal.SIGSTOP)
     try:time.sleep(.03)
     finally:os.kill(p.pid,signal.SIGCONT)
     end=time.time();events.append({'start':start,'end':end,'seconds':end-start});time.sleep(.101)
   except BaseException as e:errors.append(repr(e))
  fault=threading.Thread(target=inject) if paused else None
  if fault:fault.start()
  av=a.result(timeout=8);bv=b.result(timeout=8)
  if fault:fault.join(timeout=6);assert not fault.is_alive()
  after=stats();row={'trial':trial,'paused':paused,'before':before,'after':after,'events':events,'faultErrors':errors}
  for key,val,ch in [('source',av,2),('mic',bv,1)]:
   pcm=val.pop('pcm');row[key]={'capture':val,'summary':isolated_summary(pcm,ch,811)}
  R['rows'].append(row);save()
  for key in ['source','mic']:
   v=row[key]['capture'];assert v['sourceBindingBefore']['matches'] and v['sourceBindingAfter']['matches'];assert abs(v['lastByteReadAt']-v['firstByteReadAt']-v['frames']/48000)<=.15
  assert not errors
 valid=True
 for row in R['rows']:
  reference=row['source']['summary'];mic=row['mic']['summary']
  row['sourceValid']=reference['markerEnergyFraction']>.99
  row['qualityPassed']=mic['markerEnergyFraction']>.8 and mic['rms']/reference['rms']>=.85
  row['pauseValid']=not row['paused'] or (len(row['events'])==12 and all(.025<=e['seconds']<=.05 for e in row['events']))
  valid=valid and row['sourceValid'] and row['qualityPassed'] and row['pauseValid']
 R['status']='passed-scoped-native-control' if valid else 'failed-native-quality'
 R['qualified']=False
except BaseException as e:R['status']='equipment-or-diagnostic-failed';R['error']=repr(e);R['traceback']=traceback.format_exc()
finally:
 if p and p.poll() is None:
  if ident(p.pid)==R.get('helperIdentity'):os.kill(p.pid,signal.SIGCONT)
 if fault and fault.is_alive():fault.join(timeout=5)
 if probe:
  try:probe.close();R['probeClosed']=True
  except BaseException as e:R['probeCleanupError']=repr(e)
 if p:
  if p.poll() is None:
   p.stdin.write('stop\n');p.stdin.flush()
   try:R['helperFinal']=json.loads(p.stdout.readline());p.wait(timeout=8)
   except BaseException as e:R['helperCleanupError']=repr(e);p.terminate();p.wait(timeout=5)
  R['helperExit']=p.returncode
 if 'ready'in R:R['domainRemoved']=not Path(R['ready']['record']['root']).exists()
 originals=(probe.identities if probe else [])+([R['helperIdentity']] if 'helperIdentity'in R else [])
 if 'ready'in R:originals.append({'pid':R['ready']['record']['pid'],'uid':os.getuid(),'startTicks':int(R['ready']['record']['startTime'])})
 remaining=[]
 for identity in originals:
  try:
   if ident(identity['pid'])==identity:remaining.append(identity)
  except FileNotFoundError:pass
 R['cleanupRemainingOriginalIdentities']=remaining
 if build:build.cleanup()
 if parent and parent.exists():parent.rmdir()
 R['cleanupCompletedAt']=time.time();save()
 print(json.dumps({'status':R['status'],'rows':[{'trial':r['trial'],'paused':r['paused'],'source':r['source']['summary'],'mic':r['mic']['summary'],'drops':r['after']['dropped']-r['before']['dropped']} for r in R['rows']],'error':R.get('error'),'cleanup':{k:R.get(k) for k in ['helperExit','domainRemoved','probeClosed','probeCleanupError','helperCleanupError']}},indent=2))
 if R['status']!='passed-scoped-native-control' or R.get('cleanupRemainingOriginalIdentities') or R.get('probeCleanupError') or R.get('helperCleanupError'):sys.exit(1)
