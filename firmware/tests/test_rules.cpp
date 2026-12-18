// Rule tests for the fruiting-room program: every controller decision in docs/control_sequences.md,
// with the commissioning test number (§10) where there is one. Run: make -C firmware test
#include <cmath>
#include <cstdio>
#include <functional>
#include <string>
#include <vector>
#include "../lib/FarmLogic/src/FarmLogic.h"

using namespace farm;

// ---- a very small test harness ----
static int g_fail = 0, g_checks = 0;
static std::string g_test;
#define CHECK(cond) do { g_checks++; if (!(cond)) { g_fail++; std::printf("  FAIL %s: %s (line %d)\n", g_test.c_str(), #cond, __LINE__); } } while (0)
#define NEAR(a, b, tol) do { g_checks++; double _a = (a), _b = (b); if (std::fabs(_a - _b) > (tol)) { g_fail++; std::printf("  FAIL %s: %s = %.3f, expected %.3f (line %d)\n", g_test.c_str(), #a, _a, _b, __LINE__); } } while (0)
struct Test { const char* name; std::function<void()> fn; };
static std::vector<Test>& tests() { static std::vector<Test> t; return t; }
struct Reg { Reg(const char* n, std::function<void()> f) { tests().push_back({n, f}); } };
#define TEST(name) static void name(); static Reg reg_##name(#name, name); static void name()

// ---- helpers ----
static Inputs normal() {          // a healthy room at target: CO2 700, 20 °C, 90 %, pre-con 14 °C, midday
  Inputs in;
  in.co2_ppm = 700; in.room_c = 20; in.rh_pct = 90; in.precon_c = 14; in.hour_of_day = 12;
  return in;
}
// A controller that has been running for an hour (past the power-up limit). It ends with 10 min at
// the normal CO2 after 50 min at high CO2, so the fans were proven 10 min ago and no proving bump is
// due for another 50 min.
static Controller running(const Settings& s = Settings::defaults(OYSTER, WET)) {
  Controller c; c.set_settings(s);
  Inputs in = normal(); in.co2_ppm = 1100;
  for (int i = 0; i < 3000; i++) c.tick(in, 1);
  in = normal();
  for (int i = 0; i < 600; i++) c.tick(in, 1);
  return c;
}
// Real pressure switches: closed only while the fan turned at 25 % or more on the previous step
struct Fans { bool supply_dead = false, exhaust_dead = false, recirc_dead = false; Outputs last; };
static Outputs step_real(Controller& c, Inputs in, Fans& f, double dt = 1) {
  in.supply_ok = !f.supply_dead && f.last.supply_pct >= 25;
  in.exhaust_ok = !f.exhaust_dead && f.last.exhaust_pct >= 25;
  in.recirc_ok = !f.recirc_dead && f.last.recirc_pct >= 25;
  f.last = c.tick(in, dt);
  return f.last;
}
// Run for a number of seconds with the same inputs; return the last outputs
static Outputs run(Controller& c, const Inputs& in, double seconds, double dt = 1) {
  Outputs o;
  for (double t = 0; t < seconds - 1e-9; t += dt) o = c.tick(in, dt);
  return o;
}
static bool has(const Outputs& o, Alarm a) { return (o.alarms >> a) & 1; }
// Seconds until an alarm first appears (or -1)
static double time_to_alarm(Controller& c, const Inputs& in, Alarm a, double max_s) {
  for (double t = 1; t <= max_s; t += 1) if (has(c.tick(in, 1), a)) return t;
  return -1;
}
static double supply_for(double ex) { return ex * (0.83 - std::fmin(1, std::fmax(0, (ex - 12) / 88)) * 0.18); }

// ===== §2 settings =====
TEST(settings_defaults) {
  Settings s = Settings::defaults(OYSTER, WET);  NEAR(s.target_c, 20, 0); NEAR(s.precon_setpoint_c, 14, 0);
  s = Settings::defaults(LIONS_MANE, WET);       NEAR(s.target_c, 18, 0); NEAR(s.precon_setpoint_c, 12, 0);
  s = Settings::defaults(OYSTER, DRY);           NEAR(s.precon_setpoint_c, 18, 0);
  s = Settings::defaults(LIONS_MANE, DRY);       NEAR(s.precon_setpoint_c, 14, 0);
}
TEST(settings_written_from_outside_are_clamped) {
  Settings s; s.target_c = 40; s.precon_setpoint_c = -5;
  Controller c; c.set_settings(s);
  NEAR(c.settings().target_c, Limits::TARGET_MAX, 0);
  NEAR(c.settings().precon_setpoint_c, Limits::PRECON_MIN, 0);
  s.target_c = NAN; c.set_settings(s); NEAR(c.settings().target_c, 20, 0);
}

