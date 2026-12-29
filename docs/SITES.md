# Carmine on the real web

What Carmine makes of 102 public addresses, in Spanish and English, on 28 December 2026, with Blood Browser 0.1.12 and our patches. Each was opened with `build/shot --wait 2500` in a window of 1280 by 832 points, and the part of it in sight was looked at. Nobody signed in, no consent was given, and no wall was worked around.

| | |
|---|---|
| 78 | show their page as it is meant |
| 1 | shows nothing: dailymotion.com |
| 17 | refuse us, or want a proof that a person is there |
| 6 | don't load |

No address ended a page process or the window.

## What refuses us

- **Cloudflare's check** (10): pccomponentes.com, decathlon.es, stackoverflow.com, meneame.net, forocoches.com, medium.com, dle.rae.es, apnews.com, exito.com, npmjs.com. The check runs in a frame from another site, and Carmine has no frames yet. Look again when it does.
- **Others**: amazon.es, imdb.com, zara.com, ikea.com, ebay.com, wordreference.com, and google.com for searches. Google Maps works.
- falabella.com.co shows its page without pictures: the server for them answers 403.

We don't try to pass for something else. `docs/DECISIONS.md`, 10, says what Carmine calls itself and why.

## What doesn't load

- dian.gov.co, gov.co and seg-social.es have no address without `www`.
- nhs.uk offers only a form of TLS 1.2 that is no longer safe, before it leads to `www`.
- aemet.es and lobste.rs never answer. *Not looked into.*

## What a reader notices

- News sites have large empty fields at the top. They are places for advertising.
- Sound and film play when a site uses Media Source Extensions with H.264 and AAC, as the reference player of dash.js does. *New since this list was made. The video sites in it haven't been looked at again.* A film that is a plain file (`<video src=film.mp4>`) doesn't play yet.
- YouTube answers `build/shot`, which has no cookies and nobody in front of it, with "sign in to confirm you're not a bot". We don't work around that, so nobody has seen a film of YouTube play here yet. A person has to try it in the window.
- What a site puts into a frame stays empty: players, maps inside of articles, some forms of consent.

## How smoothly they move

`build/shot --wait 2500 --scroll 480` turns the wheel 120 times a second for four seconds and counts the pictures that reach the window, here 2560 by 1500 pixels on an Apple M-series Mac. Before is commit 5ea8220, which drew the whole window for each picture.

| | before | now |
|---|---|---|
| es.wikipedia.org, a long article | 61 | 85 |
| bbc.com/news | 45 | 82 |
| github.com, a repository | 58 | 82 |
| developer.mozilla.org | 71 | 84 |
| elpais.com | 69 | 79 |
| eltiempo.com | 55 | 89 |
| react.dev | 30 | 43 |
| python.org | 22 | 66 |
| reddit.com | 1 | 57 |

The goal is 120 (`docs/PLAN.md`, 5). What is in the way now:

- The window waits for the GPU and copies the whole picture twice, 15 MB each time: about 5 ms of the 8 that there are. Only new rows would have to be sent, with the rest moved on the GPU.
- `ui` presents a frame after every message, so a turn of the wheel and the picture that answers it cost two.
- The painter looks at every box of the page for each picture: 2 ms for the 27,000 of a long article.
- Wide blurs, as on react.dev and python.org, are worked out anew for each picture.
