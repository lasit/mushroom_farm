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
  o.room_fault = !(in.room_c >= 2 && in.room_c <= 48);
  o.precon_fault = !(in.precon_c >= 2 && in.precon_c <= 48);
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
               : clampd(FAN_MIN + 88 * (in.co2_ppm - CO2_LOW) / (CO2_FULL - CO2_LOW), FAN_MIN, 100);

  // ---- temperature demand (§3.1, §4): PI, only above target. P: 88 % per 1.5 °C. I: 1.5/h per °C
  // (about 2.2 % per minute per °C). Wound down while a supply/exhaust fan has failed, the split
  // is short (pre-con > setpoint + 1 °C) or the room probe has a fault ----
  const bool split_short = !o.precon_fault && in.precon_c > setp + 1;
  const bool fan_failed = fan_failed_[0] || fan_failed_[1];             // supply or exhaust, from the last step
  o.temp_guard = split_short || fan_failed || o.room_fault;
  if (o.temp_guard) {
    integral_ = maxd(0, integral_ - h * 1.5);
    o.temp_demand = FAN_MIN + 88 * integral_;
  } else {
    const double raw = 88 * (err / 1.5) + 88 * integral_;
    const bool windup = (raw >= 88 && err > 0) || (raw <= 0 && err < 0);
    if (!windup) integral_ = clampd(integral_ + err * h * 1.5, 0, 1);
    o.temp_demand = FAN_MIN + clampd(88 * (err / 1.5) + 88 * integral_, 0, 88);
  }

  // ---- RH demand (§3.1): 96 -> 99 % = 12 -> 40 %, none with a faulty sensor ----
  o.rh_demand = o.rh_fault ? 0 : clampd(FAN_MIN + 28 * (in.rh_pct - 96) / 3, FAN_MIN, 40);

  double ex = maxd(o.co2_demand, maxd(o.temp_demand, o.rh_demand));

  // ---- emergency (§3.1): > 6 °C over target, pre-con at least 2 °C cooler, both probes healthy,
  // no supply/exhaust fan failed ----
  o.emergency = err > 6 && !o.room_fault && !o.precon_fault && !fan_failed && in.precon_c < in.room_c - 2;
  if (o.emergency) ex = 100;

  // ---- power-up (§3.1, §7): at most 40 % for 5 min, unless CO2 is high ----
  o.power_up_limit = uptime_s_ < POWER_UP_S && !co2_high;
  if (o.power_up_limit) ex = mind(ex, FAN_POWER_UP);

  // ---- purge (§8): fans 100 % for the requested time, also with the door open ----
  o.purge = purge_s_ > 0;
  if (o.purge) { ex = 100; o.power_up_limit = false; }      // a purge the operator asked for wins (§4)

  // ---- door (§3.1, §4): 5 % while open, for 20 min at most, only while CO2 < 1500 ----
  o.door_rule = in.door_open && door_s_ <= DOOR_RULE_S && !co2_high && !o.purge;
  if (o.door_rule) ex = FAN_DOOR;

  // ---- fan proving (§3.1): bump the fans if the supply or exhaust switch hasn't been checked for an
  // hour, or every 10 min while a fan failure is latched. Not during the door rule ----
  // (a fan that has failed stays unproven, so the 10-min gap between attempts also stops a non-stop bump)
  const bool prove_due = (since_proven_s_[0] > PROVE_EVERY_S || since_proven_s_[1] > PROVE_EVERY_S ||
                          fan_failed_[0] || fan_failed_[1]) && since_attempt_s_ > PROVE_RETRY_S;
  if (prove_s_ <= 0 && !o.door_rule && prove_due) { prove_s_ = PROVE_RUN_S; since_attempt_s_ = 0; }
  o.fan_proving = prove_s_ > 0 && !o.door_rule;
  if (o.fan_proving) ex = maxd(ex, PROVE_EXHAUST_PCT);

  o.exhaust_pct = ex;
  // supply = exhaust × ratio, 0.83 at 12 % falling to 0.65 at 100 % (§3.1)
  o.supply_pct = o.door_rule ? FAN_DOOR : ex * (0.83 - clampd((ex - FAN_MIN) / 88, 0, 1) * 0.18);
  o.recirc_pct = RECIRC;                                                 // §3.4

  // ---- lights 06:00-18:00 (§3.3). No clock yet: on ----
  if (in.hour_of_day < 0) o.lights = true;
  else { const double hr = fmod(in.hour_of_day, 24.0); o.lights = hr >= 6 && hr < 18; }

  // ---- fog (§3.2): on < 87 %, off > 93 %. Off with the door rule and 2 min after, tank low, leak,
  // and after 30 min non-stop: then off for an hour (lock-out), so a sensor stuck at a believable low
  // reading can't keep the fog running. RH fault: 10-min cycle, 1 on (wet) / 2 on (dry) ----
  const bool door_fog = in.door_open && door_s_ <= DOOR_RULE_S;
  if (door_fog) fog_lock_s_ = FOG_LOCK_S; else fog_lock_s_ = maxd(0, fog_lock_s_ - dt);
  fog_cycle_s_ = fmod(fog_cycle_s_ + dt, 600.0);
  fog_on_s_ = fog_ ? fog_on_s_ + dt : 0;
  if (fog_on_s_ > FOG_MAX_RUN_S) fog_trip_s_ = FOG_TRIP_LOCKOUT_S;       // ran 30 min non-stop
  fog_trip_s_ = maxd(0, fog_trip_s_ - dt);
  const bool fog_ok = !door_fog && fog_lock_s_ <= 0 && !tank_low && !leak && fog_trip_s_ <= 0;
  if (!fog_ok || fog_on_s_ > FOG_MAX_RUN_S) fog_ = false;
  else if (o.rh_fault) fog_ = fog_cycle_s_ < (st.season == DRY ? 120 : 60);
  else if (in.rh_pct < FOG_ON_BELOW) fog_ = true;
  else if (in.rh_pct > FOG_OFF_ABOVE) fog_ = false;
  o.fog = fog_;

  // ---- alarm delay timers (§7). They start from zero at every boot ----
  door_s_ = in.door_open ? door_s_ + dt : 0;
  precon_door_s_ = in.precon_door_open ? precon_door_s_ + dt : 0;
  hold(T_CO2_HI, in.co2_ppm > CO2_HIGH, dt);
  hold(T_ROOM_HOT, !o.room_fault && in.room_c > target + 4, dt);
  hold(T_ROOM_WARM, !o.room_fault && in.room_c > target + 2, dt);
  hold(T_ROOM_COLD, !o.room_fault && in.room_c < target - 6, dt);
  hold(T_RH_LO, !o.rh_fault && in.rh_pct < 75, dt);
  hold(T_RH_HI, in.rh_pct > 98, dt);
  hold(T_PRE_HI, !o.precon_fault && in.precon_c > setp + 4, dt);
  hold(T_PRE_LO, !o.precon_fault && in.precon_c < setp - 3, dt);
  hold(T_PRE_OFF, !o.precon_fault && fabs(in.precon_c - setp) > 1.5, dt);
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
  set(A_CO2_HIGH, min_(T_CO2_HI) > 10);
  const bool hot = min_(T_ROOM_HOT) > 30;
  set(A_ROOM_HOT, hot);
  set(A_ROOM_WARM, !hot && min_(T_ROOM_WARM) > 120);                    // one alarm per problem
  set(A_ROOM_COLD, min_(T_ROOM_COLD) > 60);
  set(A_RH_LOW, min_(T_RH_LO) > 15);
  set(A_RH_HIGH, min_(T_RH_HI) > 30);
  const bool pre_hot = min_(T_PRE_HI) > 30, pre_cold = min_(T_PRE_LO) > 10;
  set(A_PRECON_WARM, pre_hot);
  set(A_PRECON_COLD, pre_cold);
  set(A_PRECON_OFF_SETPOINT, !pre_cold && !pre_hot && min_(T_PRE_OFF) > 120);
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
