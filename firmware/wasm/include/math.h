/* Minimal math.h for the freestanding WebAssembly build of FarmLogic (no C library).
   fabs is a single WebAssembly instruction; fmod is the exact musl algorithm in runtime.c. */
#pragma once
#ifdef __cplusplus
extern "C" {
#endif
double fmod(double x, double y);
static inline double fabs(double x) { return __builtin_fabs(x); }
#ifdef __cplusplus
}
#endif
