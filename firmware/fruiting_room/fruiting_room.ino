// Fruiting-room controller: Arduino Opta RS485 + 2 × A0602 (+ D1608E, spare).
//
// This file is only the hardware layer: it reads the terminals, runs the tested rules once a second
// (FarmLogic, firmware/lib/FarmLogic) and writes the outputs. Every control decision is in FarmLogic,
// which the PC tests and the closed-loop simulation check on every change. Docs: docs/opta_program.md
//
// Safety does not depend on this program: the fog floats and 30-min timer, the fail-safe alarm relay
// and the hand/off/auto switches are hard-wired (docs/control_sequences.md §1).
#include <Arduino.h>
#include <Ethernet.h>
#include <EthernetUdp.h>
#include <ArduinoRS485.h>     // required by ArduinoModbus
#include <ArduinoModbus.h>
#include <OptaBlue.h>
#include <mbed.h>
#include <kvstore_global_api.h>
#include <FarmLogic.h>
#include "config.h"

using namespace Opta;

static farm::Controller ctrl;
static farm::Outputs last_out;
static farm::Inputs last_in;
static bool a1_present = false, a2_present = false;   // found at start-up
static bool a1_ok = false, a2_ok = false, clock_set = false;   // present and answering
static volatile uint32_t comm_fail_ms[2] = {0, 0};
static volatile bool comm_failed[2] = {false, false};
static IPAddress ntp_ip;
static bool ntp_ip_ok = false;
static uint32_t last_control_ms = 0, last_ntp_ms = 0, heartbeat = 0;
static bool net_up = false;

static EthernetServer eth_server(502);
// Up to MODBUS_CLIENTS connections at once (Home Assistant, the home-lab logger, a laptop). One Modbus
// server holds the registers; it is pointed at each connection in turn (accept() only switches which
// connection it reads from and answers).
static EthernetClient mb_clients[MODBUS_CLIENTS];
static uint32_t mb_last_ms[MODBUS_CLIENTS];
static ModbusTCPServer modbus;
static EthernetUDP ntp_udp;

// ---------------------------------------------------------------- settings kept through power cuts
struct Stored { uint32_t magic; uint8_t variety, season; float target_c, precon_c; };
static const char* KV_KEY = "/kv/farm_settings";
static const uint32_t MAGIC = 0xFA4D0001;

static bool settings_saved = true;                     // false if the last save to flash failed (shown in Home Assistant)
static void save_settings(const farm::Settings& s) {
  Stored st{MAGIC, (uint8_t)s.variety, (uint8_t)s.season, (float)s.target_c, (float)s.precon_setpoint_c};
  settings_saved = kv_set(KV_KEY, &st, sizeof st, 0) == MBED_SUCCESS;
}

static farm::Settings load_settings() {
  Stored st;
  size_t got = 0;
  if (kv_get(KV_KEY, &st, sizeof st, &got) == MBED_SUCCESS && got == sizeof st && st.magic == MAGIC) {
    farm::Settings s;
    s.variety = st.variety ? farm::LIONS_MANE : farm::OYSTER;
    s.season = st.season ? farm::DRY : farm::WET;
    s.target_c = st.target_c;
    s.precon_setpoint_c = st.precon_c;
    return farm::clamp_settings(s);
  }
  return farm::Settings::defaults(farm::OYSTER, farm::WET);
}

// ---------------------------------------------------------------- expansions
static bool is_analog(uint8_t i) { return OptaController.getExpansionType(i) == EXPANSION_OPTA_ANALOG; }

// The DAC's full scale (8191) is 11 V, not 10 V (AnalogExpansion::setDefaultPinVoltage), so convert % -> V -> counts
static uint16_t dac_counts(float pct) { return (uint16_t)(8191.0f * (pct / 10.0f) / 11.0f); }

static void setup_analog(uint8_t dev, const uint8_t* inputs, uint8_t n_in, const uint8_t* outputs,
                         const float* fallback_pct, uint8_t n_out) {
  for (uint8_t k = 0; k < n_in; k++)    // 4-20 mA from loops powered by the fused 24 V terminals
    AnalogExpansion::beginChannelAsCurrentAdc(OptaController, dev, inputs[k]);
  for (uint8_t k = 0; k < n_out; k++) {
    AnalogExpansion::beginChannelAsVoltageDac(OptaController, dev, outputs[k]);
    // fallback if the Opta stops talking to the module
    AnalogExpansion::setDefaultDac(OptaController, dev, outputs[k], dac_counts(fallback_pct[k]));
  }
  AnalogExpansion::setTimeoutForDefaultValues(OptaController, dev, A0602_FALLBACK_MS);
}

