/* The few C library functions the freestanding WebAssembly build needs.
   fmod: exact, bit for bit the same as the C library's (algorithm from musl libc, MIT licence,
   https://musl.libc.org). memcpy/memset: the compiler may call these for struct copies. */
#include <stdint.h>
#include <stddef.h>

double fmod(double x, double y) {
  union { double f; uint64_t i; } ux = {x}, uy = {y};
  int ex = ux.i >> 52 & 0x7ff, ey = uy.i >> 52 & 0x7ff, sx = ux.i >> 63;
  uint64_t i, uxi = ux.i;
  if (uy.i << 1 == 0 || __builtin_isnan(y) || ex == 0x7ff) return (x * y) / (x * y);
  if (uxi << 1 <= uy.i << 1) { if (uxi << 1 == uy.i << 1) return 0 * x; return x; }
  if (!ex) { for (i = uxi << 12; i >> 63 == 0; ex--, i <<= 1) {} uxi <<= -ex + 1; }
  else { uxi &= -1ULL >> 12; uxi |= 1ULL << 52; }
  if (!ey) { for (i = uy.i << 12; i >> 63 == 0; ey--, i <<= 1) {} uy.i <<= -ey + 1; }
  else { uy.i &= -1ULL >> 12; uy.i |= 1ULL << 52; }
  for (; ex > ey; ex--) { i = uxi - uy.i; if (i >> 63 == 0) { if (i == 0) return 0 * x; uxi = i; } uxi <<= 1; }
  i = uxi - uy.i;
  if (i >> 63 == 0) { if (i == 0) return 0 * x; uxi = i; }
  for (; uxi >> 52 == 0; uxi <<= 1, ex--) {}
  if (ex > 0) { uxi -= 1ULL << 52; uxi |= (uint64_t)ex << 52; } else { uxi >>= -ex + 1; }
  uxi |= (uint64_t)sx << 63;
  ux.i = uxi;
  return ux.f;
}

void *memcpy(void *d, const void *s, size_t n) { unsigned char *a = d; const unsigned char *b = s; while (n--) *a++ = *b++; return d; }
void *memset(void *d, int c, size_t n) { unsigned char *a = d; while (n--) *a++ = (unsigned char)c; return d; }
void *memmove(void *d, const void *s, size_t n) {
  unsigned char *a = d; const unsigned char *b = s;
  if (a < b) while (n--) *a++ = *b++; else { a += n; b += n; while (n--) *--a = *--b; }
  return d;
}
