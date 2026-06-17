# 💖 A Birthday Adventure

A pixel-art, mobile-friendly birthday website with 3 interactive levels and a finale love letter. Everything is hand-drawn pixel art (SVG) and all sound is generated in the browser — **no internet, no files, nothing to install** to play.

## ▶ How to open it
Just open **`index.html`** in any browser (double-click it). Works great on a phone.

### Putting it on her phone
- **Easiest:** send her the whole `birthday` folder (zip it) and tell her to open `index.html`.
- **Nicer:** host the folder for free on [Netlify Drop](https://app.netlify.com/drop) or GitHub Pages and text her the link.

## ✏️ How to customize it (this is the fun part)

### Option A — the built-in menu (easiest, no editing files) ⭐
On the title screen tap **⚙ Customise**. You can edit **everything** there:
names, both characters' colours, every trivia question (and which answer is
correct), the photo links, the love letter, and more. Tap **💾 Save** — it's
stored on that device and **remembered** next time the site is opened.
(There's also a **↺ Reset to defaults** button.)

### Option B — edit the file
Open **`js/config.js`** in any text editor. Everything is in there with comments:

| What | Where in `config.js` |
|------|----------------------|
| Her name / your name / her age | top of the file |
| **You** – the boy character (skin, hair, shirt) | `npc: { ... }` |
| **Her** – Maariyah's character colours | `girl: { ... }` |
| **Level 1** – trivia + how long you "think" (`thinkMin`/`thinkMax`) | `trivia` |
| **Level 2** – the photos to match (image links) + memories | `matching.pairs` |
| **Level 3** – how many hearts to catch, lives | `catch` |
| **The final love letter** | `finale.letter` |

> 💡 For trivia, `answer: 0` means the **first** option is correct, `1` = second, etc.
> 💡 For Level 2, paste **direct image links** to your own photos (upload to
> [imgur](https://imgur.com) or [postimages](https://postimages.org) and copy the image URL).

## 🎮 The levels
1. **The Memory Match** – you (top) and Maariyah (bottom) on screen. She picks an
   answer → her speech bubble shows her choice → you make a thinking face for a few
   suspenseful seconds → then "You're correct Maariyah!" 🥰. A wrong answer makes you
   look sad and triggers a shattered-glass broken-heart jumpscare 💔
2. **Matching Hearts** – flip cards to match your **photos**; each match reveals a real memory.
3. **Catch My Love** – drag the basket to catch falling hearts (avoid the broken ones!).
4. **Your Gift** – unlocks a typewriter love letter with pixel fireworks 🎆

## 📁 Files
- `index.html` – the page
- `css/style.css` – the pixel styling
- `js/config.js` – **← the default settings (or use the ⚙ menu)**
- `js/store.js` – saves/remembers your settings on the device
- `js/settings.js` – the in-website ⚙ Customise editor
- `js/sprites.js` – the pixel-art SVG drawings
- `js/audio.js` – the synthesized sound effects
- `js/game.js` – the game logic

Happy birthday! 🎂
