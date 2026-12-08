# P24: metadata-fenced version descriptions

Status: portable and native query-cost controls measured; pending full product qualification under #119.
This remains outside the completed experiment register.

An owned native Manager with nine stopped synthetic runtimes rereads the pinned
14,524,308-byte component for each available-version description. Three warm
single-instance samples take about 133–139 ms, read about 14.5 MB and consume
0.14–0.15 CPU seconds each. A nine-instance list reads about 130.8 MB and consumes
1.17–1.20 CPU seconds. [Native baseline](native-before.json) records the scope.
Physical read bytes are zero: these are repeated pagecache reads and verification,
not measured disk throughput or proof of every audio interruption's cause.

The [rebuilt native control](native-after.json) uses the same component and nine
newly created/stopped synthetic runtimes after Manager restart removed the old
records. Median single-instance cost is 12.7 ms / 203 read characters / 0.01 CPU
seconds; the list is 32.7 ms / 181 characters / 0.04 CPU seconds. CPU counters have
10 ms resolution. These are equivalent stopped workloads, not identical runtime
IDs. Separate media repairs in this candidate are inactive here.

```sh
python3 tests/performance/native-version-description/measure.py /tmp/version-description-results.json
go test -race ./cmd/remotexappd -run 'TestVersionDescription|TestComponentDigestDetects'
```

The portable single-variable control compares unchanged strict `versionFor`
with advisory `descriptionVersionFor` over the same synthetic 4 MiB component.
Thirty warm operations exclude initial verification. [Results](results.json)
and [manifest](manifest.json) bind source, fixture and harness identities.

| Warm synthetic operation | Verify every description | Metadata-fenced description |
| --- | --- | --- |
| Time per description in this run | 11.54 ms | 0.215 ms |
| Process read characters per description | 4,195,239 B | 4.033 B |
| Bytes allocated per description | 228,500 B | 28,376 B |
| Allocations per description | 328 | 348 |

Time is hardware-dependent. Read counters include the observation overhead;
this does not claim four bytes of physical storage traffic. Allocation count
increases slightly while allocated bytes decrease.

The Manager keeps at most 64 advisory descriptions. Device/inode, owner/mode,
size, modification/change times, symlink resolution and tree membership fence
reuse. Access time is excluded. Directory timestamps are not needed to detect
membership because the directory trees are enumerated; ignoring ancestor
creation times avoids unrelated invalidation. A changed or unreadable snapshot
cannot reuse its last good value. Concurrent misses share verification; both
valid and rejected results invalidate on subsequent metadata changes. Readers
receive copies. Component file-digest caching also observes inode/change time
and rejects a file changing during its read.

This cache is only for instance/managed-instance version descriptions.
Activation, upgrade and recovery retain their validation entry points. Tests
cover same-size/time replacement, corruption, repair, unlisted libraries,
concurrency, supported Core symlink activation and bounded retention. Kasm's
no-symlink verification stays authoritative. No authorization, runtime pins,
state schema or SDK wire contract changes.

The candidate contains separate media-queue repairs; those are inactive in this
stopped-runtime query comparison. Audio/fault recovery, resource review,
natural/stress intervals and final UAT remain pending.
