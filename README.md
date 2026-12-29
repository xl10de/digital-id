![U.S. Digital ID: your passport, on your iPhone](docs/thumbnail.png)

# U.S. Digital ID

**Your passport, on your iPhone.** A front-end design proposal for a digital ID app: sign in, add a passport, watch it open in 3D, and use it at the airport.

### [▶ Open the app](https://us-digital-id.vercel.app)

On an iPhone, open that link in Safari, tap **Share**, then **Add to Home Screen**. It opens full screen, like an app.

> This is a design proposal. It is not affiliated with, or endorsed by, the U.S. government. It is not a real ID, and nothing you type leaves your device.

## Try it

1. Sign in with any button. No account is made.
2. Tap **Add passport**.
3. Press the shutter to scan the photo page. It belongs to Maya Carter, the sample holder, and your camera is never used.
4. Watch the passport open, the iPhone read it, and the face scan.
5. Choose any six-digit PIN, twice.
6. Look around: open the passport, plan a trip, show your airport pass.

| Sign in | 3D passport | Read the chip |
|---|---|---|
| <img src="docs/screenshots/sign-in.png" width="240" alt="Sign-in screen"> | <img src="docs/screenshots/passport.png" width="240" alt="The passport opened in 3D"> | <img src="docs/screenshots/chip.png" width="240" alt="An iPhone reading the passport"> |
| **Face scan** | **Home** | **Airport pass** |
| <img src="docs/screenshots/face-scan.png" width="240" alt="Face scan with a progress ring"> | <img src="docs/screenshots/home.png" width="240" alt="Home screen with the passport"> | <img src="docs/screenshots/airport-pass.png" width="240" alt="Airport security pass"> |

## Run it yourself

Plain HTML, CSS and JavaScript. No install, no build step.

```bash
git clone https://github.com/xl10de/digital-id.git
cd digital-id/web
python3 -m http.server 8000
```

Then open <http://localhost:8000>. (Opening `index.html` by double-clicking will not work: browsers block the 3D textures from loading that way.)

## What is where

| Folder | What is in it |
|---|---|
| [`web/`](web) | The app. This is what is deployed. |
| `web/index.html` | Every screen's markup |
| `web/app.js` | Screen logic, the 3D passport and iPhone (WebGL, no library) |
| `web/runtime.js` | A small template renderer |
| `web/styles.css` | Styles, including the phone frame |
| `web/assets/` | Images, font, app icon |
| [`models/`](models) | `us-passport-book.glb` (closed passport) and `iphone.obj` |
| [`design/`](design) | The original design screens. Reference only: they need the design canvas to run. |
| [`docs/`](docs) | [Build notes for a React Native version](docs/build-notes.md), screenshots, app icon |

## Privacy

- No server, database, analytics or cookies.
- No camera, microphone or NFC access. The scans are animations.
- The [security headers](web/vercel.json) stop the page from sending data to any other site. Fonts load from Google Fonts.
- The passport pages carry **SPECIMEN** and code lines that say they are not real documents.

## Credits

- Portrait: [Jake Nackos](https://unsplash.com/@jakenackos), Unsplash License
- Fonts: [Public Sans](https://fonts.google.com/specimen/Public+Sans) and [Homemade Apple](https://fonts.google.com/specimen/Homemade+Apple) via Google Fonts; OCR-B from [ocr-b-outline](https://ctan.org/pkg/ocr-b-outline)
- U.S. coat of arms: Wikimedia Commons, public domain
- Colors and type scale follow the [U.S. Web Design System](https://designsystem.digital.gov/) and the VA mobile design tokens
- Apple, Google, Chase, Marriott and Target marks belong to their owners and appear only to illustrate the design
- The iPhone frame and status bar around the app are mock-up artwork of Apple hardware, shown only to present the design
