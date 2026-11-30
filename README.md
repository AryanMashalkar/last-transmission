# RX-404 · Dead Frequencies

[![containment-test](https://github.com/AryanMashalkar/last-transmission/actions/workflows/test.yml/badge.svg)](https://github.com/AryanMashalkar/last-transmission/actions/workflows/test.yml)

**haX.baby 404 Hackathon — Transmission #002 · World: File 04-A, Haunted / "The Last Transmission"**

- Live site: https://aryanmashalkar.github.io/last-transmission/
- Broken URL to test: https://aryanmashalkar.github.io/last-transmission/this-does-not-exist
- Demo video (about 60 s): https://aryanmashalkar.github.io/last-transmission/media/demo.webm
- Nested broken URL: https://aryanmashalkar.github.io/last-transmission/deep/missing/route

## The idea

Every missing address on this site is a radio station that went silent.

When you land on one, you get a **shortwave receiver** instead of a dead end. The broken path is hashed into its own frequency between 3 and 30 MHz. That frequency is where the tuning scale is *worn smooth*, as if many lost visitors had turned the dial to the same spot before you. Tune toward it and the static thins **character by character** until the final broadcast locks into place. The broadcast is built from the words in the URL you mistyped, so every wrong address is a different station with a different callsign, operator and last line.

**It's a chase.** The final broadcast is split into **three fragments**. Each time you lock on, you recover one fragment, and then the dying station **slips to a new frequency**: you can watch its trace slide across the waterfall and follow it. Recover all three and the station writes your broken URL into its own spectrum. Runs completed by hand are timed, and the best time is kept on your device. The Scan button finds each fragment for anyone who'd rather not chase.

The receiver has:

- **A live waterfall spectrogram** (3–30 MHz), the scrolling display real radio operators use. The dead station shows up as a ghostly trace that flickers in and out. The home carrier is a steady line, long-dead neighbours leave faint smudges, and one unlisted channel surfaces only once in a while. Click a trace to tune to it.
- **The dead station writes in the spectrum.** Real shortwave operators have hidden pictures and text in their signals. Here, the moment you lock on, the words of your broken URL scroll down the waterfall out of the static, followed by `HOME IS 4.04`. While you're still searching, a faint `404` ghosts in now and then at the station's frequency: a clue written in the dark. Each hidden channel writes its own message.
- **A phosphor oscilloscope.** Its trace goes from noise to a clean sine wave as you lock on.
- **A rotary knob** you can twist, plus a slider, arrow keys, scroll wheel and a Scan button.
- **The operator's voice.** With sound on, the recovered broadcast is read aloud by a slowed, low-pitched synthetic voice (Web Speech API).

Things to find:

- **Your own dead station.** Its frequency and broadcast are generated from your URL.
- **The home carrier at 4.04 MHz.** It is marked on the dial. Lock onto it and press Enter to go home.
- **An unlisted channel.** Nobody wrote this one in the log. Try poking around the dial.
- **The operator remembers you.** Come back a second or third time, or revisit the same dead URL, and the broadcast changes. This is stored only in your own browser's localStorage.

## Helpfulness while lost

- The headline, a plain-language explanation and **"Return to the home frequency"** are visible on first paint, before any interaction. Home is a plain `<a href>`, so it works in a fresh tab with no history.
- A "Go back" button appears only when there is history to go back to.
- **It knows the way back:** the URL segments are fuzzy-matched with Levenshtein distance against real routes and their aliases. For example, `/arhcive` and `/blogs` suggest the Broadcast log, and `/abuot` suggests About.
- **Lost in three languages:** a way home in Hindi, Spanish and Marathi.
- **Works offline:** a service worker caches the receiver and real pages. Online, it passes every response through untouched, so the 404 status is preserved.

## Accessibility & performance

- One self-contained `404.html` (about 36 KB) with inline CSS and JS. There are no external requests, no web fonts, no frameworks and no build step.
- Tuning uses a native `<input type="range">` with `aria-valuetext` (frequency and signal %). Arrow keys tune finely, and Shift + arrow keys tune coarsely. Mouse users can also drag or scroll on the scale.
- **Scan for the last broadcast** tunes for you, for anyone who doesn't want to work the dial.
- While the transcript is garbled it is hidden from screen readers and a plain summary is read instead. It is revealed and announced through a live region once locked.
- `prefers-reduced-motion`: no flickering static and no carrier drift, and Scan jumps straight to the station.
- **Sound is off by default.** It is synthesised with Web Audio only after you press the visible "Sound: off/on" toggle: static that fades and a carrier tone that rises as you tune in.
- Palette: bone `#f1e6d6`, recording ink `#ff5c61` and phosphor `#9dff7a` on blackout `#12090c`. All text clears WCAG AA contrast.
- The broken URL is only ever written into the page with `textContent`, so there is no injection risk.

## How the real HTTP 404 works

The site is hosted on **GitHub Pages**. When any path does not match a file, Pages serves `404.html` at the repository root **with status 404**. This applies to single-segment and nested paths alike, with no redirect and no client-side faking. Real pages (`/`, `/log/`, `/about/`), `style.css`, `favicon.svg` and `sw.js` return 200. `404.html` uses no relative assets (its favicon is an inline data URI), so it renders correctly at any depth.

```bash
curl -I https://aryanmashalkar.github.io/last-transmission/this-does-not-exist   # HTTP/2 404
curl -I https://aryanmashalkar.github.io/last-transmission/a/b/c                 # HTTP/2 404
curl -I https://aryanmashalkar.github.io/last-transmission/                      # HTTP/2 200
```

## Run it locally

Requires Node 18+. There are no dependencies.

```bash
node serve.mjs        # http://localhost:4040
curl -I http://localhost:4040/deep/missing/route   # 404
```

`serve.mjs` is a tiny static server that mimics GitHub Pages: it serves files with 200, serves `index.html` for directories and sends `404.html` with status 404 for everything else.

## Tests

`test.mjs` is a zero-dependency containment test that checks a site the way the judges will. It runs 29 checks:

- Five invented URLs return **404** and render the receiver with a plain Home link. They are shallow, nested and non-ASCII (Devanagari), plus one with random suffixes so caching can't fake a pass.
- `/`, `/log/`, `/about/`, `style.css`, `favicon.svg` and `sw.js` return **200**.
- The 404 page loads **no external resources** (no trackers or CDNs), is under 60 KB, never injects the URL as HTML, starts with sound off, respects reduced motion, and has a `lang` attribute, a skip link, a labelled native slider and an ARIA live region.

```bash
node test.mjs                          # against the live site
node serve.mjs & node test.mjs http://localhost:4040   # against a local build
```

GitHub Actions runs it against a local build on every push (badge at the top).

## Files

| File | What it is |
|---|---|
| `404.html` | The receiver. Self-contained, with all of the experience inline |
| `index.html`, `log/`, `about/` | Real pages of the station (200) |
| `style.css`, `favicon.svg` | Shared assets for real pages |
| `sw.js` | Offline fallback service worker |
| `serve.mjs` | Local GitHub-Pages-like server for testing |
| `test.mjs` | Containment test: status codes, assets, safety and accessibility basics |
| `.github/workflows/test.yml` | CI: runs the test on every push |

## Credits

No third-party code, libraries, fonts, images or audio. Fonts are system stacks, and sound is generated live with the Web Audio API.

## AI disclosure

- **Claude Code (Anthropic, Claude Opus model):** concept ideation, writing the HTML/CSS/JS, the local test server, the README, and running local and live HTTP status checks.
- The author chose the world, directed the concept and reviewed and tested the result.