// ===== §1 sensor scaling =====
TEST(scaling_4_20ma) {
  NEAR(scale_4_20ma(4, 0, 2000), 0, 1e-9);
  NEAR(scale_4_20ma(12, 0, 2000), 1000, 1e-9);
  NEAR(scale_4_20ma(20, 0, 50), 50, 1e-9);
  NEAR(scale_4_20ma(0, 0, 2000), -500, 1e-9);   // broken loop reads below every fault limit
  CHECK(scale_4_20ma(0, 0, 50) < 2);
  CHECK(scale_4_20ma(0, 0, 100) < 20);
}

// ===== §3.1 fans =====
TEST(t01_co2_ramp) {
  Controller c = running(); Inputs in = normal();
  in.co2_ppm = 500;  NEAR(run(c, in, 15).exhaust_pct, 12, 0.01);
  in.co2_ppm = 600;  NEAR(run(c, in, 15).exhaust_pct, 12, 0.01);
  in.co2_ppm = 850;  NEAR(run(c, in, 15).exhaust_pct, 56, 0.01);
  in.co2_ppm = 1100; NEAR(run(c, in, 15).exhaust_pct, 100, 0.01);
}
TEST(t02_supply_ratio) {
  NEAR(supply_for(12), 9.96, 0.01);
  Controller c = running(); Inputs in = normal();
  in.co2_ppm = 600;  Outputs o = run(c, in, 15); NEAR(o.supply_pct, 10, 0.1);
  in.co2_ppm = 818;  o = run(c, in, 15); NEAR(o.exhaust_pct, 50.4, 0.2); NEAR(o.supply_pct, 38, 0.5);
  in.co2_ppm = 1100; o = run(c, in, 15); NEAR(o.supply_pct, 65, 0.1);
  CHECK(o.supply_pct < o.exhaust_pct);       // the room stays slightly negative
}
TEST(t03_co2_over_range_and_high) {
  Controller c = running(); Inputs in = normal();
  in.co2_ppm = 2000; Outputs o = run(c, in, 1);
  NEAR(o.exhaust_pct, 100, 0); CHECK(has(o, A_CO2_OVER_RANGE));
  Controller c2 = running(); in.co2_ppm = 1600;
  NEAR(run(c2, in, 1).exhaust_pct, 100, 0);
  double t = time_to_alarm(c2, in, A_CO2_HIGH, 1200);
  NEAR(t, 600, 2);                          // "CO2 high" after 10 min
}
TEST(t04_temperature_loop_adds_air) {
  Controller c = running(); Inputs in = normal();
  in.room_c = 22;                            // 2 °C over target
  Outputs o = run(c, in, 60);
  CHECK(o.exhaust_pct > 12 + 88 * 2 / 1.5 - 1 || o.exhaust_pct >= 99.9);
  CHECK(o.temp_demand > o.co2_demand);
}
TEST(temperature_loop_never_takes_air_away) {
  Controller c = running(); Inputs in = normal();
  in.room_c = 15; in.co2_ppm = 850;          // cold room
  Outputs o = run(c, in, 600);
  NEAR(o.temp_demand, 12, 0.01); NEAR(o.exhaust_pct, 56, 0.01);
}
TEST(temperature_integral_rate) {           // about 2.2 % per minute per °C
  Controller c = running(); Inputs in = normal();
  in.room_c = 20.5;                          // 0.5 °C over: P = 29.3 %
  Outputs o1 = run(c, in, 1);
  Outputs o2 = run(c, in, 600);              // 10 minutes later
  NEAR(o2.temp_demand - o1.temp_demand, 2.2 * 0.5 * 10, 0.3);
}
TEST(t05_emergency) {
  Controller c = running(); Inputs in = normal();
  in.room_c = 27; in.precon_c = 14;          // target + 7, pre-con much cooler
  Outputs o = run(c, in, 1);
  CHECK(o.emergency); NEAR(o.exhaust_pct, 100, 0);
  // not with a fan failed
  Controller c2 = running(); in.supply_ok = false;
  o = run(c2, in, 120);
  CHECK(!o.emergency); CHECK(o.temp_guard);
  // not when the pre-con air is not cooler
  Controller c3 = running(); in = normal(); in.room_c = 27; in.precon_c = 26;
  CHECK(!run(c3, in, 1).emergency);
  // not with a probe fault
  Controller c4 = running(); in.precon_c = 0;
  CHECK(!run(c4, in, 1).emergency);
}
TEST(power_up_limit) {
  Controller c; c.set_settings(Settings::defaults(OYSTER, WET));
  Inputs in = normal(); in.co2_ppm = 1100;   // would be 100 %
  Outputs o = c.tick(in, 1);
  NEAR(o.exhaust_pct, 40, 0); CHECK(o.power_up_limit);
  o = run(c, in, 298); NEAR(o.exhaust_pct, 40, 0);
  o = run(c, in, 2);   NEAR(o.exhaust_pct, 100, 0); CHECK(!o.power_up_limit);   // after 5 min
  // unless CO2 is high: 100 % at once
  Controller c2; in.co2_ppm = 1500;
  NEAR(c2.tick(in, 1).exhaust_pct, 100, 0);
}
TEST(fans_never_zero_while_powered) {
  Controller c = running(); Inputs in = normal(); in.co2_ppm = 400; in.room_c = 10; in.rh_pct = 50;
  Outputs o = run(c, in, 60);
  CHECK(o.exhaust_pct >= 5); CHECK(o.supply_pct >= 5);
}
TEST(t08_rh_demand) {
  Controller c = running(); Inputs in = normal(); in.rh_pct = 97.5;
  Outputs o = run(c, in, 15);
  NEAR(o.rh_demand, 26, 0.01); CHECK(o.exhaust_pct >= 26 - 1e-9);
  in.rh_pct = 99.5; NEAR(run(c, in, 15).rh_demand, 40, 0.01);   // capped at 40 %
}
TEST(humidity_never_slows_the_fans) {
  Controller c = running(); Inputs in = normal(); in.co2_ppm = 1000; in.rh_pct = 80;
  NEAR(run(c, in, 15).exhaust_pct, 12 + 88 * 0.8, 0.01);
}

