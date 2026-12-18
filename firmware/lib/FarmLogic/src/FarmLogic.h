// Fruiting-room control rules: docs/control_sequences.md, as plain C++.
//
// No hardware calls: the same code runs on the Arduino Opta (firmware/fruiting_room) and on a PC
// (firmware/tests and the closed-loop simulation in firmware/sim). Call tick() at a fixed interval
// with every input; it returns every output and the active alarms.
//
// Signal tags (UI01..UO09) are the ones used in every document, drawing and simulation.
#pragma once
#include <stdint.h>

namespace farm {

enum Variety : uint8_t { OYSTER = 0, LIONS_MANE = 1 };
enum Season : uint8_t { WET = 0, DRY = 1 };

// Inputs, already in engineering units. A dead 4-20 mA loop gives a value well below the range
// (see scale_4_20ma), which the fault rules catch.
struct Inputs {
  double co2_ppm = 700;        // UI01
  double room_c = 20;          // UI02
  double rh_pct = 90;          // UI03
  double precon_c = 14;        // UI04
  bool filter_dirty = false;   // UI05 closed = dirty
  bool door_open = false;      // UI06 open = door open (or a broken wire)
  bool precon_door_open = false; // UI07
  bool tank_ok = true;         // UI08 closed = water OK
  bool supply_ok = true;       // UI09 closed = fan running
  bool recirc_ok = true;       // UI10
  bool exhaust_ok = true;      // UI11
  bool leak_input = true;      // UI12 closed = dry. Fed through the tank float, so it only means something while tank_ok
  double hour_of_day = -1;     // 0-24 from the real-time clock; < 0 = clock not set (lights stay on)
};

struct Settings {
  Variety variety = OYSTER;
  Season season = WET;
  double target_c = 20;          // fruiting room target
  double precon_setpoint_c = 14; // must match the CoolBot
  // Defaults for a variety and season (control_sequences.md §2)
  static Settings defaults(Variety v, Season s);
};

// Safe limits for anything written from outside (Home Assistant, a panel). Out-of-range values are clamped.
struct Limits {
  static constexpr double TARGET_MIN = 14, TARGET_MAX = 24;
  static constexpr double PRECON_MIN = 10, PRECON_MAX = 22;
};
Settings clamp_settings(const Settings& s);

// Alarm ids: control_sequences.md §7. Bit n of Outputs::alarms is alarm n.
enum Alarm : uint8_t {
  A_CO2_HIGH = 0, A_CO2_OVER_RANGE, A_CO2_SENSOR,
  A_ROOM_HOT, A_ROOM_WARM, A_ROOM_COLD, A_ROOM_SENSOR,
  A_RH_LOW, A_RH_HIGH, A_RH_SENSOR, A_FOG_RUN_TIMER,
  A_PRECON_WARM, A_PRECON_COLD, A_PRECON_OFF_SETPOINT, A_PRECON_SENSOR,
  A_SUPPLY_FAN, A_RECIRC_FAN, A_EXHAUST_FAN,
  A_FILTER_DIRTY, A_TANK_LOW, A_LEAK, A_DOOR_OPEN_LONG, A_PRECON_DOOR_LONG,
  A_COUNT
};
const char* alarm_name(Alarm a);   // short English name, e.g. "CO2 high"

// Why the fresh-air fans have their speed: the rule in charge this step (control_sequences.md §3.1, §4).
// For the logic view (tools/live/logic_view.js) and Home Assistant. Names: fan_reason_name().
enum FanReason : uint8_t {
  FR_CO2 = 0, FR_CO2_FAULT, FR_CO2_OVER, FR_TEMP, FR_RH, FR_EMERGENCY, FR_POWER_UP, FR_PURGE, FR_DOOR, FR_PROVING,
  FR_COUNT
};
// Why the fog is on or off (§3.2). Names: fog_reason_name().
enum FogReason : uint8_t {
  GR_ON_LOW_RH = 0, GR_HOLD_ON, GR_HOLD_OFF, GR_OFF_HIGH_RH, GR_DOOR, GR_DOOR_LOCK, GR_TANK, GR_LEAK, GR_LOCKOUT,
  GR_FAULT_ON, GR_FAULT_OFF, GR_COUNT
};
const char* fan_reason_name(FanReason r);
const char* fog_reason_name(FogReason r);

struct Outputs {
  double exhaust_pct = 0;    // UO01, 0-10 V = 0-100 %
  double supply_pct = 0;     // UO02
  double recirc_pct = 0;     // UO09
  bool fog = false;          // UO05 (the hard-wired floats and 30-min timer sit after this relay)
  bool lights = false;       // UO07
  bool alarm_relay = false;  // UO08: true = closed = healthy. Opens on any alarm, and for 1 s each minute (heartbeat)
  uint32_t alarms = 0;       // bit set, see Alarm
  // Diagnostics (for Home Assistant and the tests)
  double co2_demand = 0, temp_demand = 0, rh_demand = 0;
  bool door_rule = false;    // fans held at 5 % for the door
  bool fan_proving = false;  // fans bumped to prove the supply/exhaust pressure switches (§3.1)
  bool emergency = false, power_up_limit = false, temp_guard = false, purge = false;
  bool co2_fault = false, co2_over = false, room_fault = false, precon_fault = false, rh_fault = false;
  FanReason fan_reason = FR_CO2;   // the rule that set the exhaust speed (the supply follows it)
  FogReason fog_reason = GR_HOLD_OFF;
};

// The program's timers and memory, read-only, for the logic view and Home Assistant
struct Status {
  double uptime_s = 0;
  double power_up_left_s = 0;      // power-up limit still running
  double door_open_s = 0, door_rule_left_s = 0;
  double fog_lock_left_s = 0;      // fog held off after the door
  double fog_on_s = 0;             // fog on without a break
  double fog_lockout_left_s = 0;   // fog locked out after a 30-min run
  double fog_cycle_s = 0;          // position in the RH-fault 10-min fog cycle
  double purge_left_s = 0;
  double temp_integral_pct = 0;    // the temperature loop's memory, as % of fan speed
  double since_proven_s[3] = {0, 0, 0};   // supply, exhaust, recirculation
  bool fan_failed[3] = {false, false, false};
  double next_prove_s = 0;         // seconds until the next fan-proving bump may start
  double proving_left_s = 0;
  double precon_door_open_s = 0;
};

// Every number the rules use, by name, so other programs (the logic view, the docs) can show the
// program's own values instead of copies. See Controller below for what each means.
struct Param { const char* key; double value; const char* unit; };
const Param* params(int* count);
bool param(const char* key, double* value);
// For each alarm: its delay (0 = at once) and the program's timer for it
double alarm_delay_s(Alarm a);

class Controller {
 public:
  Controller() { boot(); }
  void boot();                 // power-up: every timer from zero, the 5-min power-up limit starts
  void reset_alarm_timers();   // delay timers back to zero (as at boot), without the power-up limit
  void set_settings(const Settings& s) { settings_ = clamp_settings(s); }
  const Settings& settings() const { return settings_; }
  // Run the fans at 100 % for this many minutes (the Home Assistant "purge" button, §8). 0 cancels.
  void request_purge(double minutes) { purge_s_ = minutes > 0 ? (minutes > 30 ? 30 : minutes) * 60 : 0; }
  double purge_minutes_left() const { return purge_s_ / 60; }
  // One control step. dt_s: seconds since the last call (1 s on the Opta, 15 s in the simulation).
  Outputs tick(const Inputs& in, double dt_s);
  double uptime_s() const { return uptime_s_; }
  Status status() const;
  // seconds the alarm's condition has lasted so far (0 for alarms that fire at once)
  double alarm_elapsed_s(Alarm a) const;
  // Simulation only: start as if it had been running for a while (no power-up limit), like the room
  // model's reference controller at the start of a run.
  void start_warm() { uptime_s_ = POWER_UP_S; }

