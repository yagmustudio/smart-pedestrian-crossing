# Firmware notes

Source of truth for the signal logic since 17 December 2026: `docs/source/firmware/arduino_A.txt`
(**A**) and `docs/source/firmware/arduino_B.txt` (**B**), copied unchanged from the team's final
firmware. References below are `file:line`. The site's copy of these values lives in
`src/lib/signal/constants.ts`, which carries the same references.

## Constants

| Value                     | Firmware                                                | Where              | Site constant                           |
| ------------------------- | ------------------------------------------------------- | ------------------ | --------------------------------------- |
| Minimum vehicle green     | `MIN_CAR_GREEN_MS = 5000`                               | A:17               | `TIMING.minVehicleGreenMs`              |
| Walk base and minimum     | `MIN_PED_GREEN_MS = 5000`                               | A:18               | `TIMING.walkBaseMs`, `TIMING.walkMinMs` |
| Walk maximum              | `MAX_PED_GREEN_MS = 15000`                              | A:19, cap at A:67  | `TIMING.walkMaxMs`                      |
| Walk per demand point     | `demandScore * 2000`                                    | A:65               | `TIMING.walkPerPointMs`                 |
| Vehicle yellow            | `CAR_YELLOW_MS = 2000`                                  | A:20, used at A:78 | `TIMING.vehicleYellowMs`                |
| Clearance (all red)       | `CLEARANCE_MS = 1500`                                   | A:21, used at A:93 | `TIMING.clearanceMs`                    |
| Urgent window             | `remaining <= 2000`                                     | A:85               | `TIMING.urgentWindowMs`                 |
| Buzzer, normal            | `tone(…, 1200)`, period `600`                           | A:58, A:56         | `TIMING.buzzer.normal`                  |
| Buzzer, urgent            | `tone(…, 1800)`, period `250`                           | A:58, A:56         | `TIMING.buzzer.urgent`                  |
| Beep length               | on while `t % period < period / 2` (300 ms / 125 ms)    | A:57               | `TIMING.buzzer.*.onMs`                  |
| Walk loop step            | `delay(20)`                                             | A:87               | not shown (internal)                    |
| Pause after a button read | `delay(180)`                                            | A:131              | `TIMING.buttonDebounceMs`               |
| Gate A poll               | `now - lastSensorCheckMs >= 150`                        | A:141              | `TIMING.gateAPollMs`                    |
| Gate B poll               | `now - lastScanMs >= 120`                               | B:36               | `TIMING.gateBPollMs`                    |
| Detection range, Gate A   | `DETECT_DISTANCE_CM = 100`, `distA > 0 && distA <= 100` | A:15, A:144        | `TIMING.detectRangeCm`                  |
| Detection range, Gate B   | `DETECT_DISTANCE_CM = 100`, `dist > 0 && dist <= 100`   | B:5, B:40          | `TIMING.detectRangeCm`                  |
| Gate B hold               | `HOLD_SIGNAL_MS = 1500`                                 | B:6, B:41          | `TIMING.gateBHoldMs`                    |
| Echo timeout              | `pulseIn(…, 25000)`, no echo reads as `999` cm          | A:37–38, B:18–19   | not shown (internal)                    |
| Serial status log         | `now - lastLogMs >= 1500`                               | A:150              | `TIMING.statusLogMs`                    |
| `lastCycleEndMs` at boot  | `0`                                                     | A:26               | `createInitialState()`                  |

## Demand points (A:126–148)

| Input                       | No request pending    | Request already pending | Where     |
| --------------------------- | --------------------- | ----------------------- | --------- |
| Push button (D4 reads LOW)  | +2, opens the request | +1                      | A:127–130 |
| Gate B line (D8 reads HIGH) | +1, opens the request | no change               | A:135–138 |
| Gate A sensor (≤ 100 cm)    | +1, opens the request | no change               | A:141–147 |

## Pins

| Board | Pin | Connected to                | Firmware              | Where      |
| ----- | --- | --------------------------- | --------------------- | ---------- |
| A     | D2  | HC-SR04 Gate A, Trig        | `TRIG_A_PIN = 2`      | A:2        |
| A     | D3  | HC-SR04 Gate A, Echo        | `ECHO_A_PIN = 3`      | A:3        |
| A     | D4  | Push button, `INPUT_PULLUP` | `PED_BTN_PIN = 4`     | A:4, A:106 |
| A     | D5  | Buzzer                      | `BUZZER_PIN = 5`      | A:5        |
| A     | D8  | Signal line from Arduino B  | `IN_FROM_B_PIN = 8`   | A:6, A:108 |
| A     | D9  | Pedestrian green LED        | `PED_GREEN_PIN = 9`   | A:8        |
| A     | D10 | Pedestrian red LED          | `PED_RED_PIN = 10`    | A:9        |
| A     | D11 | Vehicle green LED           | `CAR_GREEN_PIN = 11`  | A:10       |
| A     | D12 | Vehicle yellow LED          | `CAR_YELLOW_PIN = 12` | A:11       |
| A     | D13 | Vehicle red LED             | `CAR_RED_PIN = 13`    | A:12       |
| B     | D2  | HC-SR04 Gate B, Trig        | `TRIG_PIN = 2`        | B:1        |
| B     | D3  | HC-SR04 Gate B, Echo        | `ECHO_PIN = 3`        | B:2        |
| B     | D7  | Signal line to Arduino A    | `OUT_TO_A_PIN = 7`    | B:3, B:46  |