// ===== §3.2 fog =====
TEST(t07_fog_hysteresis) {
  Controller c = running(); Inputs in = normal();
  in.rh_pct = 88; CHECK(!run(c, in, 15).fog);   // starts off at 90 % in normal(), stays off
  in.rh_pct = 86.9; CHECK(run(c, in, 1).fog);
  in.rh_pct = 92;   CHECK(run(c, in, 1).fog);   // stays on inside the band
  in.rh_pct = 93.1; CHECK(!run(c, in, 1).fog);
  in.rh_pct = 88;   CHECK(!run(c, in, 1).fog);  // stays off inside the band
}
TEST(t18_t19_tank_and_leak_stop_the_fog) {
  Controller c = running(); Inputs in = normal(); in.rh_pct = 80;
  CHECK(run(c, in, 1).fog);
  in.tank_ok = false; in.leak_input = false;  // tank float open: no 24 V reaches the leak input either
  Outputs o = run(c, in, 1);
  CHECK(!o.fog); CHECK(has(o, A_TANK_LOW)); CHECK(!has(o, A_LEAK));
  in.tank_ok = true; in.leak_input = false;   // leak only
  o = run(c, in, 1);
  CHECK(!o.fog); CHECK(has(o, A_LEAK)); CHECK(!has(o, A_TANK_LOW));
  in.leak_input = true; CHECK(run(c, in, 1).fog);
}
TEST(t20_fog_run_timer) {
  Controller c = running(); Inputs in = normal(); in.rh_pct = 50;   // stuck reading: fog never satisfied
  Outputs o = run(c, in, 1800);
  CHECK(o.fog); CHECK(!has(o, A_FOG_RUN_TIMER));
  o = run(c, in, 2);
  CHECK(has(o, A_FOG_RUN_TIMER)); CHECK(!o.fog);
  o = run(c, in, 3500); CHECK(has(o, A_FOG_RUN_TIMER)); CHECK(!o.fog);   // locked out and shown for an hour
  o = run(c, in, 120); CHECK(!has(o, A_FOG_RUN_TIMER)); CHECK(o.fog);   // then it may run again
}
TEST(fog_lockout_limits_a_stuck_sensor) {
  // a sensor stuck at a believable low reading: at most 30 min on in every 90 min
  Controller c = running(); Inputs in = normal(); in.rh_pct = 50;
  double on_s = 0; const int N = 6 * 3600;
  for (int i = 0; i < N; i++) on_s += c.tick(in, 1).fog;
  CHECK(on_s / N < 0.35);
  CHECK(on_s / N > 0.30);
}
TEST(t22_rh_sensor_fault_fog_timer) {
  for (int season = 0; season < 2; season++) {
    Controller c = running(Settings::defaults(OYSTER, season ? DRY : WET));
    Inputs in = normal(); in.rh_pct = 0;
    double on_s = 0;
    Outputs o;
    for (int i = 0; i < 3600; i++) { o = c.tick(in, 1); on_s += o.fog; }
    NEAR(on_s / 3600, season ? 0.2 : 0.1, 0.01);                 // 1 of 10 min wet, 2 of 10 dry
    CHECK(has(o, A_RH_SENSOR)); NEAR(o.rh_demand, 0, 0);
  }
}

