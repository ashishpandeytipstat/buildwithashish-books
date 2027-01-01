# Build with Ashish: Books

Static site for buildwithashish.co.in, served by GitHub Pages.

- `/` home with both books
- `/agent-at-your-desk/` The Agent at Your Desk (₹499)
- `/still-mind-that-makes/` The Still Mind That Makes (₹399)
- `/game-development-for-newbies/` Game Development for Newbies (₹499, PDF + starter kit ZIP). The hero sentence turns into a playable Mango Catch (`page.js`). `PRICE_INR` and `CHECKOUT_URL` are at the bottom of `index.html`. The paid PDF and ZIP are never committed here.
- `/gully-glide/` Build with Ashish episode: Gully Glide. Episode page with the reel, `/gully-glide/play/` (the game, one self-contained HTML file built from a separate source project) and `/gully-glide/how-it-was-made/` (build notes). To add the Hindi reel, drop `media/reel_hi.mp4` and `media/poster_hi.jpg` and add an entry to `REELS` in `gully-glide/index.html`.
- `/dustline-rally/` Build with Ashish episode: Dustline Rally. Episode page, `/dustline-rally/play/` (the game: `index.html` built from a separate source project, plus `driver.json`, the Meshy driver model the page fetches) and `/dustline-rally/how-it-was-made/` (build notes). No reel yet; to add one, follow the Gully Glide page.
- `/sinew/` Build with Ashish episode: Sinew, the character maker with working muscles. Episode page, `/sinew/play/` (the program, one self-contained HTML file) and `/sinew/how-it-was-made/` (build notes). The source project is `E:\BUILDWITHASHISH\Sinew`; to update the program, build its browser version there and run `python web/for_site.py <built page> sinew/play/index.html`.
- `/two-shadows/` Build with Ashish episode: Two Shadows, the C++ film makers Kage (Japan) and Chhaya (India). Episode page, `/two-shadows/studio/` (the browser studio: `studio.js`, `worker.js`, and `kage.*` / `chhaya.*` compiled with Emscripten from the C++ source) and `/two-shadows/how-it-was-made/` (build notes). When any studio file changes, raise `V` in `studio.js`, `?v=` in `index.html` and the cache name in `sw.js`. Two reels, each in English and Hindi: `media/kage_reel_*.mp4` and `media/chhaya_reel_*.mp4`.
- `/monsoon-drive/` Monsoon Drive, a three.js jungle racer with 8 AI rivals and peer-to-peer online rooms (Trystero over public Nostr relays, no server). `/monsoon-drive/play/` holds the bundled `game.js` and `data/`, built from `D:/Claude stuff/MonsoonDrive/Web` (`build.sh`, sources in `src/`, world exported from the Unity project by `WebExport.cs`). Replace the whole `play/` folder to update it.
- `/measured-tiger/` Field notes: The Measured Tiger, the AAA creature pipeline with charts, before/after sliders and the proof clip (`media/`). The game it belongs to is unannounced: never name it on this page.
- `/measured-build/` The Measured Build, Build Kit 01 (price not set yet; free Build Card PDF is public at `/measured-build/MeasuredBuild_FREE_BuildCard_v1.0.pdf`). The paid guide and cheat sheets are never committed here: buyers get them from the post-payment delivery folder.

Checkout links are the `CHECKOUT_URL` constants in each product page (`PRICE_INR` too on the kit page).