The common ground (GND ↔ GND) is wiring, not code, so it does not appear in the firmware.

## Lights in every phase (`setTrafficPhase()`, A:42–48)

| Phase              | Vehicle | Pedestrian | Buzzer             | Where           |
| ------------------ | ------- | ---------- | ------------------ | --------------- |
| Boot and listening | green   | red        | off                | A:116–117, A:96 |
| Yellow             | yellow  | red        | off                | A:76–78         |
| Walk               | red     | green      | on (pattern above) | A:81–88         |
| Clearance          | red     | red        | off                | A:91–93         |
| Reset              | green   | red        | off                | A:96–99         |

No light blinks in any phase. Exactly one vehicle and one pedestrian LED are lit at a time.

## Behaviour checked

- **Inputs during a crossing:** `runCrossingSequence()` (A:71–101) uses `delay()` and its own walk
  loop, so `loop()` does not run and no input is read until the sequence ends. Matches the engine.
- **Start condition:** `pedRequestPending && now - lastCycleEndMs >= MIN_CAR_GREEN_MS` (A:156).
  Matches `advance()`.
- **Walk time:** `calculatePedGreenDuration()` (A:64–69) caps at 15 s but has no explicit floor; the
  base is the 5 s minimum and the score never goes below 0, so the result is always 5–15 s.
- **Reset:** clears `pedRequestPending` and `demandScore` and sets `lastCycleEndMs = millis()`
  (A:97–99). Matches the engine.
- **Gate B after a crossing:** Arduino B keeps its line HIGH for 1.5 s after the last detection
  (B:41, B:45–46). If someone is still at Gate B when a crossing ends, Arduino A reads the line on
  its next pass and opens a new request. The engine gives the same result when the Lab's
  "Gate B detects" is pressed after the crossing.

## Differences between the brief and the firmware

| Brief said                                                                            | Firmware says                                                                                                                                          | What changed on the site                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Buzzer beep length not specified (the site played a fixed 90 ms beep once per period) | The tone is on for the first half of every period: 300 ms on, 300 ms off at 1200 Hz; 125 ms on, 125 ms off at 1800 Hz (A:56–61)                        | Added `onMs` to `TIMING.buzzer`; the engine outputs `buzzerOn` from the controller clock; `audio.ts` now starts and stops the tone on those edges instead of a fixed beep; the timing diagram and the six-phase stage draw each beep at its real length; timing reference rows and the diagram's text summary give the on-time |
| "180 ms debounce" on the button                                                       | No edge detection: whenever D4 reads LOW the score goes up, then the loop pauses 180 ms (A:127–132). A button held down counts again after every pause | Demand-score note, timing reference row ("Pause after reading a button press") and the design-study row reworded. The Lab still counts one click as one press, which is what a short press does on the board                                                                                                                   |
| Arduino B sensor pins unconfirmed, omit                                               | Trig D2, Echo D3 (B:1–2)                                                                                                                               | Pin map row filled in; both architecture diagram layouts and the diagram summary show D2 / D3 on Arduino B; the "unconfirmed pin" code path was removed                                                                                                                                                                        |
| Listening is "non-blocking with `millis()`"                                           | `millis()` scheduling, except a blocking `delay(180)` after a button read (A:131)                                                                      | "How the timing runs" paragraph reworded                                                                                                                                                                                                                                                                                       |
| Buzzer pattern runs during the walk                                                   | The on/off pattern runs on `millis()` since boot (A:55–57), not from the start of the walk, so the first beep of a walk can be cut short               | The engine uses the simulation clock the same way. Diagrams draw beeps from the start of the walk for clarity, and say so in `buzzerBeeps.ts`                                                                                                                                                                                  |

Everything else in section 2.3 of the brief matches the firmware exactly: all timings, the demand
points (including gates adding nothing when a request is pending), the 100 cm range of both
sensors, both buzzer frequencies and periods, the LED states, the Gate A pins (D2 Trig, D3 Echo),
the Gate B hold and `lastCycleEndMs = 0` at boot.

## What the hero shows instead

The hero on the Overview page does not run the firmware rules. It demonstrates the team's concept
from the Week 8 design study: walk time = 6 m ÷ measured walking speed + 2 s, within 7–20 s
(`src/lib/concept/speedModel.ts`), and says so under the demo. The firmware does not measure
walking speed anywhere: every `millis()` in `arduino_A.txt` times a phase, a poll or the buzzer, and
`arduino_B.txt` only holds D7 HIGH after a detection. The Signal Lab on the System page runs the
firmware rules, including the 5 s of vehicle green after boot.
