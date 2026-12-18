// Runs the fruiting-room program (FarmLogic) for the room model in tools/model/climate_sim.js.
// One line in, one line out, through two named pipes (or stdin/stdout with no arguments):
//   S <variety 0|1> <season 0|1> <target_c> <precon_setpoint_c>   settings          -> "ok"
//   B                                                            boot (power back) -> "ok"
//   Z                                                            alarm timers to 0 -> "ok"
//   W                                                            start warm (no power-up limit) -> "ok"
//   T <co2> <room> <rh> <precon> <flags> <hour> <dt_s>            one control step
//       flags bits: 1 filter dirty, 2 door open, 4 pre-con door open, 8 tank ok, 16 supply ok,
//                   32 recirc ok, 64 exhaust ok, 128 leak input closed
//     -> "<exhaust> <supply> <recirc> <fog> <lights> <door_rule> <alarms> <co2_d> <temp_d> <rh_d>"
#include <cstdio>
#include <cstring>
#include "../lib/FarmLogic/src/FarmLogic.h"

using namespace farm;

int main(int argc, char** argv) {
  FILE* in = stdin;
  FILE* out = stdout;
  if (argc == 3) {                     // open in the same order as closed_loop.js: request, then reply
    in = std::fopen(argv[1], "r");
    out = std::fopen(argv[2], "w");
    if (!in || !out) { std::perror("bridge: open pipes"); return 2; }
  }
  Controller c;
  char line[512];
  while (std::fgets(line, sizeof line, in)) {
    if (line[0] == 'T') {
      Inputs i;
      unsigned flags = 0;
      double dt = 1;
      if (std::sscanf(line + 1, "%lf %lf %lf %lf %u %lf %lf", &i.co2_ppm, &i.room_c, &i.rh_pct, &i.precon_c,
                      &flags, &i.hour_of_day, &dt) != 7) { std::fprintf(out, "error\n"); std::fflush(out); continue; }
      i.filter_dirty = flags & 1;
      i.door_open = flags & 2;
      i.precon_door_open = flags & 4;
      i.tank_ok = flags & 8;
      i.supply_ok = flags & 16;
      i.recirc_ok = flags & 32;
      i.exhaust_ok = flags & 64;
      i.leak_input = flags & 128;
      Outputs o = c.tick(i, dt);
      std::fprintf(out, "%.17g %.17g %.17g %d %d %d %lu %.17g %.17g %.17g\n", o.exhaust_pct, o.supply_pct,
                   o.recirc_pct, o.fog ? 1 : 0, o.lights ? 1 : 0, o.door_rule ? 1 : 0, (unsigned long)o.alarms,
                   o.co2_demand, o.temp_demand, o.rh_demand);
    } else if (line[0] == 'S') {
      int v = 0, s = 0;
      Settings st;
      if (std::sscanf(line + 1, "%d %d %lf %lf", &v, &s, &st.target_c, &st.precon_setpoint_c) == 4) {
        st.variety = v ? LIONS_MANE : OYSTER;
        st.season = s ? DRY : WET;
        c.set_settings(st);
        std::fprintf(out, "ok\n");
      } else std::fprintf(out, "error\n");
    } else if (line[0] == 'B') { c.boot(); std::fprintf(out, "ok\n"); }
    else if (line[0] == 'Z') { c.reset_alarm_timers(); std::fprintf(out, "ok\n"); }
    else if (line[0] == 'W') { c.start_warm(); std::fprintf(out, "ok\n"); }
    else if (line[0] == 'Q') break;
    else std::fprintf(out, "error\n");
    std::fflush(out);
  }
  return 0;
}
