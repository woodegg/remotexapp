"""Paired actual-source native reader-stall control; raw evidence stays private."""
from pathlib import Path
import argparse,hashlib,json,subprocess,sys

ROOT=Path(__file__).resolve().parents[3]
p=argparse.ArgumentParser()
p.add_argument('--output',type=Path,required=True)
p.add_argument('--baseline-ref',default='2e4a6fa9a48be167a36b1ec72fb9ea247693c7a3')
args=p.parse_args();out=args.output.resolve()
assert not out.is_relative_to(ROOT),'Keep runtime evidence outside Git'
out.mkdir(mode=0o700)
harness=ROOT/'tests/native-audio/microphone-writer-pause/measure.py'
cases=[]
for label,reference in [('reference',args.baseline_ref),('candidate',None)]:
 command=[sys.executable,str(harness),'--native-read-stall-ms','100','--output',str(out/label)]
 if reference:command+=['--source-ref',reference]
 r=subprocess.run(command,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,timeout=150)
 (out/(label+'.stdout')).write_text(r.stdout);(out/(label+'.stderr')).write_text(r.stderr)
 raw=json.loads((out/label/'results.json').read_text())
 assert raw['status'] in ['failed-native-quality','passed-scoped-native-control'],raw.get('error')
 assert raw['helperExit']==0 and raw['domainRemoved'] and raw['probeClosed']
 assert not raw['cleanupRemainingOriginalIdentities'] and not raw.get('helperCleanupError') and not raw.get('probeCleanupError')
 rows=[]
 for row in raw['rows']:
  assert row['sourceValid'] and row['pauseValid'] and not row['faultErrors']
  assert row['after']['dropped']==row['before']['dropped']
  rows.append({'paused':row['paused'],'requestedPauseMs':100 if row['paused'] else 0,
               'observedPauseSeconds':[e['seconds'] for e in row['events']],
               'source':row['source']['summary'],'microphone':row['mic']['summary'],
               'microphoneLongestExactZeroFrames':row['mic']['longestExactZeroFrames'],
               'qualityPassed':row['qualityPassed'],'queueDrops':0})
 cases.append({'label':label,'sourceSHA256':raw['sourceSHA256'],'helperSHA256':raw['helperSHA256'],
               'returnCode':r.returncode,'status':raw['status'],'rows':rows,'ownedResourcesCleaned':True})
paired=(cases[0]['returnCode']==1 and cases[0]['status']=='failed-native-quality'
        and any(not r['qualityPassed'] for r in cases[0]['rows'] if r['paused'])
        and cases[1]['returnCode']==0 and cases[1]['status']=='passed-scoped-native-control')
result={'experiment':'P35','status':'pending-complete-product-platform-and-long-qualification',
        'outcome':'scoped-native-pair-passed' if paired else 'pair-not-proven',
        'scope':'Actual production-source native reader pauses only; no SDK, Manager, WAN, physical-device or duration qualification.',
        'pulseVersion':subprocess.check_output(['pulseaudio','--version'],text=True).strip(),
        'baselineRef':args.baseline_ref,'cases':cases,
        'harnessSHA256':hashlib.sha256(harness.read_bytes()).hexdigest()}
(out/'summary.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
raise SystemExit(0 if paired else 1)