// ===== §3.3, §3.4 lights and recirculation =====
TEST(t30_lights) {
  Controller c = running(); Inputs in = normal();
  in.hour_of_day = 5.99; CHECK(!c.tick(in, 1).lights);
  in.hour_of_day = 6;    CHECK(c.tick(in, 1).lights);
  in.hour_of_day = 17.99; CHECK(c.tick(in, 1).lights);
  in.hour_of_day = 18;   CHECK(!c.tick(in, 1).lights);
  in.door_open = true; in.hour_of_day = 12; CHECK(c.tick(in, 1).lights);   // the door doesn't change them
}
TEST(recirculation_fixed_50) {
  Controller c = running(); Inputs in = normal();
  NEAR(c.tick(in, 1).recirc_pct, 50, 0);
  in.door_open = true; in.co2_ppm = 0;
  NEAR(c.tick(in, 1).recirc_pct, 50, 0);
}

// ===== §4 door =====
TEST(t10_door) {
  Controller c = running(); Inputs in = normal(); in.rh_pct = 80;
  CHECK(run(c, in, 1).fog);
  in.door_open = true;
  Outputs o = run(c, in, 1);
  NEAR(o.exhaust_pct, 5, 0); NEAR(o.supply_pct, 5, 0); CHECK(!o.fog);
  in.door_open = false;
  o = run(c, in, 1);
  NEAR(o.exhaust_pct, 29.6, 0.01);                 // fans back at once
  o = run(c, in, 110); CHECK(!o.fog);            // fog waits 2 minutes
  o = run(c, in, 15);  CHECK(o.fog);
}
TEST(t11_t13_door_limit_20_min) {
  Controller c = running(); Inputs in = normal(); in.rh_pct = 80; in.door_open = true;
  Outputs o = run(c, in, 1200);
  NEAR(o.exhaust_pct, 5, 0); CHECK(!has(o, A_DOOR_OPEN_LONG));
  o = run(c, in, 2);
  CHECK(has(o, A_DOOR_OPEN_LONG)); NEAR(o.exhaust_pct, 29.6, 0.01); CHECK(!o.door_rule);
  o = run(c, in, 120); CHECK(o.fog);             // fog back on normal control too
}
TEST(t12_door_with_high_co2) {
  Controller c = running(); Inputs in = normal(); in.co2_ppm = 1600; in.door_open = true;
  Outputs o = run(c, in, 60);
  NEAR(o.exhaust_pct, 100, 0); CHECK(!o.door_rule);
}
TEST(t14_precon_door) {
  Controller c = running(); Inputs in = normal(); in.precon_door_open = true;
  Outputs o = run(c, in, 1200); CHECK(!has(o, A_PRECON_DOOR_LONG)); NEAR(o.exhaust_pct, 29.6, 0.01);
  CHECK(has(run(c, in, 2), A_PRECON_DOOR_LONG));
}

