// Real applied descriptor stream, a nonreading peer, and ordered later drain.
#include <rdr/FdOutStream.h>
#include <rdr/Exception.h>
#include <algorithm>
#include <cassert>
#include <chrono>
#include <cstdio>
#include <string>
#include <thread>
#include <vector>
#include <sys/socket.h>
#include <unistd.h>

template<class T> auto configure(T& out, size_t limit, int)
  -> decltype(out.setBufferLimit(limit), void()) { out.setBufferLimit(limit); }
// Enables the same behavioral negative control against the original stream.
template<class T> void configure(T&, size_t, long) {}

struct Pair {
  int fd[2];
  Pair() {
    assert(socketpair(AF_UNIX, SOCK_STREAM, 0, fd)==0);
    int size=4096;
    assert(setsockopt(fd[0],SOL_SOCKET,SO_SNDBUF,&size,sizeof(size))==0);
    timeval timeout{2,0};
    assert(setsockopt(fd[1],SOL_SOCKET,SO_RCVTIMEO,&timeout,sizeof(timeout))==0);
  }
  ~Pair() { for(int n:fd) close(n); }
};

int main() {
  const size_t limit=64*1024*1024, bytes=10*1024*1024;
  std::vector<unsigned char> payload(bytes);
  for(size_t i=0;i<bytes;i++)payload[i]=i%251;
  Pair pair;
  {
    rdr::FdOutStream out(pair.fd[0],false,25);
    configure(out,limit,0);
    bool failed=false;
    const auto start=std::chrono::steady_clock::now();
    try { out.writeU8(123);out.writeBytes(payload.data(),payload.size());out.flush(); }
    catch(const rdr::Exception& e) { failed=true;std::fprintf(stderr,"Nonreading peer blocked descriptor output: %s\n",e.str()); }
    assert(!failed);
    assert(std::chrono::steady_clock::now()-start<std::chrono::milliseconds(500));
    assert(out.bufferUsage()>0 && out.bufferUsage()<=limit);
    std::vector<unsigned char> received(bytes+1);
    std::thread reader([&] {
      size_t done=0;
      while(done<received.size()) {
        const ssize_t count=read(pair.fd[1],received.data()+done,received.size()-done);
        assert(count>0);done+=count;
      }
    });
    const auto deadline=std::chrono::steady_clock::now()+std::chrono::seconds(5);
    while(out.bufferUsage() && std::chrono::steady_clock::now()<deadline) {
      out.flush();std::this_thread::sleep_for(std::chrono::microseconds(100));
    }
    assert(out.bufferUsage()==0);reader.join();
    assert(received[0]==123 && std::equal(payload.begin(),payload.end(),received.begin()+1));
    assert(out.length()==bytes+1);
  }
  Pair full;
  {
    rdr::FdOutStream out(full.fd[0],false,25);
    configure(out,64*1024,0);
    bool overflow=false;
    const auto start=std::chrono::steady_clock::now();
    try { out.writeBytes(payload.data(),payload.size()); }
    catch(const rdr::Exception& e) {
      overflow=std::string(e.str()).find("output buffer limit")!=std::string::npos;
    }
    assert(overflow && out.bufferUsage()<=64*1024);
    assert(std::chrono::steady_clock::now()-start<std::chrono::milliseconds(500));
    // Real Socket retirement closes the descriptor before stream destruction.
    close(full.fd[0]);full.fd[0]=-1;
  }
}
