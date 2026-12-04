# Birthday Surprise 🎂

Flow: 3D cake (drag to spin) → blow the candles (microphone) → funny quiz → official birthday report → envelope + love letter → Play Again.

## Change names, quiz, letter
Edit **config.js** only (name, nickname, candles, quiz, results, report, letter, P.S.).

## Open it on this computer
```
cd BirthdaySurprise
python3 -m http.server 4520
```
Then open http://localhost:4520

Double-clicking index.html will not work, because browsers block modules on `file://`.

## Put it on her phone
The microphone only works over **HTTPS**, so host the folder on any static host (GitHub Pages, Cloudflare Pages, Netlify). If the mic is blocked, she can use the "Hold here & blow" button instead.

All music is generated in the browser. There are no audio files.
