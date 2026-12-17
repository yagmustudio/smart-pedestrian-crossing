# Manual QA checklist (about 15 minutes)

Run against the production build (`npm run build && npm start`, then http://localhost:3000) or the
Vercel URL. Tick each step; if a result differs, note the step number.

Already verified automatically (no need to repeat): no horizontal scrolling at 320–1920 px, the
no-JavaScript and reduced-motion views, lightbox touch swipes in an emulated phone, and the buzzer
rhythm (300 ms beeps at 1200 Hz, 125 ms at 1800 Hz) via instrumented Web Audio.

## A. Keyboard only, desktop browser (4 min)

Put the mouse away. Start on the Overview page, scrolled to the top.

1. Press **Tab** once. **See:** a light "Skip to content" button appears at the top left.
   Press **Enter**. **See:** focus jumps past the header; the next Tab lands inside the page.
2. Reload. Tab through the header. **See:** a visible 2 px outline on the wordmark, Overview,
   System, Prototype, Team, then "Signal Lab". The header stays visible while it holds focus.
3. Tab to the hero's "0.6 m/s, very slow pace" button and press **Space**. **See:** the vehicle
   lamp turns yellow for 3 s while the walker steps through the two sensor markers to the curb;
   the status reads "Pedestrian detected. Measuring walking speed…", then "Measured 0.6 m/s. Walk
   time set to 12 seconds." The LED stays dark until the walk starts, then counts 12, 11, … 1,
   never going up or repeating a number. Later a faint ghost appears short of the far curb with
   "With a fixed 7-second walk, they'd still be 1.8 m from the curb.", the walker arrives with
   "Crossed with 2 seconds to spare.", and after 1 s of all red the status returns to "Choose a
   walking pace to see how the signal responds."
4. Press **Space** again during the run. **See:** nothing changes; focus stays on the button and
   the note "A crossing is running. Choose another pace when it ends." is visible.
5. Tab to the road sign's pause button (right end of the amber sign) and press **Enter**.
   **See:** the scrolling text stops; the button's name changes to "Play sign".
6. Tab to "See all project images" and press **Enter**. **See:** the zebra-stripe curtain, then
   the Prototype page at the top.
7. Tab to the first photo and press **Enter**. **See:** the photo opens full screen, uncropped,
   with "1 of 6". Press **→** twice: "3 of 6". Press **←**: "2 of 6". Press **Tab** repeatedly:
   focus cycles only between Close, Previous and Next (it never reaches the page behind).
8. Press **Esc**. **See:** the lightbox closes and the outline is back on the first photo.
9. Go to System (Tab to the header link, **Enter**), then Tab to the Signal Lab buttons. Press
   "Press button". **See:** about 5 s of "Vehicle green" first (the board's boot rule), then the
   crossing. While it runs, the three input buttons stay focusable but do nothing, and the note
   "The controller is running the crossing sequence…" appears.
10. Resize the window narrower than 1024 px. Tab to "Menu" and press **Enter**. **See:** a full-
    screen menu, focus inside it. Press **Esc**. **See:** the menu closes and focus is back on Menu.

## B. VoiceOver on macOS, Safari (4 min)

Turn on with **Cmd+F5**. "VO" means **Control+Option**.

1. On Overview, press **VO+U** and choose **Landmarks**. **Hear:** banner, navigation "Main",
   main, navigation "Footer", content information.
2. In the rotor choose **Headings**. **Hear:** one level 1 heading "Smart Pedestrian Crossing", then
   level 2 headings in page order ("How much time would you get?", "A fixed-time signal gives…",
   "Detect, decide, adjust, inform.", "One crossing, six phases", …).
3. Navigate to the hero demo (**VO+→**). **Hear:** "Concept demo: walk time from walking speed,
   group", then "Vehicles: green." and "Pedestrians: don't walk."
4. Activate "Cross at 0.6 metres per second, very slow pace" (**VO+Space**). **Hear,** without
   moving the cursor: "Pedestrian detected. Measuring walking speed…", "Measured 0.6 m/s. Walk
   time set to 12 seconds.", "Walk. 12 seconds.", the ghost sentence, then "Crossed with 2 seconds
   to spare." It should not read the countdown every second.
5. Go to the Team page, open the rotor on **Headings**, and land on any lane. **Hear:** Turkish
   names pronounced as Turkish (for example "Yağmur Gökaydınoğlu", "İsmail Sekman"), and in the
   Course block "Supervisor, Prof. Dr. Cihan Kıvanç".
6. Go to System and move to the architecture drawing. **Hear:** one description starting
   "Architecture diagram. Arduino B reads the Gate B ultrasonic sensor on D2 and D3…", not
   every label of the drawing separately.

## C. VoiceOver on iPhone, Safari (4 min)

Settings → Accessibility → VoiceOver on (or triple-click the side button if set up).

1. Open the Overview page. Swipe right through the header. **Hear:** the wordmark link, then
   "Menu, button". Double-tap Menu. **Hear:** the menu links; swipe to "Close" and double-tap.
   **Hear:** focus returns to "Menu".
2. Swipe to "Cross at 0.9 metres per second, slower pace" and double-tap. **Hear:** the status
   announcements as in B4, with "Walk time set to 8.7 seconds" and "they'd have only 0.3 s to spare".
3. Scroll to "Project images" (three-finger swipe up). Swipe to the photos. **Hear:** each
   caption, then "1 of 5". Three-finger swipe left inside the photo row to move to the next photo.
4. On the Prototype page, double-tap a photo. **Hear:** its caption and "Close, button".
   Three-finger swipe left. **Hear:** the next photo's caption.

## D. Phone without VoiceOver: swiping and sound (3 min)

1. On the Prototype page, tap a photo. **See:** the whole photo, not cropped, with "1 of 6".
   Swipe left with one finger. **See:** "2 of 6". Swipe right: back to "1 of 6". A tiny drag
   should not change the photo. Tap Close.
2. Pinch to zoom on the page (outside the lightbox). **See:** the page zooms; nothing breaks.
3. Turn the phone's silent switch **off** and the volume up. In the hero, tap the speaker button
   next to the status line. **See:** the icon changes to a speaker with waves. Tap "0.6 m/s".
   **Hear:** 3 s of silence (yellow), then a steady beep, about 1.7 beeps per second, during the
   walk, switching to a higher, faster beep (4 per second) in the last 2 seconds of the extended
   walk, then silence at all red.
4. Scroll the hero off screen during the walk. **Hear:** the beeping stops at once.
5. On System, the Signal Lab's "Sound" button does the same. Reload the page. **See:** sound is
   off again (the setting is not saved).
6. Check that nothing ever plays sound before you tap a sound button.