  // Constants from control_sequences.md
  static constexpr double CO2_LOW = 600, CO2_FULL = 1100, CO2_FAULT = 300, CO2_RANGE_TOP = 2000, CO2_HIGH = 1500;
  // 'over range' from 98 % of the scale: a transmitter that saturates just under 20 mA still counts
  static constexpr double CO2_OVER = 0.98 * CO2_RANGE_TOP, RH_FAULT_LOW = 20, RH_FAULT_HIGH = 103;
  static constexpr double FOG_TRIP_LOCKOUT_S = 3600;   // after the 30-min run limit: fog off for an hour
  static constexpr double FAN_MIN = 12, FAN_DOOR = 5, FAN_CO2_FAULT = 40, FAN_POWER_UP = 40, RECIRC = 50;
  static constexpr double FOG_ON_BELOW = 87, FOG_OFF_ABOVE = 93;
  static constexpr double POWER_UP_S = 300, DOOR_RULE_S = 1200, FOG_LOCK_S = 120, FOG_MAX_RUN_S = 1800;
  // Fan proving (§3.1): a fan's pressure switch is only trusted while the fan runs at 30 % or more.
  // If the supply or exhaust fan hasn't been proven for an hour, the fans are bumped (exhaust 40 %,
  // supply then ~31 %) for 90 s. A failed fan is re-checked every 10 min until it is proven again.
  static constexpr double PROVE_TRUST_PCT = 30, PROVE_EXHAUST_PCT = 45, PROVE_EVERY_S = 3600,
                          PROVE_RETRY_S = 600, PROVE_RUN_S = 90, FAN_ALARM_S = 60;
  // Temperature loop (§3.1): P 88 % per 1.5 °C over target; I adds 1.5/h per °C (about 2.2 %/min per °C)
  static constexpr double TEMP_P_SPAN_C = 1.5, TEMP_I_PER_H = 1.5, SPLIT_SHORT_C = 1, EMERGENCY_C = 6, EMERGENCY_PRECON_C = 2;
  // RH demand: 96 -> 99 % = 12 -> 40 %
  static constexpr double RH_DEMAND_FROM = 96, RH_DEMAND_TO = 99, RH_DEMAND_MAX = 40;
  // Supply = exhaust × ratio, 0.83 at 12 % falling by 0.18 to 0.65 at 100 %
  static constexpr double SUPPLY_RATIO_LOW = 0.83, SUPPLY_RATIO_DROP = 0.18;
  static constexpr double LIGHTS_ON_H = 6, LIGHTS_OFF_H = 18, FOG_FAULT_CYCLE_S = 600, FOG_FAULT_ON_WET_S = 60, FOG_FAULT_ON_DRY_S = 120;
  static constexpr double SENSOR_T_MIN = 2, SENSOR_T_MAX = 48;
  // Alarm limits and delays (§7)
  static constexpr double AL_ROOM_HOT_C = 4, AL_ROOM_HOT_MIN = 30, AL_ROOM_WARM_C = 2, AL_ROOM_WARM_MIN = 120,
                          AL_ROOM_COLD_C = 6, AL_ROOM_COLD_MIN = 60, AL_CO2_HIGH_MIN = 10,
                          AL_RH_LOW = 75, AL_RH_LOW_MIN = 15, AL_RH_HIGH = 98, AL_RH_HIGH_MIN = 30,
                          AL_PRE_WARM_C = 4, AL_PRE_WARM_MIN = 30, AL_PRE_COLD_C = 3, AL_PRE_COLD_MIN = 10,
                          AL_PRE_OFF_C = 1.5, AL_PRE_OFF_MIN = 120;

