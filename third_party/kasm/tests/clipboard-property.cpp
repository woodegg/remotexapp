// Compile the applied Xorg property admission function, not a copy of its guard.
#include <rfb/NativeClipboard.h>
#include <cassert>
#include <cstdint>

enum { Success=0, BadValue=2, PropModeReplace=0, PropModeAppend=2, DixReadAccess=1 };
struct Request { unsigned window=7, property=9, type=20, mode=0, format=8, nUnits=0; } request;
using xChangePropertyReq=Request;
struct Client {} client;
using ClientPtr=Client*;
struct Window { struct { unsigned id=7; } drawable; } window;
struct Property { unsigned format=8, size=0, type=20; } property;
using PropertyPtr=Property*;
struct { Window* window=&::window; ClientPtr client=&::client; unsigned target=9; bool incr=true; } snapshot;
static unsigned xaTARGETS=10, allocations=0, consumed=0, cancelled=0;
static bool current=true, exists=false;
#define REQUEST(type) type* stuff=&request
#define REQUEST_AT_LEAST_SIZE(type) ((void)0)
static bool vncSnapshotCurrent() { return current; }
static void vncSnapshotCancel() { cancelled++; }
static int dixLookupProperty(PropertyPtr* out,Window*,unsigned,void*,unsigned) {
  if (!exists) return BadValue;
  *out=&property; return Success;
}
static Client* serverClient=nullptr;
static int origProcChangeProperty(ClientPtr) {
  allocations++;
  if (request.mode==PropModeAppend && exists) property.size+=request.nUnits;
  else property.size=request.nUnits;
  property.format=request.format; property.type=request.type; exists=true;
  return Success;
}
static void vncSnapshotData(PropertyPtr) { consumed++; exists=false; }
// INSERT_APPLIED_PROPERTY_GUARD
static void reset() {
  request=Request{}; property=Property{}; snapshot.window=&window;
  snapshot.client=&client; snapshot.target=9; snapshot.incr=true;
  current=true; exists=false; allocations=consumed=cancelled=0;
}
static void rejectWithoutAllocation() {
  assert(vncProcChangeProperty(&client)==BadValue);
  assert(allocations==0 && consumed==0 && cancelled==1);
}
int main() {
  reset(); request.nUnits=65536;
  assert(vncProcChangeProperty(&client)==Success && allocations==1 && consumed==1);
  // ICCCM INCR owners can Append each chunk after the requestor deletes it.
  reset(); request.mode=PropModeAppend; request.nUnits=65536;
  assert(vncProcChangeProperty(&client)==Success && allocations==1 && consumed==1);
  reset(); request.mode=PropModeAppend; request.nUnits=0;
  assert(vncProcChangeProperty(&client)==Success && allocations==1 && consumed==1);
  // Pre-allocation bounds include an existing property on Append.
  reset(); snapshot.incr=false; exists=true; property.size=NATIVE_CLIPBOARD_LIMIT;
  request.mode=PropModeAppend; request.nUnits=1;
  assert(vncProcChangeProperty(&client)==Success && allocations==1);
  reset(); snapshot.incr=false; exists=true; property.size=NATIVE_CLIPBOARD_LIMIT;
  request.mode=PropModeAppend; request.nUnits=2; rejectWithoutAllocation();
  reset(); snapshot.target=xaTARGETS; request.property=xaTARGETS; request.format=32;
  request.mode=PropModeAppend; exists=true; property.format=32; property.size=256;
  request.nUnits=1; rejectWithoutAllocation();
  reset(); snapshot.target=xaTARGETS; snapshot.incr=false;
  request.property=xaTARGETS; request.format=32; request.mode=PropModeAppend;
  exists=true; property.format=32; property.size=128; request.nUnits=128;
  assert(vncProcChangeProperty(&client)==Success && allocations==1 && property.size==256);
  reset(); request.mode=PropModeAppend; exists=true; property.size=UINT32_MAX;
  request.nUnits=1; rejectWithoutAllocation();
  reset(); request.mode=PropModeAppend; request.nUnits=UINT32_MAX;
  rejectWithoutAllocation();
  reset(); request.mode=PropModeAppend; exists=true; property.format=32;
  request.nUnits=1; rejectWithoutAllocation();
  reset(); request.nUnits=NATIVE_CLIPBOARD_LIMIT+2; rejectWithoutAllocation();
  reset(); request.mode=1; rejectWithoutAllocation();
  reset(); request.format=0; rejectWithoutAllocation();
  reset(); current=false; rejectWithoutAllocation();
  reset(); Client stranger; assert(vncProcChangeProperty(&stranger)==BadValue && allocations==0);
  // Unrelated application properties still use Xorg's ordinary implementation.
  reset(); request.window=99; request.mode=PropModeAppend;
  assert(vncProcChangeProperty(&client)==Success && allocations==1 && cancelled==0);
}
