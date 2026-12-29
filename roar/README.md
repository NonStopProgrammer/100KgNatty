# Roar gym website

Plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or upload the whole folder to any web host (Netlify, Vercel, GitHub Pages, cPanel and so on).

```
index.html        all page text and image links
css/style.css     colours, fonts, spacing, animation
js/main.js        motion, slider, counters, map markers, pop-ups
images/           placeholder images (replace these)
videos/           create this folder and add tour.mp4
```

## Information from the 100KG NATTY site
The text and photos below were copied from the 100KG NATTY site and placed into the existing layout, with no new sections:
- **Hero:** 500+ clients transformed and "Accepting new clients", plus the program tags.
- **About:** Coach Aravindh's titles and philosophy, and the counters: 10+ years, 500+ clients, 4 signature programs, 100% natural.
- **Services:** the Hypertrophy, Shred, Powerlifting and Contest prep programs with their photos (`images/program-*.webp`), plus 1:1 hybrid coaching.
- **Why Roar:** evidence-based programming, the coach's credentials, Indian nutrition and support.
- **Pricing:** Self guided ₹999, Hybrid 1:1 ₹3,499 and Elite prep ₹8,999, with each tier's features.
- **Locations:** based in Navalur, Chennai, coaching clients worldwide.
- **Call to action:** the free 15-minute video call.
- **Footer:** coach@100kgnatty.com.

## Exercise guide
The "Exercises" section sits between Why Roar and Pricing. It has a front and back body map, 18 muscles and 89 exercises, each with a drawing, how-to text and an equipment tag (At home, Dumbbells, Gym). Each muscle also lists its parts, a stretch and common mistakes.
- **Text and lists:** `js/exercises.js`. `EX` holds the exercises as `id: [name, how-to, equipment]`, where equipment is `h`, `d` or `g`. `MUS` holds the muscles, with `ex` listing exercise ids.
- **Drawings:** `images/ex/<id>.webp`, transparent line art in cream, showing the start and finish positions. To replace one, keep the same id and use a transparent WebP about 720×260.
- **3D body:** `js/body3d.js` draws a real anatomy model (`models/body.json`, about 2.8 MB: the gzipped model as one base64 string, loaded only when the visitor nears the section) with three.js (`js/vendor/`). Drag to turn it, tap a muscle to open its guide, and use the buttons to turn it around or see the whole body. `GROUPS` at the top of the file says which parts of the model belong to each muscle, and the camera angle and zoom for each.
- If a browser has no WebGL, or the model fails to load, the flat body map from `js/guide.js` is shown instead. Styles are under `/* Exercise guide */` in `css/style.css`.
- The 3D body is Z-Anatomy (based on BodyParts3D), as packed by bodyguide.tech, all CC BY-SA 4.0, recoloured for Roar. three.js is MIT.
- The drawings come from the Everkinetic project (github.com/everkinetic/data, CC BY-SA 4.0), recoloured for the dark theme. The credit line under the section is required by that licence, so keep it if you keep the drawings.

## Changing text
Open `index.html` in any text editor. Each section is marked with a comment such as `<!-- ============ 5. PRICING ============ -->`. Edit the words between the tags.
- **Two-tone headings:** the grey second half of a heading is wrapped in `<span class="m">…</span>`, for example `Flexible plans <span class="m">for every goal</span>`. Move the span to change which words are grey.
- **Counters:** change `data-count="27"` (the number) and `data-suffix="K+"` (what follows it).
- **Prices:** edit `<b>$25</b>` in each plan.
- **Email:** search for `hello@roar.fit` (it appears twice on one line).

## Changing colours
At the top of `css/style.css`:
```css
--bg:#0f1013;        /* page background */
--accent:#ff5a1f;    /* brand orange */
--accent-hi:#ff8443; /* top of orange gradients */
--accent-lo:#e2440f; /* bottom of orange gradients */
--ink3:#6e6e73;      /* grey used for the second half of headings */
```
The moving glow inside the hero card is `.aurora i:nth-child(…)`, and the orange pricing card is `.plan-hot`.

## Fonts
The page uses Apple's system font (SF Pro) on iPhone, iPad and Mac, and Geist from Google Fonts everywhere else. To change it, edit `--f` in `css/style.css` and the Google Fonts link in `index.html`.

## Glass
- `.glass` is the frosted panel used for the menu, plans, panels and pop-ups. `.glass-c` is the small capsule version.
- On Chrome and Edge, panels with `data-lg` in the HTML also bend what's behind them at their edges, like a real lens. This is done in the "Liquid glass refraction" block at the end of `js/main.js`. Safari and Firefox show the frosted blur instead. To turn the lens effect off on one panel, remove its `data-lg`.

## Replacing images
Put your file in `images/`, then change the matching `src="images/…"` in `index.html`. Each one is marked with a `<!-- REPLACE: … -->` comment. Use WebP or JPG for photos, and keep each under about 300 KB.

| File to replace | What to supply | Size |
|---|---|---|
| `hero-athlete.webp` | **Done: your athlete photo is in place.** To swap it later, use one person with the background removed (transparent PNG or WebP), cropped so the top of the image is the top of the hair, in warm orange light. | Portrait, about 860×1320 |
| `about-video.svg` | Wide shot of the gym interior, used as the video cover | 1600×800 |
| `service-personal.svg` | Coach Aravindh working one-on-one with a client (the 1:1 hybrid coaching card) | 800×1000 |
| `why-us.svg` | An athlete training (battle ropes, lifting and so on) | 1000×1100 |
| `videos/tour.mp4` | Your gym video for the "Watch video" buttons | 16:9 MP4 |

The avatars in the hero are coloured initials (JM, AK, SL). To use photos, replace each `<i style="--h:18">JM</i>` with `<i><img src="images/member1.jpg" alt=""></i>`.

To remove background from a photo, use remove.bg, Photoshop (Select Subject), or Preview/Photos on Mac or iPhone (touch and hold the subject, then copy).

If your new athlete image is a different shape, adjust its size in `css/style.css`:
- Desktop: `.athlete{ height:121% }`. Above 100% makes it rise further out of the card.
- Phone: inside `@media (max-width:700px)`, `.athlete{ top:-100px; height:490px; margin-left:-160px }`. The margin-left is minus half the image's displayed width.

## Map markers
Edit the `cities` list in `js/main.js`: `['City', latitude, longitude]`. Markers are placed automatically. Change "23+ countries" in `index.html`.

## Free-trial form
The form isn't connected to anything yet. To receive sign-ups, point it to a form service (Formspree, Netlify Forms, Basin) or your booking system:
1. Add `action="https://formspree.io/f/your-id" method="POST"` to the `<form id="trial-form">` tag.
2. Delete the "Free-trial form" block at the bottom of `js/main.js`.

## Motion
- Each section's heading, text and cards blur and rise into view one after another (`@keyframes rv` in `css/style.css`). Glass panels get a sweep of light as they appear.
- Buttons follow the mouse slightly, and the arrow nudges forward on hover.
- The hero responds to mouse movement and scrolling. On phones it tilts as the phone moves. iPhone asks for permission on the first tap; if it's refused, the hero still responds to scrolling.
- To change the strength of the effect, edit the `px` numbers in `.athlete`, `.bg-word` and `.chip` in `css/style.css`. To change the tilt, edit the `deg` values in `.stage`.
- Visitors who have reduced motion turned on see a still hero, and sections appear without animation.
