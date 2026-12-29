# Build notes for React Native

The design is the canvas "US Digital ID app concept". When building it with Claude Code, follow these rules.

## Privacy

- Everything stays on the phone: no uploads, network requests, analytics or crash reports containing camera data.
- Never save a camera frame to files, the photo library, a cache or logs. Drop it when the step ends.
- After a scan, show the built-in sample passport, never what the camera saw.
- Do not read text, recognize faces or read NFC chips.

## Camera

- Photo page scan and face scan use the real camera (expo-camera or react-native-vision-camera).
- Anything can be held up to it. No passport is needed, and the shutter always succeeds.
- Face scan uses the front camera, mirrored. The ring fills on a timer.
- Ask for camera access when the scan opens. If refused, say how to allow it in Settings.

## Hold iPhone to passport

- Simulate it: after about 3 seconds, show success with a haptic.

## Sign-in

- Apple, Google, phone and email are design only: no SDKs, accounts or stored details.
- Every option goes to Initiation.

## Initiation and printing

- Collect made-up details, keep them on the phone, and use them across the app.
- Print only the practice card, with expo-print (AirPrint). Never offer a passport page to print or export.
- Don't scan skips the camera and goes straight to the passport.
- The sample passport page always keeps its SPECIMEN print and not-a-document code lines.

## Screen order

- Sign in, Initiation, Practice card, Scan photo page, Got your photo page, Hold iPhone to passport, Face scan, Create PIN, Home.

## Style

- Navy #162e51, blue #005ea2, page #f0f0f0, text #1b1b1b, secondary #565c65.
- Public Sans, 4-point spacing, 8-point continuous corners (borderCurve: continuous).

## Rebuilding

- These screens are web code. Rebuild them as native views.
- The 3D passport and iPhone are WebGL: use expo-gl with three.js, or play them as video.
- Keep SPECIMEN on the sample passport and passes, and the concept line on the sign-in screen.