// ===== §4 guards and §7 fan alarms =====
TEST(t15_fan_failure_names_the_fan_at_speed) {
  // fans above 30 %: the switch is trusted, the alarm comes after 1 minute and names the fan
  struct { bool Fans::*dead; Alarm a; bool guards; } cases[] = {
      {&Fans::supply_dead, A_SUPPLY_FAN, true}, {&Fans::exhaust_dead, A_EXHAUST_FAN, true},
      {&Fans::recirc_dead, A_RECIRC_FAN, false}};
  for (auto& k : cases) {
    Controller c = running(); Inputs in = normal(); in.co2_ppm = 1000;   // exhaust 82 %, supply ~61 %
    Fans f; for (int i = 0; i < 30; i++) step_real(c, in, f);
    f.*(k.dead) = true;
    double t = -1;
    for (int i = 1; i <= 300 && t < 0; i++) if (has(step_real(c, in, f), k.a)) t = i;
    CHECK(t > 60 && t <= 63);
    Outputs o = step_real(c, in, f);
    CHECK(o.temp_guard == k.guards);              // supply/exhaust stop the temperature loop; recirc doesn't
  }
}
TEST(fan_proving_no_false_alarm_at_baseline) {
  // healthy fans at the 12-30 % baseline: the switches drop out, but nothing alarms; the fans are
  // bumped to 45 % for 90 s about once an hour to prove them
  Controller c = running(); Inputs in = normal(); in.co2_ppm = 600;     // exhaust 12 %
  Fans f; int bumps = 0; bool was = false; double bump_s = 0; Outputs o;
  for (int i = 0; i < 6 * 3600; i++) {
    o = step_real(c, in, f);
    CHECK(!has(o, A_SUPPLY_FAN) && !has(o, A_EXHAUST_FAN) && !has(o, A_RECIRC_FAN));
    if (o.fan_proving) { bump_s++; if (!was) bumps++; CHECK(o.exhaust_pct >= 45 - 1e-9); CHECK(o.supply_pct >= 33); }
    was = o.fan_proving;
  }
  CHECK(bumps >= 5 && bumps <= 7);              // about one an hour
  NEAR(bump_s / bumps, 90, 1);                  // 90 s each
}
TEST(fan_proving_finds_a_dead_fan_within_the_hour) {
  Controller c = running(); Inputs in = normal(); in.co2_ppm = 600;
  Fans f; f.exhaust_dead = true;
  double t = -1; Outputs o;
  for (int i = 1; i <= 2 * 3600 && t < 0; i++) { o = step_real(c, in, f); if (has(o, A_EXHAUST_FAN)) t = i; }
  CHECK(t > 0 && t <= 3600);                    // the next proving bump finds it
  o = step_real(c, in, f);
  CHECK(o.temp_guard);                          // from the next step, the temperature loop backs off
  // latched: still alarmed after the bump ends and the fans drop back
  for (int i = 0; i < 300; i++) o = step_real(c, in, f);
  CHECK(has(o, A_EXHAUST_FAN)); NEAR(o.exhaust_pct, 12, 0.01);
  // re-checked every 10 min; once fixed, the next check clears it
  f.exhaust_dead = false;
  bool cleared = false;
  for (int i = 0; i < 900 && !cleared; i++) cleared = !has(step_real(c, in, f), A_EXHAUST_FAN);
  CHECK(cleared);
}
TEST(t16_no_fan_alarm_or_bump_during_door_rule) {
  Controller c = running(); Inputs in = normal();
  Fans f; Outputs o;
  for (int i = 0; i < 2700; i++) o = step_real(c, in, f);   // healthy; the next bump is due ~5 min into the door rule
  CHECK(!o.fan_proving);
  f.supply_dead = true; in.door_open = true;
  for (int i = 0; i < 1200; i++) {               // the whole 20-min door rule
    o = step_real(c, in, f);
    CHECK(!o.fan_proving); NEAR(o.exhaust_pct, 5, 0);
  }
  CHECK(!has(o, A_SUPPLY_FAN));
  bool bumped = false;                           // the rule ends after 20 min: the overdue bump runs
  for (int i = 0; i < 30 && !bumped; i++) bumped = step_real(c, in, f).fan_proving;
  CHECK(bumped);
}
TEST(recirc_fan_alarm_still_works_during_door_rule) {
  Controller c = running(); Inputs in = normal(); in.door_open = true;
  Fans f; f.recirc_dead = true;
  double t = -1;
  for (int i = 1; i <= 300 && t < 0; i++) if (has(step_real(c, in, f), A_RECIRC_FAN)) t = i;
  NEAR(t, 61, 2);                                // §7: the recirculation fan keeps running at 50 %
}
TEST(t24_split_short_guard) {
  Controller c = running(); Inputs in = normal(); in.room_c = 22;
  Outputs o = run(c, in, 600); double pushed = o.temp_demand;
  CHECK(pushed > 50);
  in.precon_c = 15.5;                            // setpoint 14 + 1.5: split short
  o = run(c, in, 1);
  CHECK(o.temp_guard); CHECK(o.temp_demand < pushed);
  o = run(c, in, 3600);
  NEAR(o.temp_demand, 12, 0.01);                 // wound down; CO2 sets the fans
}
TEST(t23_room_probe_fault) {
  Controller c = running(); Inputs in = normal(); in.room_c = 0;
  Outputs o = run(c, in, 1);
  CHECK(o.room_fault); CHECK(o.temp_guard); CHECK(!o.emergency); CHECK(has(o, A_ROOM_SENSOR));
  NEAR(o.exhaust_pct, 29.6, 0.01);
  in = normal(); in.precon_c = 0;
  o = run(c, in, 1);
  CHECK(has(o, A_PRECON_SENSOR)); CHECK(!o.temp_guard);   // probe fault disables the split-short guard
}

// ===== §4 sensor faults =====
TEST(t21_co2_sensor_fault) {
  Controller c = running(); Inputs in = normal(); in.co2_ppm = scale_4_20ma(0, 0, 2000);
  Outputs o = run(c, in, 1);
  NEAR(o.exhaust_pct, 40, 0); CHECK(has(o, A_CO2_SENSOR));
  in.room_c = 22; o = run(c, in, 120);
  CHECK(o.exhaust_pct > 40);                     // temperature may add more
}