// Called by the library when a module doesn't answer. Its last readings would otherwise stay frozen.
static void on_comm_fail(int device, int) {
  if (device == EXP_A0602_1 || device == EXP_A0602_2) { comm_failed[device] = true; comm_fail_ms[device] = millis(); }
}

// A module counts as OK if it was found at start-up and hasn't failed to answer in the last 10 s
static void check_expansions() {
  const bool present[2] = {a1_present, a2_present};
  bool ok[2];
  for (uint8_t d = 0; d < 2; d++) {
    if (comm_failed[d] && millis() - comm_fail_ms[d] >= EXPANSION_RECOVER_MS) comm_failed[d] = false;
    ok[d] = present[d] && !comm_failed[d];
  }
  a1_ok = ok[0];
  a2_ok = ok[1];
}

static void setup_expansions() {
  OptaController.begin();
  OptaController.setFailedCommCb(on_comm_fail);
  a1_present = is_analog(EXP_A0602_1);
  a2_present = is_analog(EXP_A0602_2);
  const uint8_t in1[] = {CH_UI01_CO2, CH_UI02_ROOM, CH_UI03_RH, CH_UI04_PRECON};
  const uint8_t out1[] = {CH_UO01_EXHAUST, CH_UO02_SUPPLY};
  const float fb1[] = {FAN_FALLBACK_PCT, SUPPLY_FALLBACK_PCT};
  const uint8_t out2[] = {CH_UO09_RECIRC};
  const float fb2[] = {FAN_FALLBACK_PCT};
  if (a1_present) setup_analog(EXP_A0602_1, in1, 4, out1, fb1, 2);
  if (a2_present) setup_analog(EXP_A0602_2, nullptr, 0, out2, fb2, 1);
  check_expansions();
}

// A missing module or a broken loop reads 0 mA, which the rules treat as a sensor fault.
static float read_ma(uint8_t dev, uint8_t ch, bool ok) {
  if (!ok) return 0;
  AnalogExpansion a = OptaController.getExpansion(dev);
  return a ? a.pinCurrent(ch) : 0;
}

static void write_pct(uint8_t dev, uint8_t ch, bool ok, double pct) {
  if (!ok) return;
  AnalogExpansion a = OptaController.getExpansion(dev);
  if (a) a.pinVoltage(ch, (float)(constrain(pct, 0.0, 100.0) / 10.0));   // 0-100 % = 0-10 V
}

// ---------------------------------------------------------------- clock
static double hour_of_day() {
  if (!clock_set) return -1;                         // lights stay on until the clock is set
  time_t now = time(nullptr) + TZ_OFFSET_S;
  return (double)(now % 86400) / 3600.0;
}

// The RTC keeps time ~10 days without power: if it already holds a believable date at start-up, use it
// until the internet time arrives, so the lights keep their hours after a reboot with the internet down.
static const time_t CLOCK_VALID_AFTER = 1767225600;   // 2026-01-01
static void clock_from_rtc() { if (time(nullptr) > CLOCK_VALID_AFTER) clock_set = true; }

// The name lookup can block for several seconds, so it runs once, in setup(), before the watchdog starts.
static void resolve_ntp() {
  if (!net_up) return;
  ntp_ip_ok = Ethernet.hostByName(NTP_SERVER, ntp_ip) == 1;
}

// Minimal SNTP: ask once every 6 h, set the Opta's battery-free RTC. Waits 1.5 s at most (watchdog: 10 s).
static void sync_clock() {
  if (!net_up || !ntp_ip_ok) return;
  uint8_t pkt[48] = {0};
  pkt[0] = 0x1B;                                     // client, version 3
  ntp_udp.begin(2390);
  if (!ntp_udp.beginPacket(ntp_ip, 123)) { ntp_udp.stop(); return; }
  ntp_udp.write(pkt, sizeof pkt);
  ntp_udp.endPacket();
  uint32_t t0 = millis();
  while (millis() - t0 < 1500) {
    if (ntp_udp.parsePacket() >= 48) {
      ntp_udp.read(pkt, sizeof pkt);
      const uint8_t leap = pkt[0] >> 6, mode = pkt[0] & 7, stratum = pkt[1];
      uint32_t secs1900 = ((uint32_t)pkt[40] << 24) | ((uint32_t)pkt[41] << 16) | ((uint32_t)pkt[42] << 8) | pkt[43];
      const time_t unix_s = (time_t)(secs1900 - 2208988800UL);
      // ignore "not synchronised" (leap 3), kiss-of-death (stratum 0) and nonsense dates
      if (leap != 3 && mode == 4 && stratum >= 1 && stratum <= 15 && unix_s > CLOCK_VALID_AFTER) {
        set_time(unix_s);
        clock_set = true;
      }
      break;
    }
    delay(10);
  }
  ntp_udp.stop();
}

