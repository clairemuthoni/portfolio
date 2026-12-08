# Claire Muthoni: portfolio

A one-page site in plain HTML, CSS and JavaScript. There is nothing to install or build: open `index.html` in a browser, or upload the folder to any static host.

## Before you publish

**Text.** Search `index.html` for `[` to find every placeholder: about me, email, phone, location. Also replace:

- `you@example.com` (4 places: the visible address and three `mailto:` links)
- `tel:+000000000000`

**Files.** Save each file under this exact name and it replaces its placeholder:

| File | Shows in | Suggested size |
| --- | --- | --- |
| `images/portrait.jpg` | Landing | 1200 × 1600, portrait |
| `images/case-1.jpg` (PPAK), `images/case-2.jpg` (GlobalHunt) | Case studies | 1800 × 1000, main content in the middle (edges may be cropped) |
| `images/about.jpg` | About me | 1600 × 1600 |
| `images/cv-preview.jpg` | My CV | 1200 × 1500, top of the CV |
| `cv/claire-muthoni-cv.pdf` | Both CV buttons | currently a placeholder PDF |

To add or remove a case study, copy or delete an `<article class="case">` block. The buttons and the "1 of 2" count update themselves.

## Changing the look

Colours, spacing and easing curves are the variables at the top of `styles.css`.

Font: Mona Sans, under the SIL Open Font License (`fonts/LICENSE.txt`).
