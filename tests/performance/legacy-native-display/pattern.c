/* Synthetic, owned X11 workload. SPDX-License-Identifier: MIT */
#define _POSIX_C_SOURCE 200809L
#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <X11/keysym.h>
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

enum { W = 1280, H = 720 };
static double now(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec + t.tv_nsec / 1e9;
}
int main(void) {
  Display *d = XOpenDisplay(NULL);
  if (!d) return 2;
  int s = DefaultScreen(d);
  Visual *v = DefaultVisual(d, s);
  if (DefaultDepth(d, s) != 24 || v->red_mask != 0xff0000 ||
      v->green_mask != 0xff00 || v->blue_mask != 0xff ||
      DisplayWidth(d, s) != W || DisplayHeight(d, s) != H) return 3;
  XSetWindowAttributes attr = {.override_redirect = True,
    .event_mask = KeyPressMask | ExposureMask};
  Window w = XCreateWindow(d, RootWindow(d, s), 0, 0, W, H, 0, 24,
    InputOutput, v, CWOverrideRedirect | CWEventMask, &attr);
  XClassHint hint = {.res_name = "remotexapp-perf", .res_class = "RemoteXAppPerf"};
  XSetClassHint(d, w, &hint);
  XStoreName(d, w, "RemoteXApp synthetic display measurement");
  char zero = 0;
  Pixmap p = XCreateBitmapFromData(d, w, &zero, 1, 1);
  XColor c = {0};
  Cursor cursor = XCreatePixmapCursor(d, p, p, &c, &c, 0, 0);
  XDefineCursor(d, w, cursor);
  XMapRaised(d, w);
  XSetInputFocus(d, w, RevertToParent, CurrentTime);
  GC gc = XCreateGC(d, w, 0, NULL);
  XImage *im = XCreateImage(d, v, 24, ZPixmap, 0, NULL, W, H, 32, 0);
  if (!im || im->bits_per_pixel != 32 || im->byte_order != LSBFirst) return 4;
  im->data = calloc(H, im->bytes_per_line);
  if (!im->data) return 5;
  int fd = open("pattern-control.fifo", O_RDWR | O_NONBLOCK);
  if (fd < 0) return 6;
  unsigned frame = 0, probe = 0, paints = 0;
  int moving = 0, dirty = 1;
  double next = now();
  for (;;) {
    char command;
    while (read(fd, &command, 1) == 1) {
      if (command == 'M') moving = 1;
      if (command == 'S') { moving = 0; frame = 0; }
      dirty = 1;
    }
    while (XPending(d)) {
      XEvent e;
      XNextEvent(d, &e);
      if (e.type == KeyPress && XLookupKeysym(&e.xkey, 0) == XK_x) {
        probe = (probe + 1) & 255;
        dirty = 1;
      }
      if (e.type == Expose) dirty = 1;
    }
    double t = now();
    if (moving && t >= next) { frame++; dirty = 1; next = t + .1; }
    if (dirty) {
      for (int y = 0; y < H; y++) {
        uint32_t *row = (uint32_t *)(im->data + y * im->bytes_per_line);
        for (int x = 0; x < W; x++) {
          unsigned xx = (x + frame * 7) % W;
          row[x] = ((xx * 255 / (W - 1)) << 16) |
            ((y * 255 / (H - 1)) << 8) | (((xx / 32 + y / 32) & 1) ? 192 : 32);
        }
      }
      /* 16 frame bits + 8 input-ack bits, centers sampled by the browser. */
      for (int bit = 0; bit < 24; bit++) {
        unsigned set = bit < 16 ? (frame >> bit) & 1 : (probe >> (bit - 16)) & 1;
        for (int y = 0; y < 16; y++)
          for (int x = bit * 12; x < (bit + 1) * 12; x++)
            ((uint32_t *)(im->data + y * im->bytes_per_line))[x] = set ? 0xffffff : 0;
      }
      XPutImage(d, w, gc, im, 0, 0, 0, 0, W, H);
      XSync(d, False);
      FILE *f = fopen("pattern-stats.pending", "w");
      if (!f) return 7;
      fprintf(f, "{\"frame\":%u,\"probe\":%u,\"paints\":%u,\"moving\":%s,\"monotonic\":%.9f}\n",
        frame, probe, ++paints, moving ? "true" : "false", now());
      fclose(f);
      if (rename("pattern-stats.pending", "pattern-stats.json")) return 8;
      dirty = 0;
    }
    struct timespec pause = {.tv_nsec = 2000000};
    nanosleep(&pause, NULL);
  }
}