// ---------------------------------------------------------------- Modbus (Home Assistant)
static int16_t x10(double v) { return (int16_t)constrain(lround(v * 10), -32768L, 32767L); }

static void publish(const farm::Inputs& in, const farm::Outputs& o) {
  uint16_t ob = (o.fog << 0) | (o.lights << 1) | (o.alarm_relay << 2) | (o.door_rule << 3) | (o.emergency << 4)
              | (o.power_up_limit << 5) | (o.temp_guard << 6) | (o.purge << 7) | (clock_set << 8) | (a1_ok << 9) | (a2_ok << 10)
              | (o.fan_proving << 11) | (!settings_saved << 12);
  uint16_t ib = (in.filter_dirty << 0) | (!in.door_open << 1) | (!in.precon_door_open << 2) | (in.tank_ok << 3)
              | (in.supply_ok << 4) | (in.recirc_ok << 5) | (in.exhaust_ok << 6) | (in.leak_input << 7);
  modbus.inputRegisterWrite(IR_CO2, (uint16_t)(int16_t)constrain(lround(in.co2_ppm), -32768L, 32767L));
  modbus.inputRegisterWrite(IR_ROOM, (uint16_t)x10(in.room_c));
  modbus.inputRegisterWrite(IR_RH, (uint16_t)x10(in.rh_pct));
  modbus.inputRegisterWrite(IR_PRECON, (uint16_t)x10(in.precon_c));
  modbus.inputRegisterWrite(IR_EXHAUST, (uint16_t)x10(o.exhaust_pct));
  modbus.inputRegisterWrite(IR_SUPPLY, (uint16_t)x10(o.supply_pct));
  modbus.inputRegisterWrite(IR_RECIRC, (uint16_t)x10(o.recirc_pct));
  modbus.inputRegisterWrite(IR_OUTPUT_BITS, ob);
  modbus.inputRegisterWrite(IR_ALARMS_LO, (uint16_t)(o.alarms & 0xFFFF));
  modbus.inputRegisterWrite(IR_ALARMS_HI, (uint16_t)(o.alarms >> 16));
  modbus.inputRegisterWrite(IR_INPUT_BITS, ib);
  modbus.inputRegisterWrite(IR_CO2_DEMAND, (uint16_t)x10(o.co2_demand));
  modbus.inputRegisterWrite(IR_TEMP_DEMAND, (uint16_t)x10(o.temp_demand));
  modbus.inputRegisterWrite(IR_RH_DEMAND, (uint16_t)x10(o.rh_demand));
  modbus.inputRegisterWrite(IR_UPTIME_H, (uint16_t)min(65535.0, ctrl.uptime_s() / 3600));   // hours: 7 years
  modbus.inputRegisterWrite(IR_VERSION, PROGRAM_VERSION);
  modbus.inputRegisterWrite(IR_HEARTBEAT, (uint16_t)heartbeat);
  const farm::Status st = ctrl.status();
  auto secs = [](double v) { return (uint16_t)constrain(lround(v), 0L, 65535L); };
  modbus.inputRegisterWrite(IR_FAN_REASON, o.fan_reason);
  modbus.inputRegisterWrite(IR_FOG_REASON, o.fog_reason);
  modbus.inputRegisterWrite(IR_POWER_UP_LEFT_S, secs(st.power_up_left_s));
  modbus.inputRegisterWrite(IR_DOOR_RULE_LEFT_S, secs(st.door_rule_left_s));
  modbus.inputRegisterWrite(IR_FOG_LOCK_LEFT_S, secs(st.fog_lock_left_s));
  modbus.inputRegisterWrite(IR_FOG_LOCKOUT_LEFT_S, secs(st.fog_lockout_left_s));
  modbus.inputRegisterWrite(IR_NEXT_PROVE_S, secs(st.next_prove_s));
  modbus.inputRegisterWrite(IR_TEMP_INTEGRAL, (uint16_t)x10(st.temp_integral_pct));
}