 private:
  enum Timer : uint8_t { T_CO2_HI, T_ROOM_HOT, T_ROOM_WARM, T_ROOM_COLD, T_RH_LO, T_RH_HI,
                         T_PRE_HI, T_PRE_LO, T_PRE_OFF, T_SUPPLY, T_EXHAUST, T_RECIRC, T_COUNT };
  void hold(Timer t, bool cond, double dt) { timer_s_[t] = cond ? timer_s_[t] + dt : 0; }
  double min_(Timer t) const { return timer_s_[t] / 60.0; }

  Settings settings_;
  double uptime_s_ = 0;
  double integral_ = 0;        // temperature PI integral, 0-1 (share of the 88 % span)
  double door_s_ = 0, precon_door_s_ = 0;
  double fog_lock_s_ = 0;      // fog held off after the door rule ends
  double fog_cycle_s_ = 0;     // RH-fault fog timer, 10-min cycle
  double fog_on_s_ = 0;        // how long the fog has been commanded on without a break
  double fog_trip_s_ = 0;      // the hard-wired 30-min timer has tripped: alarm shown for an hour
  double purge_s_ = 0;
  bool fog_ = false;
  double clock_s_ = 0;         // for the heartbeat
  // fan proving, per fan: 0 supply, 1 exhaust, 2 recirculation
  double since_proven_s_[3] = {0, 0, 0};
  bool fan_failed_[3] = {false, false, false};   // latched until the fan is proven again
  double last_cmd_[3] = {0, 0, 0};               // the speed the fan had when its switch was read
  double prove_s_ = 0, since_attempt_s_ = 0;
  double timer_s_[T_COUNT];
};

// 4-20 mA to engineering units. 4 mA = lo, 20 mA = hi. Not clamped: a broken loop (0 mA) reads
// lo - (hi - lo) / 4, which is below every fault limit.
double scale_4_20ma(double ma, double lo, double hi);

}  // namespace farm