// ===== §7 alarms with delays =====
TEST(t06_temperature_alarms) {
  { Controller c = running(); Inputs in = normal(); in.room_c = 24.5; in.precon_c = 23;
    NEAR(time_to_alarm(c, in, A_ROOM_HOT, 4000), 1801, 2); }
  { Controller c = running(); Inputs in = normal(); in.room_c = 22.5; in.precon_c = 21.5;
    NEAR(time_to_alarm(c, in, A_ROOM_WARM, 8000), 7201, 2); }
  { Controller c = running(); Inputs in = normal(); in.room_c = 13.5;
    NEAR(time_to_alarm(c, in, A_ROOM_COLD, 4000), 3601, 2); }
  { Controller c = running(Settings::defaults(LIONS_MANE, WET)); Inputs in = normal(); in.precon_c = 12;
    in.room_c = 22.5; NEAR(time_to_alarm(c, in, A_ROOM_HOT, 4000), 1801, 2); }   // lion's mane: hot > 22 °C
}
TEST(hot_replaces_warm) {
  Controller c = running(); Inputs in = normal(); in.room_c = 24.5; in.precon_c = 23;
  Outputs o = run(c, in, 8000);
  CHECK(has(o, A_ROOM_HOT)); CHECK(!has(o, A_ROOM_WARM));
}
TEST(t09_rh_alarms) {
  { Controller c = running(); Inputs in = normal(); in.rh_pct = 74;
    NEAR(time_to_alarm(c, in, A_RH_LOW, 2000), 901, 2); }
  { Controller c = running(); Inputs in = normal(); in.rh_pct = 99;
    NEAR(time_to_alarm(c, in, A_RH_HIGH, 2000), 1801, 2); }
}
TEST(precon_alarms) {
  { Controller c = running(); Inputs in = normal(); in.precon_c = 18.5;
    NEAR(time_to_alarm(c, in, A_PRECON_WARM, 4000), 1801, 2); }
  { Controller c = running(); Inputs in = normal(); in.precon_c = 10.5;
    NEAR(time_to_alarm(c, in, A_PRECON_COLD, 2000), 601, 2); }
}
TEST(t25_setpoint_mismatch) {
  Controller c = running(); Inputs in = normal(); in.precon_c = 16;   // 2 °C off the 14 °C setpoint
  NEAR(time_to_alarm(c, in, A_PRECON_OFF_SETPOINT, 8000), 7201, 2);
}
TEST(t17_filter_dirty) {
  Controller c = running(); Inputs in = normal(); in.filter_dirty = true;
  Outputs o = run(c, in, 1);
  CHECK(has(o, A_FILTER_DIRTY)); NEAR(o.exhaust_pct, 29.6, 0.01);   // alarm only
}

// ===== §1, §7 alarm relay =====
TEST(t27_alarm_relay_closed_when_healthy) {
  Controller c = running(); Inputs in = normal();
  int closed = 0;
  for (int i = 0; i < 600; i++) closed += c.tick(in, 1).alarm_relay;
  NEAR(closed, 590, 0);                          // open 1 s each minute: the heartbeat
  in.tank_ok = false;
  closed = 0;
  for (int i = 0; i < 120; i++) closed += c.tick(in, 1).alarm_relay;
  NEAR(closed, 0, 0);                            // any alarm holds it open
}

// ===== §7 startup =====
TEST(t26_boot_restarts_timers) {
  Controller c = running(); Inputs in = normal(); in.room_c = 24.5; in.precon_c = 23;
  run(c, in, 1700);                              // 28 min hot
  c.boot();                                      // power cut and back
  Outputs o = run(c, in, 1700);
  CHECK(!has(o, A_ROOM_HOT));                    // the 30-min delay starts again
  CHECK(has(run(c, in, 200), A_ROOM_HOT));
  // instant alarms fire at once after boot
  c.boot(); in = normal(); in.co2_ppm = 2000;
  CHECK(has(c.tick(in, 1), A_CO2_OVER_RANGE));
}

// ===== §8 purge =====
TEST(purge_runs_fans_full_for_the_time_asked) {
  Controller c = running(); Inputs in = normal();
  c.request_purge(10);
  Outputs o = run(c, in, 1); NEAR(o.exhaust_pct, 100, 0); CHECK(o.purge);
  in.door_open = true; o = run(c, in, 60); NEAR(o.exhaust_pct, 100, 0);   // also with the door open
  in.door_open = false; o = run(c, in, 600 - 61); NEAR(o.exhaust_pct, 100, 0);
  o = run(c, in, 2); NEAR(o.exhaust_pct, 29.6, 0.01); CHECK(!o.purge);
}

