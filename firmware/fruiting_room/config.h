// Fruiting-room Opta: terminals, network and register map.
// Wiring and tags: docs/automation_system.md#io-configuration. Change the network block for the farm's router.
#pragma once
#include <Arduino.h>
#include <stdint.h>

#define PROGRAM_VERSION 1            // shown in Home Assistant (input register 15)

// ---- network: a fixed address on the home network (reserve it in the router) ----
#define NET_IP 192, 168, 1, 50
#define NET_DNS 192, 168, 1, 1
#define NET_GATEWAY 192, 168, 1, 1
#define NET_SUBNET 255, 255, 255, 0
#define NTP_SERVER "pool.ntp.org"     // looked up once at start-up (before the watchdog starts)
#define TZ_OFFSET_S (9 * 3600 + 1800)  // Darwin, UTC+9:30, no daylight saving

// ---- Opta base: inputs I1-I8 (24 V = closed contact) ----
static const uint8_t PIN_UI05_FILTER = A0;    // I1, NO: closed = filter dirty
static const uint8_t PIN_UI06_DOOR = A1;      // I2, NC: closed = door shut
static const uint8_t PIN_UI07_PREDOOR = A2;   // I3, NC
static const uint8_t PIN_UI08_TANK = A3;      // I4, NC: closed = water OK (fog interlock chain)
static const uint8_t PIN_UI09_SUPPLY = A4;    // I5, NC: closed = fan running
static const uint8_t PIN_UI10_RECIRC = A5;    // I6
static const uint8_t PIN_UI11_EXHAUST = A6;   // I7
static const uint8_t PIN_UI12_LEAK = A7;      // I8, NC: closed = dry (fed through the tank float)

// ---- Opta base: relays 1-4 ----
static const uint8_t PIN_UO05_FOG = D0;       // relay 1 -> floats -> 30-min timer -> fog interface relay
static const uint8_t PIN_UO07_LIGHTS = D1;    // relay 2 -> lights interface relay
static const uint8_t PIN_UO08_ALARM = D2;     // relay 3: closed (energised) = healthy
static const uint8_t PIN_RELAY4_SPARE = D3;
static const uint8_t LED_RELAY[4] = {LED_D0, LED_D1, LED_D2, LED_D3};

// ---- expansions, in order on the DIN rail (index 0 is next to the Opta) ----
static const uint8_t EXP_A0602_1 = 0;
static const uint8_t EXP_A0602_2 = 1;
static const uint8_t EXP_D1608E = 2;          // spare I/O, not used yet
// A0602 channel numbers (Arduino Opta user manual, analog expansion pin map):
// I1=0, I2=1, I3=2, I4=3, O1=4, I5=5, I6=6, O2=7. O1 is channel 4, not 6.
static const uint8_t CH_UI01_CO2 = 0;         // A0602 #1 I1, 4-20 mA, 0-2000 ppm
static const uint8_t CH_UI02_ROOM = 1;        // A0602 #1 I2, 4-20 mA, 0-50 °C
static const uint8_t CH_UI03_RH = 2;          // A0602 #1 I3, 4-20 mA, 0-100 %
static const uint8_t CH_UI04_PRECON = 3;      // A0602 #1 I4, 4-20 mA, 0-50 °C
static const uint8_t CH_UO01_EXHAUST = 4;     // A0602 #1 O1, 0-10 V
static const uint8_t CH_UO02_SUPPLY = 7;      // A0602 #1 O2, 0-10 V
static const uint8_t CH_UO09_RECIRC = 4;      // A0602 #2 O1, 0-10 V

// Sensor ranges (4 mA .. 20 mA)
static const float CO2_LO = 0, CO2_HI = 2000;
static const float TEMP_LO = 0, TEMP_HI = 50;
static const float RH_LO = 0, RH_HI = 100;

// If the Opta stops talking to an A0602 for this long, the module sets its outputs to the
// fallback below on its own: fans at 40 % (the CO2-fault speed), so the room keeps breathing.
static const uint16_t A0602_FALLBACK_MS = 5000;
static const float FAN_FALLBACK_PCT = 40;           // exhaust and recirculation
static const float SUPPLY_FALLBACK_PCT = 31;        // supply at the same ratio as normal (40 % × 0.77), room stays negative
// A module that stops answering is treated as missing (readings 0 mA = sensor faults) until it has
// answered again for this long
static const uint32_t EXPANSION_RECOVER_MS = 10000;

// ---- timing ----
static const uint32_t CONTROL_PERIOD_MS = 1000;
static const uint32_t WATCHDOG_MS = 10000;      // the Opta restarts itself if the loop stops for 10 s
static const uint32_t NTP_PERIOD_MS = 6UL * 3600 * 1000;

// ---- Modbus TCP (Home Assistant), port 502 ----
// Up to 3 connections at once. A connection that sends nothing for 5 minutes is closed, so a dead one
// can't hold its place (Home Assistant and loggers poll every few seconds and reconnect on their own).
static const uint8_t MODBUS_CLIENTS = 3;
static const uint32_t MODBUS_IDLE_MS = 5UL * 60 * 1000;
// Input registers (read only). Temperatures, RH and % are × 10, signed 16-bit.
enum InputReg : uint16_t {
  IR_CO2 = 0, IR_ROOM, IR_RH, IR_PRECON, IR_EXHAUST, IR_SUPPLY, IR_RECIRC,
  IR_OUTPUT_BITS,   // 1 fog, 2 lights, 4 alarm relay closed, 8 door rule, 16 emergency, 32 power-up limit,
                    // 64 temperature guard, 128 purge, 256 clock set, 512 A0602 #1 ok, 1024 A0602 #2 ok,
                    // 2048 fan-proving bump running, 4096 last settings save to flash failed
  IR_ALARMS_LO, IR_ALARMS_HI,   // alarm bits, see FarmLogic.h (enum Alarm)
  IR_INPUT_BITS,    // bit 0 = UI05 ... bit 7 = UI12, 1 = contact closed
  IR_CO2_DEMAND, IR_TEMP_DEMAND, IR_RH_DEMAND,
  IR_UPTIME_H, IR_VERSION, IR_HEARTBEAT,   // heartbeat: counts up every second
  // why, for the logic view and Home Assistant (FarmLogic.h: FanReason, FogReason)
  IR_FAN_REASON, IR_FOG_REASON,
  IR_POWER_UP_LEFT_S, IR_DOOR_RULE_LEFT_S, IR_FOG_LOCK_LEFT_S, IR_FOG_LOCKOUT_LEFT_S,
  IR_NEXT_PROVE_S, IR_TEMP_INTEGRAL,       // temperature loop memory, % × 10
  IR_COUNT
};
// Holding registers (read/write). Written values are checked and clamped by the program.
enum HoldingReg : uint16_t {
  HR_VARIETY = 0,   // 0 oyster, 1 lion's mane
  HR_SEASON,        // 0 wet, 1 dry
  HR_TARGET,        // fruiting room target, °C × 10 (14.0-24.0)
  HR_PRECON_SETP,   // pre-con setpoint, °C × 10 (10.0-22.0); must match the CoolBot
  HR_PURGE_MIN,     // write minutes (1-30) to run the fans at 100 %; reads the minutes left
  HR_COUNT
};
