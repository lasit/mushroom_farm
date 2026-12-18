// Fruiting-room control rules. Every number and rule comes from docs/control_sequences.md; the
// section is given next to each one. The order of the steps matches the room model's reference
// controller (tools/model/climate_sim.js), so the closed-loop test can compare the two.
#include "FarmLogic.h"
#include <math.h>

namespace farm {

static double clampd(double x, double a, double b) { return x < a ? a : (x > b ? b : x); }
static double maxd(double a, double b) { return a > b ? a : b; }
static double mind(double a, double b) { return a < b ? a : b; }

Settings Settings::defaults(Variety v, Season s) {
  Settings r;
  r.variety = v;
  r.season = s;
  r.target_c = v == OYSTER ? 20 : 18;                                   // §2
  r.precon_setpoint_c = s == DRY ? (v == OYSTER ? 18 : 14) : (v == OYSTER ? 14 : 12);
  return r;
}

Settings clamp_settings(const Settings& in) {
  Settings s = in;
  if (s.variety != OYSTER && s.variety != LIONS_MANE) s.variety = OYSTER;
  if (s.season != WET && s.season != DRY) s.season = WET;
  if (!(s.target_c == s.target_c)) s.target_c = 20;                     // NaN
  if (!(s.precon_setpoint_c == s.precon_setpoint_c)) s.precon_setpoint_c = 14;
  s.target_c = clampd(s.target_c, Limits::TARGET_MIN, Limits::TARGET_MAX);
  s.precon_setpoint_c = clampd(s.precon_setpoint_c, Limits::PRECON_MIN, Limits::PRECON_MAX);
  return s;
}

const char* alarm_name(Alarm a) {
  static const char* const names[A_COUNT] = {
      "CO2 high", "CO2 over range", "CO2 sensor fault",
      "Room hot", "Room warm", "Room cold", "Room temperature sensor fault",
      "RH low", "RH high", "RH sensor fault", "Fog ran 30 min",
      "Pre-con warm", "Pre-con cold", "Pre-con off setpoint", "Pre-con probe fault",
      "Supply fan", "Recirculation fan", "Exhaust fan",
      "Filter dirty", "Tank low", "Leak", "Fruiting door open or switch fault", "Pre-con door open"};
  return a < A_COUNT ? names[a] : "?";
}

const char* fan_reason_name(FanReason r) {
  static const char* const names[FR_COUNT] = {
      "CO2 demand", "CO2 sensor fault: fixed speed", "CO2 over range: full speed", "temperature loop",
      "humidity demand", "emergency: room far too hot", "power-up limit (split restarting)", "purge",
      "door rule", "fan-proving bump"};
  return r < FR_COUNT ? names[r] : "?";
}

const char* fog_reason_name(FogReason r) {
  static const char* const names[GR_COUNT] = {
      "on: humidity below the on point", "on: rising to the off point", "off: waiting for the on point",
      "off: humidity above the off point", "off: door open", "off: just after the door", "off: tank low",
      "off: leak", "off: locked out after a 30-min run", "on: humidity sensor fault timer",
      "off: humidity sensor fault timer"};
  return r < GR_COUNT ? names[r] : "?";
}

using C = Controller;
static const Param PARAMS[] = {
    {"CO2_LOW", C::CO2_LOW, "ppm"}, {"CO2_FULL", C::CO2_FULL, "ppm"}, {"CO2_FAULT", C::CO2_FAULT, "ppm"},
    {"CO2_RANGE_TOP", C::CO2_RANGE_TOP, "ppm"}, {"CO2_OVER", C::CO2_OVER, "ppm"}, {"CO2_HIGH", C::CO2_HIGH, "ppm"},
    {"RH_FAULT_LOW", C::RH_FAULT_LOW, "%"}, {"RH_FAULT_HIGH", C::RH_FAULT_HIGH, "%"},
    {"SENSOR_T_MIN", C::SENSOR_T_MIN, "°C"}, {"SENSOR_T_MAX", C::SENSOR_T_MAX, "°C"},
    {"FAN_MIN", C::FAN_MIN, "%"}, {"FAN_DOOR", C::FAN_DOOR, "%"}, {"FAN_CO2_FAULT", C::FAN_CO2_FAULT, "%"},
    {"FAN_POWER_UP", C::FAN_POWER_UP, "%"}, {"RECIRC", C::RECIRC, "%"},
    {"TEMP_P_SPAN_C", C::TEMP_P_SPAN_C, "°C"}, {"TEMP_I_PER_H", C::TEMP_I_PER_H, "/h per °C"},
    {"SPLIT_SHORT_C", C::SPLIT_SHORT_C, "°C"}, {"EMERGENCY_C", C::EMERGENCY_C, "°C"}, {"EMERGENCY_PRECON_C", C::EMERGENCY_PRECON_C, "°C"},
    {"RH_DEMAND_FROM", C::RH_DEMAND_FROM, "%"}, {"RH_DEMAND_TO", C::RH_DEMAND_TO, "%"}, {"RH_DEMAND_MAX", C::RH_DEMAND_MAX, "%"},
    {"SUPPLY_RATIO_LOW", C::SUPPLY_RATIO_LOW, ""}, {"SUPPLY_RATIO_DROP", C::SUPPLY_RATIO_DROP, ""},
    {"FOG_ON_BELOW", C::FOG_ON_BELOW, "%"}, {"FOG_OFF_ABOVE", C::FOG_OFF_ABOVE, "%"},
    {"FOG_LOCK_S", C::FOG_LOCK_S, "s"}, {"FOG_MAX_RUN_S", C::FOG_MAX_RUN_S, "s"}, {"FOG_TRIP_LOCKOUT_S", C::FOG_TRIP_LOCKOUT_S, "s"},
    {"FOG_FAULT_CYCLE_S", C::FOG_FAULT_CYCLE_S, "s"}, {"FOG_FAULT_ON_WET_S", C::FOG_FAULT_ON_WET_S, "s"}, {"FOG_FAULT_ON_DRY_S", C::FOG_FAULT_ON_DRY_S, "s"},
    {"POWER_UP_S", C::POWER_UP_S, "s"}, {"DOOR_RULE_S", C::DOOR_RULE_S, "s"},
    {"LIGHTS_ON_H", C::LIGHTS_ON_H, "h"}, {"LIGHTS_OFF_H", C::LIGHTS_OFF_H, "h"},
    {"PROVE_TRUST_PCT", C::PROVE_TRUST_PCT, "%"}, {"PROVE_EXHAUST_PCT", C::PROVE_EXHAUST_PCT, "%"},
    {"PROVE_EVERY_S", C::PROVE_EVERY_S, "s"}, {"PROVE_RETRY_S", C::PROVE_RETRY_S, "s"}, {"PROVE_RUN_S", C::PROVE_RUN_S, "s"},
    {"FAN_ALARM_S", C::FAN_ALARM_S, "s"},
    {"AL_ROOM_HOT_C", C::AL_ROOM_HOT_C, "°C"}, {"AL_ROOM_HOT_MIN", C::AL_ROOM_HOT_MIN, "min"},
    {"AL_ROOM_WARM_C", C::AL_ROOM_WARM_C, "°C"}, {"AL_ROOM_WARM_MIN", C::AL_ROOM_WARM_MIN, "min"},
    {"AL_ROOM_COLD_C", C::AL_ROOM_COLD_C, "°C"}, {"AL_ROOM_COLD_MIN", C::AL_ROOM_COLD_MIN, "min"},
    {"AL_CO2_HIGH_MIN", C::AL_CO2_HIGH_MIN, "min"}, {"AL_RH_LOW", C::AL_RH_LOW, "%"}, {"AL_RH_LOW_MIN", C::AL_RH_LOW_MIN, "min"},
    {"AL_RH_HIGH", C::AL_RH_HIGH, "%"}, {"AL_RH_HIGH_MIN", C::AL_RH_HIGH_MIN, "min"},
    {"AL_PRE_WARM_C", C::AL_PRE_WARM_C, "°C"}, {"AL_PRE_WARM_MIN", C::AL_PRE_WARM_MIN, "min"},
    {"AL_PRE_COLD_C", C::AL_PRE_COLD_C, "°C"}, {"AL_PRE_COLD_MIN", C::AL_PRE_COLD_MIN, "min"},
    {"AL_PRE_OFF_C", C::AL_PRE_OFF_C, "°C"}, {"AL_PRE_OFF_MIN", C::AL_PRE_OFF_MIN, "min"},
    {"TARGET_MIN", Limits::TARGET_MIN, "°C"}, {"TARGET_MAX", Limits::TARGET_MAX, "°C"},
    {"PRECON_MIN", Limits::PRECON_MIN, "°C"}, {"PRECON_MAX", Limits::PRECON_MAX, "°C"},
};

const Param* params(int* count) { *count = (int)(sizeof PARAMS / sizeof PARAMS[0]); return PARAMS; }

static bool same(const char* a, const char* b) { while (*a && *a == *b) { a++; b++; } return *a == *b; }
bool param(const char* key, double* value) {
  for (const Param& p : PARAMS) if (same(p.key, key)) { *value = p.value; return true; }
  return false;
}

double alarm_delay_s(Alarm a) {
  switch (a) {
    case A_CO2_HIGH: return C::AL_CO2_HIGH_MIN * 60;
    case A_ROOM_HOT: return C::AL_ROOM_HOT_MIN * 60;
    case A_ROOM_WARM: return C::AL_ROOM_WARM_MIN * 60;
    case A_ROOM_COLD: return C::AL_ROOM_COLD_MIN * 60;
    case A_RH_LOW: return C::AL_RH_LOW_MIN * 60;
    case A_RH_HIGH: return C::AL_RH_HIGH_MIN * 60;
    case A_PRECON_WARM: return C::AL_PRE_WARM_MIN * 60;
    case A_PRECON_COLD: return C::AL_PRE_COLD_MIN * 60;
    case A_PRECON_OFF_SETPOINT: return C::AL_PRE_OFF_MIN * 60;
    case A_SUPPLY_FAN: case A_RECIRC_FAN: case A_EXHAUST_FAN: return C::FAN_ALARM_S;
    case A_DOOR_OPEN_LONG: case A_PRECON_DOOR_LONG: return C::DOOR_RULE_S;
    default: return 0;
  }
}

double Controller::alarm_elapsed_s(Alarm a) const {
  switch (a) {
    case A_CO2_HIGH: return timer_s_[T_CO2_HI];
    case A_ROOM_HOT: return timer_s_[T_ROOM_HOT];
    case A_ROOM_WARM: return timer_s_[T_ROOM_WARM];
    case A_ROOM_COLD: return timer_s_[T_ROOM_COLD];
    case A_RH_LOW: return timer_s_[T_RH_LO];
    case A_RH_HIGH: return timer_s_[T_RH_HI];
    case A_PRECON_WARM: return timer_s_[T_PRE_HI];
    case A_PRECON_COLD: return timer_s_[T_PRE_LO];
    case A_PRECON_OFF_SETPOINT: return timer_s_[T_PRE_OFF];
    case A_SUPPLY_FAN: return timer_s_[T_SUPPLY];
    case A_RECIRC_FAN: return timer_s_[T_RECIRC];
    case A_EXHAUST_FAN: return timer_s_[T_EXHAUST];
    case A_DOOR_OPEN_LONG: return door_s_;
    case A_PRECON_DOOR_LONG: return precon_door_s_;
    default: return 0;
  }
}

Status Controller::status() const {
  Status st;
  st.uptime_s = uptime_s_;
  st.power_up_left_s = maxd(0, POWER_UP_S - uptime_s_);
  st.door_open_s = door_s_;
  st.door_rule_left_s = door_s_ > 0 ? maxd(0, DOOR_RULE_S - door_s_) : 0;
  st.fog_lock_left_s = fog_lock_s_;
  st.fog_on_s = fog_on_s_;
  st.fog_lockout_left_s = fog_trip_s_;
  st.fog_cycle_s = fog_cycle_s_;
  st.purge_left_s = purge_s_;
  st.temp_integral_pct = 88 * integral_;
  for (int i = 0; i < 3; i++) { st.since_proven_s[i] = since_proven_s_[i]; st.fan_failed[i] = fan_failed_[i]; }
  const bool due_kind = since_proven_s_[0] > PROVE_EVERY_S || since_proven_s_[1] > PROVE_EVERY_S || fan_failed_[0] || fan_failed_[1];
  const double until_due = due_kind ? 0 : mind(PROVE_EVERY_S - since_proven_s_[0], PROVE_EVERY_S - since_proven_s_[1]);
  st.next_prove_s = maxd(maxd(0, until_due), PROVE_RETRY_S - since_attempt_s_);
  st.proving_left_s = prove_s_;
  st.precon_door_open_s = precon_door_s_;
  return st;
}

double scale_4_20ma(double ma, double lo, double hi) { return lo + (ma - 4.0) * (hi - lo) / 16.0; }

void Controller::boot() {
  uptime_s_ = 0;
  integral_ = 0;
  fog_lock_s_ = 0;
  fog_cycle_s_ = 0;
  fog_on_s_ = 0;
  fog_trip_s_ = 0;
  purge_s_ = 0;
  fog_ = false;
  clock_s_ = 0;
  for (int i = 0; i < 3; i++) { since_proven_s_[i] = 0; fan_failed_[i] = false; last_cmd_[i] = 0; }
  prove_s_ = 0;
  since_attempt_s_ = 0;
  reset_alarm_timers();
}

void Controller::reset_alarm_timers() {
  for (int i = 0; i < T_COUNT; i++) timer_s_[i] = 0;
  door_s_ = 0;
  precon_door_s_ = 0;
}

Outputs Controller::tick(const Inputs& in, double dt) {
  Outputs o;
  const Settings& st = settings_;
  const double h = dt / 3600.0;                       // hours, as in the room model
  const double target = st.target_c, setp = st.precon_setpoint_c;

  // ---- sensor faults (§1, §7) ----
  // written as "not inside the healthy range" so that a NaN reading also counts as a fault
  o.room_fault = !(in.room_c >= SENSOR_T_MIN && in.room_c <= SENSOR_T_MAX);
  o.precon_fault = !(in.precon_c >= SENSOR_T_MIN && in.precon_c <= SENSOR_T_MAX);
  o.co2_fault = !(in.co2_ppm >= CO2_FAULT);           // dead sensor or broken wire
  o.co2_over = !o.co2_fault && in.co2_ppm >= CO2_OVER; // at the top of the 0-2000 ppm range
  o.rh_fault = !(in.rh_pct >= RH_FAULT_LOW && in.rh_pct <= RH_FAULT_HIGH);   // dead (0 mA) or failed high (> 20.5 mA)
  const bool tank_low = !in.tank_ok;
  const bool leak = in.tank_ok && !in.leak_input;     // UI12 only means something while UI08 is closed
  const double err = in.room_c - target;
  const bool co2_high = in.co2_ppm >= CO2_HIGH || o.co2_over;

  // ---- CO2 demand (§3.1): 600 -> 1100 ppm = 12 -> 100 %. Fault: 40 %. Over range: 100 % ----
  o.co2_demand = o.co2_fault ? FAN_CO2_FAULT
               : o.co2_over ? 100
               : clampd(FAN_MIN + (100 - FAN_MIN) * (in.co2_ppm - CO2_LOW) / (CO2_FULL - CO2_LOW), FAN_MIN, 100);

  // ---- temperature demand (§3.1, §4): PI, only above target. P: 88 % per 1.5 °C. I: 1.5/h per °C
  // (about 2.2 % per minute per °C). Wound down while a supply/exhaust fan has failed, the split
  // is short (pre-con > setpoint + 1 °C) or the room probe has a fault ----
  const bool split_short = !o.precon_fault && in.precon_c > setp + SPLIT_SHORT_C;
  const bool fan_failed = fan_failed_[0] || fan_failed_[1];             // supply or exhaust, from the last step
  o.temp_guard = split_short || fan_failed || o.room_fault;
  if (o.temp_guard) {
    integral_ = maxd(0, integral_ - h * TEMP_I_PER_H);
    o.temp_demand = FAN_MIN + 88 * integral_;
  } else {
    const double raw = 88 * (err / TEMP_P_SPAN_C) + 88 * integral_;
    const bool windup = (raw >= 88 && err > 0) || (raw <= 0 && err < 0);
    if (!windup) integral_ = clampd(integral_ + err * h * TEMP_I_PER_H, 0, 1);
    o.temp_demand = FAN_MIN + clampd(88 * (err / TEMP_P_SPAN_C) + 88 * integral_, 0, 88);
  }

  // ---- RH demand (§3.1): 96 -> 99 % = 12 -> 40 %, none with a faulty sensor ----
  o.rh_demand = o.rh_fault ? 0 : clampd(FAN_MIN + (RH_DEMAND_MAX - FAN_MIN) * (in.rh_pct - RH_DEMAND_FROM) / (RH_DEMAND_TO - RH_DEMAND_FROM), FAN_MIN, RH_DEMAND_MAX);

  double ex = maxd(o.co2_demand, maxd(o.temp_demand, o.rh_demand));
  // which demand is in charge (ties go to CO2, then temperature)
  FanReason why = o.co2_demand >= o.temp_demand && o.co2_demand >= o.rh_demand
                      ? (o.co2_fault ? FR_CO2_FAULT : o.co2_over ? FR_CO2_OVER : FR_CO2)
                      : o.temp_demand >= o.rh_demand ? FR_TEMP : FR_RH;

  // ---- emergency (§3.1): > 6 °C over target, pre-con at least 2 °C cooler, both probes healthy,
  // no supply/exhaust fan failed ----
  o.emergency = err > EMERGENCY_C && !o.room_fault && !o.precon_fault && !fan_failed && in.precon_c < in.room_c - EMERGENCY_PRECON_C;
  if (o.emergency) { ex = 100; why = FR_EMERGENCY; }

  // ---- power-up (§3.1, §7): at most 40 % for 5 min, unless CO2 is high ----
  o.power_up_limit = uptime_s_ < POWER_UP_S && !co2_high;
  if (o.power_up_limit && ex > FAN_POWER_UP) why = FR_POWER_UP;
  if (o.power_up_limit) ex = mind(ex, FAN_POWER_UP);

  // ---- purge (§8): fans 100 % for the requested time, also with the door open ----
  o.purge = purge_s_ > 0;
  if (o.purge) { ex = 100; o.power_up_limit = false; why = FR_PURGE; }      // a purge the operator asked for wins (§4)

  // ---- door (§3.1, §4): 5 % while open, for 20 min at most, only while CO2 < 1500 ----
  o.door_rule = in.door_open && door_s_ <= DOOR_RULE_S && !co2_high && !o.purge;
  if (o.door_rule) { ex = FAN_DOOR; why = FR_DOOR; }

  // ---- fan proving (§3.1): bump the fans if the supply or exhaust switch hasn't been checked for an
  // hour, or every 10 min while a fan failure is latched. Not during the door rule ----
  // (a fan that has failed stays unproven, so the 10-min gap between attempts also stops a non-stop bump)
  const bool prove_due = (since_proven_s_[0] > PROVE_EVERY_S || since_proven_s_[1] > PROVE_EVERY_S ||
                          fan_failed_[0] || fan_failed_[1]) && since_attempt_s_ > PROVE_RETRY_S;
  if (prove_s_ <= 0 && !o.door_rule && prove_due) { prove_s_ = PROVE_RUN_S; since_attempt_s_ = 0; }
  o.fan_proving = prove_s_ > 0 && !o.door_rule;
  if (o.fan_proving && ex < PROVE_EXHAUST_PCT) why = FR_PROVING;
  if (o.fan_proving) ex = maxd(ex, PROVE_EXHAUST_PCT);

  o.exhaust_pct = ex;
  o.fan_reason = why;
  // supply = exhaust × ratio, 0.83 at 12 % falling to 0.65 at 100 % (§3.1)
  o.supply_pct = o.door_rule ? FAN_DOOR : ex * (SUPPLY_RATIO_LOW - clampd((ex - FAN_MIN) / 88, 0, 1) * SUPPLY_RATIO_DROP);
  o.recirc_pct = RECIRC;                                                 // §3.4

  // ---- lights 06:00-18:00 (§3.3). No clock yet: on ----
  if (in.hour_of_day < 0) o.lights = true;
  else { const double hr = fmod(in.hour_of_day, 24.0); o.lights = hr >= LIGHTS_ON_H && hr < LIGHTS_OFF_H; }

  // ---- fog (§3.2): on < 87 %, off > 93 %. Off with the door rule and 2 min after, tank low, leak,
  // and after 30 min non-stop: then off for an hour (lock-out), so a sensor stuck at a believable low
  // reading can't keep the fog running. RH fault: 10-min cycle, 1 on (wet) / 2 on (dry) ----
  const bool door_fog = in.door_open && door_s_ <= DOOR_RULE_S;
  if (door_fog) fog_lock_s_ = FOG_LOCK_S; else fog_lock_s_ = maxd(0, fog_lock_s_ - dt);
  fog_cycle_s_ = fmod(fog_cycle_s_ + dt, FOG_FAULT_CYCLE_S);
  fog_on_s_ = fog_ ? fog_on_s_ + dt : 0;
  if (fog_on_s_ > FOG_MAX_RUN_S) fog_trip_s_ = FOG_TRIP_LOCKOUT_S;       // ran 30 min non-stop
  fog_trip_s_ = maxd(0, fog_trip_s_ - dt);
  const bool fog_ok = !door_fog && fog_lock_s_ <= 0 && !tank_low && !leak && fog_trip_s_ <= 0;
  FogReason fr;
  if (!fog_ok || fog_on_s_ > FOG_MAX_RUN_S) {
    fog_ = false;
    fr = door_fog ? GR_DOOR : fog_lock_s_ > 0 ? GR_DOOR_LOCK : tank_low ? GR_TANK : leak ? GR_LEAK : GR_LOCKOUT;
  } else if (o.rh_fault) {
    fog_ = fog_cycle_s_ < (st.season == DRY ? FOG_FAULT_ON_DRY_S : FOG_FAULT_ON_WET_S);
    fr = fog_ ? GR_FAULT_ON : GR_FAULT_OFF;
  } else if (in.rh_pct < FOG_ON_BELOW) { fog_ = true; fr = GR_ON_LOW_RH; }
  else if (in.rh_pct > FOG_OFF_ABOVE) { fog_ = false; fr = GR_OFF_HIGH_RH; }
  else fr = fog_ ? GR_HOLD_ON : GR_HOLD_OFF;
  o.fog = fog_;
  o.fog_reason = fr;

  // ---- alarm delay timers (§7). They start from zero at every boot ----
  door_s_ = in.door_open ? door_s_ + dt : 0;
  precon_door_s_ = in.precon_door_open ? precon_door_s_ + dt : 0;
  hold(T_CO2_HI, in.co2_ppm > CO2_HIGH, dt);
  hold(T_ROOM_HOT, !o.room_fault && in.room_c > target + AL_ROOM_HOT_C, dt);
  hold(T_ROOM_WARM, !o.room_fault && in.room_c > target + AL_ROOM_WARM_C, dt);
  hold(T_ROOM_COLD, !o.room_fault && in.room_c < target - AL_ROOM_COLD_C, dt);
  hold(T_RH_LO, !o.rh_fault && in.rh_pct < AL_RH_LOW, dt);
  hold(T_RH_HI, in.rh_pct > AL_RH_HIGH, dt);
  hold(T_PRE_HI, !o.precon_fault && in.precon_c > setp + AL_PRE_WARM_C, dt);
  hold(T_PRE_LO, !o.precon_fault && in.precon_c < setp - AL_PRE_COLD_C, dt);
  hold(T_PRE_OFF, !o.precon_fault && fabs(in.precon_c - setp) > AL_PRE_OFF_C, dt);
  // fan switches (§3.1, §7): trusted only while the fan ran at 30 % or more when the switch was read.
  // Open for 1 min while trusted = failed (latched). Closed while trusted = proven, clears the failure.
  {
    const double cmd[3] = {o.supply_pct, o.exhaust_pct, o.recirc_pct};
    const bool ok[3] = {in.supply_ok, in.exhaust_ok, in.recirc_ok};
    const Timer tm[3] = {T_SUPPLY, T_EXHAUST, T_RECIRC};
    for (int i = 0; i < 3; i++) {
      const bool trusted = last_cmd_[i] >= PROVE_TRUST_PCT;
      if (trusted && ok[i]) { fan_failed_[i] = false; since_proven_s_[i] = 0; }
      else since_proven_s_[i] += dt;
      hold(tm[i], trusted && !ok[i], dt);
      if (timer_s_[tm[i]] > FAN_ALARM_S) fan_failed_[i] = true;
      last_cmd_[i] = cmd[i];
    }
    prove_s_ = maxd(0, prove_s_ - dt);
    since_attempt_s_ += dt;
  }

  uint32_t a = 0;
  auto set = [&a](Alarm id, bool on) { if (on) a |= (1UL << id); };
  set(A_CO2_SENSOR, o.co2_fault);
  set(A_CO2_OVER_RANGE, o.co2_over);
  set(A_ROOM_SENSOR, o.room_fault);
  set(A_PRECON_SENSOR, o.precon_fault);
  set(A_RH_SENSOR, o.rh_fault);
  set(A_FILTER_DIRTY, in.filter_dirty);
  set(A_CO2_HIGH, min_(T_CO2_HI) > AL_CO2_HIGH_MIN);
  const bool hot = min_(T_ROOM_HOT) > AL_ROOM_HOT_MIN;
  set(A_ROOM_HOT, hot);
  set(A_ROOM_WARM, !hot && min_(T_ROOM_WARM) > AL_ROOM_WARM_MIN);       // one alarm per problem
  set(A_ROOM_COLD, min_(T_ROOM_COLD) > AL_ROOM_COLD_MIN);
  set(A_RH_LOW, min_(T_RH_LO) > AL_RH_LOW_MIN);
  set(A_RH_HIGH, min_(T_RH_HI) > AL_RH_HIGH_MIN);
  const bool pre_hot = min_(T_PRE_HI) > AL_PRE_WARM_MIN, pre_cold = min_(T_PRE_LO) > AL_PRE_COLD_MIN;
  set(A_PRECON_WARM, pre_hot);
  set(A_PRECON_COLD, pre_cold);
  set(A_PRECON_OFF_SETPOINT, !pre_cold && !pre_hot && min_(T_PRE_OFF) > AL_PRE_OFF_MIN);
  set(A_SUPPLY_FAN, fan_failed_[0]);
  set(A_EXHAUST_FAN, fan_failed_[1]);
  set(A_RECIRC_FAN, fan_failed_[2]);
  set(A_FOG_RUN_TIMER, fog_trip_s_ > 0);
  set(A_TANK_LOW, tank_low);
  set(A_LEAK, leak);
  set(A_DOOR_OPEN_LONG, door_s_ > DOOR_RULE_S);
  set(A_PRECON_DOOR_LONG, precon_door_s_ > DOOR_RULE_S);
  o.alarms = a;

  // ---- alarm relay (§1, §7): closed when healthy; open on any alarm; 1-s open pulse each minute ----
  const bool heartbeat_gap = fmod(clock_s_, 60.0) < 1.0;
  o.alarm_relay = a == 0 && !heartbeat_gap;

  clock_s_ = fmod(clock_s_ + dt, 3600.0);
  uptime_s_ += dt;
  purge_s_ = maxd(0, purge_s_ - dt);
  return o;
}

}  // namespace farm
