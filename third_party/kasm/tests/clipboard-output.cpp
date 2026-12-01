// Delivery credit bounds snapshots, never deduplicates equal clipboard content.
#include "NativeClipboardOutput.h"
#include <cassert>
#include <cstring>
#include <limits>

int main() {
  using rfb::NativeClipboardOutput;
  NativeClipboardOutput output;
  char first[NativeClipboardOutput::receiptLength], next[sizeof(first)];
  assert(!output.begin(true, first));
  output.changed(); // A
  assert(output.begin(true, first) && output.waiting && !output.dirty);
  const auto deadlineStart=output.started;
  assert(output.remainingMs()>0 && output.remainingMs()<=120000 && !output.expired());
  assert(!std::memcmp(first, "rx-clip-delivered:0000000000000001", sizeof(first)));
  output.changed(); // B
  output.changed(); // A again: latest pending snapshot must still be delivered.
  assert(!output.begin(true, next) && output.dirty);
  assert(!output.acknowledge(nullptr, sizeof(first)));
  assert(!output.acknowledge(first, sizeof(first)-1));
  std::memcpy(next, first, sizeof(first)); next[sizeof(first)-1]='2';
  assert(!output.acknowledge(next, sizeof(next))); // future receipt
  next[sizeof(first)-1]='A';
  assert(!output.acknowledge(next, sizeof(next))); // noncanonical
  assert(output.waiting && output.dirty);
  assert(output.started==deadlineStart); // changes/invalid ACKs never extend it
  assert(output.acknowledge(first, sizeof(first)) && !output.waiting && output.dirty);
  assert(!output.acknowledge(first, sizeof(first))); // duplicate
  assert(output.begin(true, next) && output.waiting && !output.dirty);
  assert(!output.acknowledge(first, sizeof(first))); // prior snapshot
  output.changed();
  output.discardPending(); // unsupported/new empty owner invalidates only unsent data
  assert(output.waiting && !output.dirty);
  assert(output.acknowledge(next, sizeof(next)) && !output.waiting);
  assert(!output.begin(true, first));
  output.changed(); // a later fresh snapshot resumes normally
  assert(output.begin(false, nullptr) && !output.waiting && !output.dirty);
  output.sequence=std::numeric_limits<uint64_t>::max();
  output.changed();
  assert(output.exhausted() && !output.begin(true, first));
  assert(output.sequence==std::numeric_limits<uint64_t>::max());
  assert(output.begin(false, nullptr)); // legacy mode has no sequence
  assert(!NativeClipboardOutput::owned("rx-clip:A", 9));
  assert(!NativeClipboardOutput::owned("rx-rtt:1", 8));
  NativeClipboardOutput lost;
  assert(!lost.expired() && lost.remainingMs()==0);
  lost.changed();assert(lost.begin(true, first));
  const auto lostStart=lost.started;
  lost.changed();lost.discardPending();
  assert(lost.waiting && lost.started==lostStart);
  // Advance the actual helper clock state, never shorten the production timer.
  lost.started-=std::chrono::milliseconds(120001);
  assert(lost.expired() && lost.remainingMs()==0);
  assert(!lost.acknowledge(first,sizeof(first)) && lost.waiting); // late receipt
}