static void write_settings_registers() {
  const farm::Settings& s = ctrl.settings();
  modbus.holdingRegisterWrite(HR_VARIETY, s.variety);
  modbus.holdingRegisterWrite(HR_SEASON, s.season);
  modbus.holdingRegisterWrite(HR_TARGET, (uint16_t)x10(s.target_c));
  modbus.holdingRegisterWrite(HR_PRECON_SETP, (uint16_t)x10(s.precon_setpoint_c));
  modbus.holdingRegisterWrite(HR_PURGE_MIN, (uint16_t)ceil(ctrl.purge_minutes_left()));
}

// Settings written by Home Assistant: checked, clamped, saved, then written back as applied.
// Changing the variety or season loads that pair's target and pre-con setpoint (§2), unless the same
// write also changed the target or setpoint (then those values are kept).
static void apply_written_settings() {
  const farm::Settings cur = ctrl.settings();
  farm::Settings s = cur;
  s.variety = modbus.holdingRegisterRead(HR_VARIETY) ? farm::LIONS_MANE : farm::OYSTER;
  s.season = modbus.holdingRegisterRead(HR_SEASON) ? farm::DRY : farm::WET;
  s.target_c = (int16_t)modbus.holdingRegisterRead(HR_TARGET) / 10.0;
  s.precon_setpoint_c = (int16_t)modbus.holdingRegisterRead(HR_PRECON_SETP) / 10.0;
  if (s.variety != cur.variety || s.season != cur.season) {
    const farm::Settings d = farm::Settings::defaults(s.variety, s.season);
    if ((uint16_t)x10(s.target_c) == (uint16_t)x10(cur.target_c)) s.target_c = d.target_c;
    if ((uint16_t)x10(s.precon_setpoint_c) == (uint16_t)x10(cur.precon_setpoint_c)) s.precon_setpoint_c = d.precon_setpoint_c;
  }
  s = farm::clamp_settings(s);
  if (s.variety != cur.variety || s.season != cur.season || s.target_c != cur.target_c ||
      s.precon_setpoint_c != cur.precon_setpoint_c) {
    ctrl.set_settings(s);
    save_settings(ctrl.settings());
  }
  // purge: write the minutes wanted (1-30; 0 stops it). The register shows the minutes left.
  long purge = modbus.holdingRegisterRead(HR_PURGE_MIN);
  if (purge > 30) purge = 30;
  if (purge != (long)ceil(ctrl.purge_minutes_left())) ctrl.request_purge(purge);
  write_settings_registers();
}

static void setup_network() {
  Ethernet.begin(IPAddress(NET_IP), IPAddress(NET_DNS), IPAddress(NET_GATEWAY), IPAddress(NET_SUBNET));
  eth_server.begin();
  modbus.begin(1);
  modbus.configureInputRegisters(0, IR_COUNT);
  modbus.configureHoldingRegisters(0, HR_COUNT);
  write_settings_registers();
  net_up = true;
}

static void serve_modbus() {
  if (!net_up) return;
  const uint32_t now = millis();
  // free slots whose connection closed, or that sent nothing for a while (a half-open connection,
  // e.g. after a router restart, would otherwise hold its slot for good)
  for (uint8_t i = 0; i < MODBUS_CLIENTS; i++)
    if (mb_clients[i] && (!mb_clients[i].connected() || now - mb_last_ms[i] > MODBUS_IDLE_MS)) mb_clients[i].stop();
  // a new connection takes a free slot; if all are busy, it replaces the one idle the longest
  EthernetClient c = eth_server.accept();
  if (c) {
    uint8_t slot = 0;
    for (uint8_t i = 0; i < MODBUS_CLIENTS; i++) {
      if (!mb_clients[i]) { slot = i; break; }
      if (now - mb_last_ms[i] > now - mb_last_ms[slot]) slot = i;
    }
    if (mb_clients[slot]) mb_clients[slot].stop();
    mb_clients[slot] = c;
    mb_last_ms[slot] = now;
  }
  bool any = false;
  for (uint8_t i = 0; i < MODBUS_CLIENTS; i++) {
    if (!mb_clients[i] || !mb_clients[i].connected()) continue;
    modbus.accept(mb_clients[i]);
    if (modbus.poll()) mb_last_ms[i] = now;          // answered a request
    any = true;
  }
  if (any) apply_written_settings();
}