// ===== review fixes: bad readings, priorities =====
TEST(co2_over_range_from_98_percent_of_scale) {
  Controller c = running(); Inputs in = normal();
  in.co2_ppm = 1990; Outputs o = run(c, in, 1); CHECK(o.co2_over); CHECK(has(o, A_CO2_OVER_RANGE));
  in.co2_ppm = 1950; o = run(c, in, 1); CHECK(!o.co2_over);
}
TEST(nan_readings_are_faults_and_the_loop_recovers) {
  Controller c = running(); Inputs in = normal();
  in.room_c = NAN; in.co2_ppm = NAN; in.rh_pct = NAN; in.precon_c = NAN;
  Outputs o = run(c, in, 600);
  CHECK(o.room_fault); CHECK(o.co2_fault); CHECK(o.rh_fault); CHECK(o.precon_fault);
  NEAR(o.exhaust_pct, 40, 0);                    // the CO2-fault speed
  CHECK(has(o, A_ROOM_SENSOR) && has(o, A_CO2_SENSOR) && has(o, A_RH_SENSOR) && has(o, A_PRECON_SENSOR));
  in = normal(); in.room_c = 23;                 // readings come back, room 3 °C over target
  o = run(c, in, 600);
  CHECK(o.temp_demand == o.temp_demand); CHECK(o.temp_demand > 50);
}
TEST(rh_sensor_failed_high_is_a_fault) {
  Controller c = running(); Inputs in = normal();
  in.rh_pct = scale_4_20ma(21, 0, 100);          // 106 %
  Outputs o = run(c, in, 1); CHECK(o.rh_fault); CHECK(has(o, A_RH_SENSOR));
  in.rh_pct = 100; o = run(c, in, 1); CHECK(!o.rh_fault);
}
TEST(power_up_limit_wins_over_emergency) {        // §4: the split restarts first
  Controller c; c.set_settings(Settings::defaults(OYSTER, WET));
  Inputs in = normal(); in.room_c = 27.5; in.precon_c = 14;
  Outputs o = c.tick(in, 1);
  CHECK(o.emergency); NEAR(o.exhaust_pct, 40, 0); CHECK(o.power_up_limit);
}
TEST(purge_wins_over_power_up_limit) {           // §4: a purge the operator asked for
  Controller c; c.set_settings(Settings::defaults(OYSTER, WET));
  c.request_purge(5);
  Outputs o = c.tick(normal(), 1);
  NEAR(o.exhaust_pct, 100, 0); CHECK(!o.power_up_limit); CHECK(o.purge);
}
TEST(door_with_high_co2_keeps_fans_but_stops_fog) {   // §3.2: fog off while the door is open
  Controller c = running(); Inputs in = normal(); in.co2_ppm = 1600; in.rh_pct = 80; in.door_open = true;
  Outputs o = run(c, in, 10);
  NEAR(o.exhaust_pct, 100, 0); CHECK(!o.door_rule); CHECK(!o.fog);
}
TEST(lights_on_until_the_clock_is_set) {
  Controller c = running(); Inputs in = normal(); in.hour_of_day = -1;
  CHECK(run(c, in, 1).lights);
  in.hour_of_day = 22; CHECK(!run(c, in, 1).lights);
}
TEST(heartbeat_at_uneven_steps) {                // a slow loop must not hide the pulse for long
  Controller c = running(); Inputs in = normal();
  double t = 0, last_gap = 0, worst = 0;
  for (int i = 0; i < 3600; i++) {
    Outputs o = c.tick(in, 1.004); t += 1.004;
    if (!o.alarm_relay) { if (last_gap > 0) worst = std::fmax(worst, t - last_gap); last_gap = t; }
  }
  CHECK(worst > 0 && worst <= 125);              // well under Home Assistant's 5-min limit
}

