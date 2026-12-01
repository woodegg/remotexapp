# P23: preserve packet continuity during playback overflow

Status: pending repaired immutable native/browser qualification under #119.
This experiment is separate from P22 priming and the completed register.

A layered native observation records complete coherent input while rendered
output changes under queue/credit pressure. The controlled regression below
isolates one mechanism: the old overflow policy discards the unfinished head
packet and resets its sample offset. The next render quantum consequently
splices at an arbitrary position inside a 20 ms packet. This does not explain
every observed output impairment or every Worker credit drop.

```sh
node tests/performance/native-audio-overflow/measure.mjs /tmp/audio-overflow-results.json
node --test cmd/remotexappd/web/sdk/audio-worklet.test.mjs
```

The single variable is which queued packet is evicted. Baseline commit
`9baf5fb00dd9` and the candidate both use three-frame priming, eight queued frames
and identical PCM. Fill eight packets, render 128 samples of the first packet,
then offer a ninth. The golden output consists of the first packet's remaining
832 samples followed by complete packets 3–9. The current packet finishes;
packet 2 is discarded. When the head has not started, evict that whole head.

| Controlled observation | Partial-head eviction | Complete-packet eviction |
| --- | --- | --- |
| Unfinished current packet samples preserved | 0 | 832 |
| Exact golden output | No | Yes |
| Maximum queued packets | 8 | 8 |
| Packets counted as dropped | 1 | 1 |

[Results](results.json) and [manifest](manifest.json) bind source and harness
hashes. The golden interval retires all nine candidate admissions with one
credit each. The baseline still has a partly rendered last packet at that
point; that difference is not a credit leak.

Dropping a complete packet can discard more PCM than discarding only a head's
remainder. This is a bounded pressure policy, not lossless playback or codec
concealment. Explicit off, route removal, epoch reset and disposal still discard
all applicable media immediately. Native repaired pressure/recovery, other
credit/output impairments, natural stability, stress, resources and final UAT
remain separate gates. No synthetic result qualifies those scopes.