// ---------------------------------------------------------------- inputs and outputs
static bool closed(uint8_t pin) { return digitalRead(pin) == HIGH; }   // 24 V on the input = contact closed

static farm::Inputs read_inputs() {
  farm::Inputs in;
  in.co2_ppm = farm::scale_4_20ma(read_ma(EXP_A0602_1, CH_UI01_CO2, a1_ok), CO2_LO, CO2_HI);
  in.room_c = farm::scale_4_20ma(read_ma(EXP_A0602_1, CH_UI02_ROOM, a1_ok), TEMP_LO, TEMP_HI);
  in.rh_pct = farm::scale_4_20ma(read_ma(EXP_A0602_1, CH_UI03_RH, a1_ok), RH_LO, RH_HI);
  in.precon_c = farm::scale_4_20ma(read_ma(EXP_A0602_1, CH_UI04_PRECON, a1_ok), TEMP_LO, TEMP_HI);
  in.filter_dirty = closed(PIN_UI05_FILTER);
  in.door_open = !closed(PIN_UI06_DOOR);
  in.precon_door_open = !closed(PIN_UI07_PREDOOR);
  in.tank_ok = closed(PIN_UI08_TANK);
  in.supply_ok = closed(PIN_UI09_SUPPLY);
  in.recirc_ok = closed(PIN_UI10_RECIRC);
  in.exhaust_ok = closed(PIN_UI11_EXHAUST);
  in.leak_input = closed(PIN_UI12_LEAK);
  in.hour_of_day = hour_of_day();
  return in;
}

static void relay(uint8_t pin, uint8_t idx, bool on) {
  digitalWrite(pin, on ? HIGH : LOW);
  digitalWrite(LED_RELAY[idx], on ? HIGH : LOW);
}

static void write_outputs(const farm::Outputs& o) {
  write_pct(EXP_A0602_1, CH_UO01_EXHAUST, a1_ok, o.exhaust_pct);
  write_pct(EXP_A0602_1, CH_UO02_SUPPLY, a1_ok, o.supply_pct);
  write_pct(EXP_A0602_2, CH_UO09_RECIRC, a2_ok, o.recirc_pct);
  relay(PIN_UO05_FOG, 0, o.fog);
  relay(PIN_UO07_LIGHTS, 1, o.lights);
  relay(PIN_UO08_ALARM, 2, o.alarm_relay);
  relay(PIN_RELAY4_SPARE, 3, false);
}

// ---------------------------------------------------------------- setup and loop
void setup() {
  const uint8_t ins[] = {PIN_UI05_FILTER, PIN_UI06_DOOR, PIN_UI07_PREDOOR, PIN_UI08_TANK,
                         PIN_UI09_SUPPLY, PIN_UI10_RECIRC, PIN_UI11_EXHAUST, PIN_UI12_LEAK};
  for (uint8_t p : ins) pinMode(p, INPUT);
  const uint8_t outs[] = {PIN_UO05_FOG, PIN_UO07_LIGHTS, PIN_UO08_ALARM, PIN_RELAY4_SPARE,
                          LED_D0, LED_D1, LED_D2, LED_D3};
  for (uint8_t p : outs) { pinMode(p, OUTPUT); digitalWrite(p, LOW); }
  Serial.begin(115200);

  ctrl.set_settings(load_settings());
  ctrl.boot();
  setup_expansions();
  clock_from_rtc();
  setup_network();
  resolve_ntp();
  sync_clock();
  last_ntp_ms = millis();
  last_control_ms = millis() - CONTROL_PERIOD_MS;     // first control step straight away
  mbed::Watchdog::get_instance().start(WATCHDOG_MS);  // after start-up, which can take a few seconds
}

void loop() {
  OptaController.update();
  check_expansions();
  serve_modbus();

  uint32_t now = millis();
  if (now - last_control_ms >= CONTROL_PERIOD_MS) {
    double dt = (now - last_control_ms) / 1000.0;
    if (dt > 5) dt = CONTROL_PERIOD_MS / 1000.0;      // first step, or after a long stall
    last_control_ms = now;
    last_in = read_inputs();
    last_out = ctrl.tick(last_in, dt);
    write_outputs(last_out);
    heartbeat++;
    if (net_up) publish(last_in, last_out);
    if (net_up) write_settings_registers();
  }
  if (now - last_ntp_ms >= NTP_PERIOD_MS) { last_ntp_ms = now; sync_clock(); }

  mbed::Watchdog::get_instance().kick();
}
