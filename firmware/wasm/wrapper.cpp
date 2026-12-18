// WebAssembly entry points for the fruiting-room rules (FarmLogic), so the browser runs the exact
// program that goes on the Opta. One Controller per WebAssembly instance. Loader: tools/live/farm_program.js
#include "../lib/FarmLogic/src/FarmLogic.h"

using namespace farm;
inline void* operator new(decltype(sizeof(0)), void* p) noexcept { return p; }

alignas(Controller) static unsigned char storage[sizeof(Controller)];
static Controller* ctrl = nullptr;
static double out[20];

#define EXPORT(name) extern "C" __attribute__((export_name(#name)))

EXPORT(init) void init() { ctrl = new (storage) Controller(); }
EXPORT(boot) void boot() { ctrl->boot(); }
EXPORT(start_warm) void start_warm() { ctrl->start_warm(); }
EXPORT(reset_timers) void reset_timers() { ctrl->reset_alarm_timers(); }
EXPORT(settings) void settings(int variety, int season, double target, double setp) {
  Settings s;
  s.variety = variety ? LIONS_MANE : OYSTER;
  s.season = season ? DRY : WET;
  s.target_c = target;
  s.precon_setpoint_c = setp;
  ctrl->set_settings(s);
}
EXPORT(target) double target() { return ctrl->settings().target_c; }
EXPORT(precon_setpoint) double precon_setpoint() { return ctrl->settings().precon_setpoint_c; }
EXPORT(purge) void purge(double minutes) { ctrl->request_purge(minutes); }
EXPORT(purge_left) double purge_left() { return ctrl->purge_minutes_left(); }
EXPORT(uptime) double uptime() { return ctrl->uptime_s(); }
EXPORT(alarm_count) int alarm_count() { return A_COUNT; }
EXPORT(alarm_name) const char* alarm_name_ptr(int i) { return alarm_name((Alarm)i); }

// flags: 1 filter dirty, 2 door open, 4 pre-con door open, 8 tank ok, 16 supply ok, 32 recirc ok,
// 64 exhaust ok, 128 leak input closed. Returns a pointer to 20 doubles (see the loader for the order).
EXPORT(tick) double* tick(double co2, double room, double rh, double precon, int flags, double hour, double dt) {
  Inputs in;
  in.co2_ppm = co2; in.room_c = room; in.rh_pct = rh; in.precon_c = precon;
  in.filter_dirty = flags & 1; in.door_open = flags & 2; in.precon_door_open = flags & 4; in.tank_ok = flags & 8;
  in.supply_ok = flags & 16; in.recirc_ok = flags & 32; in.exhaust_ok = flags & 64; in.leak_input = flags & 128;
  in.hour_of_day = hour;
  Outputs o = ctrl->tick(in, dt);
  out[0] = o.exhaust_pct; out[1] = o.supply_pct; out[2] = o.recirc_pct;
  out[3] = o.fog; out[4] = o.lights; out[5] = o.alarm_relay; out[6] = (double)o.alarms;
  out[7] = o.co2_demand; out[8] = o.temp_demand; out[9] = o.rh_demand;
  out[10] = o.door_rule; out[11] = o.fan_proving; out[12] = o.emergency; out[13] = o.power_up_limit;
  out[14] = o.temp_guard; out[15] = o.purge; out[16] = o.co2_fault; out[17] = o.co2_over;
  out[18] = o.room_fault; out[19] = o.precon_fault;
  return out;
}