// ===== the program explains itself (logic view, Home Assistant) =====
TEST(fan_reason_names_the_rule_in_charge) {
  Controller c = running(); Inputs in = normal();
  CHECK(run(c, in, 1).fan_reason == FR_CO2);
  in.co2_ppm = 0; CHECK(run(c, in, 1).fan_reason == FR_CO2_FAULT);
  in = normal(); in.co2_ppm = 1990; CHECK(run(c, in, 1).fan_reason == FR_CO2_OVER);
  Controller t = running(); in = normal(); in.co2_ppm = 600; in.room_c = 21.5;
  CHECK(run(t, in, 60).fan_reason == FR_TEMP);
  Controller r = running(); in = normal(); in.co2_ppm = 600; in.room_c = 19; in.rh_pct = 98.5;
  CHECK(run(r, in, 1).fan_reason == FR_RH);
  Controller e = running(); in = normal(); in.room_c = 27; in.precon_c = 14;
  CHECK(run(e, in, 1).fan_reason == FR_EMERGENCY);
  Controller b; b.set_settings(Settings::defaults(OYSTER, WET)); in = normal(); in.co2_ppm = 1100;
  CHECK(b.tick(in, 1).fan_reason == FR_POWER_UP);
  in.co2_ppm = 600; CHECK(b.tick(in, 1).fan_reason == FR_CO2);   // under the cap: CO2 is still in charge
  Controller d = running(); in = normal(); in.door_open = true; CHECK(run(d, in, 1).fan_reason == FR_DOOR);
  Controller pg = running(); pg.request_purge(5); CHECK(run(pg, normal(), 1).fan_reason == FR_PURGE);
  Controller pv = running(); in = normal(); in.co2_ppm = 600; Fans f; bool saw = false;
  for (int i = 0; i < 4000 && !saw; i++) { Outputs o = step_real(pv, in, f); if (o.fan_proving) saw = o.fan_reason == FR_PROVING; }
  CHECK(saw);
  for (int r2 = 0; r2 < FR_COUNT; r2++) CHECK(fan_reason_name((FanReason)r2)[0] != '?');
}
TEST(fog_reason_names_why) {
  Controller c = running(); Inputs in = normal(); in.rh_pct = 80;
  CHECK(run(c, in, 1).fog_reason == GR_ON_LOW_RH);
  in.rh_pct = 90; CHECK(run(c, in, 1).fog_reason == GR_HOLD_ON);
  in.rh_pct = 95; CHECK(run(c, in, 1).fog_reason == GR_OFF_HIGH_RH);
  in.rh_pct = 90; CHECK(run(c, in, 1).fog_reason == GR_HOLD_OFF);
  in.door_open = true; CHECK(run(c, in, 1).fog_reason == GR_DOOR);
  in.door_open = false; CHECK(run(c, in, 1).fog_reason == GR_DOOR_LOCK);
  run(c, in, 130); in.tank_ok = false; CHECK(run(c, in, 1).fog_reason == GR_TANK);
  in.tank_ok = true; in.leak_input = false; CHECK(run(c, in, 1).fog_reason == GR_LEAK);
  in.leak_input = true; in.rh_pct = 0; Outputs o = run(c, in, 1);
  CHECK(o.fog_reason == (o.fog ? GR_FAULT_ON : GR_FAULT_OFF));
  Controller l = running(); in = normal(); in.rh_pct = 50; run(l, in, 1802);
  CHECK(run(l, in, 1).fog_reason == GR_LOCKOUT);
  for (int r = 0; r < GR_COUNT; r++) CHECK(fog_reason_name((FogReason)r)[0] != '?');
}
TEST(status_timers) {
  Controller c; c.set_settings(Settings::defaults(OYSTER, WET));
  Inputs in = normal(); run(c, in, 100);
  NEAR(c.status().power_up_left_s, 200, 1e-9);
  in.door_open = true; run(c, in, 300);
  NEAR(c.status().door_rule_left_s, 900, 1e-9);
  NEAR(c.alarm_elapsed_s(A_DOOR_OPEN_LONG), 300, 1e-9);
  NEAR(alarm_delay_s(A_DOOR_OPEN_LONG), 1200, 0);
  in.door_open = false; run(c, in, 30);
  NEAR(c.status().fog_lock_left_s, 90, 1e-9);
  c.request_purge(2); NEAR(c.status().purge_left_s, 120, 1e-9);
  NEAR(alarm_delay_s(A_ROOM_WARM), 7200, 0); NEAR(alarm_delay_s(A_TANK_LOW), 0, 0);
}
TEST(parameter_table_matches_the_constants) {
  int n = 0; const Param* p = params(&n);
  CHECK(n > 50);
  double v = 0;
  CHECK(param("CO2_FULL", &v)); NEAR(v, Controller::CO2_FULL, 0);
  CHECK(param("PROVE_EXHAUST_PCT", &v)); NEAR(v, Controller::PROVE_EXHAUST_PCT, 0);
  CHECK(!param("NOT_A_PARAM", &v));
  for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) CHECK(std::string(p[i].key) != p[j].key);   // unique keys
}

int main() {
  for (auto& t : tests()) { g_test = t.name; t.fn(); }
  std::printf("%zu tests, %d checks, %d failed\n", tests().size(), g_checks, g_fail);
  return g_fail ? 1 : 0;
}
