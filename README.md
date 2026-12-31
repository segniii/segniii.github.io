# Segni Eba Deressa

Portfolio of posters, interactive maps and code about cities and real-world
issues: [ebascanvas.com](https://ebascanvas.com)

A plain HTML site hosted on GitHub Pages. Every change to `main` goes live.

## Adding your work

Edit **`content.js`**. It holds the about text, skills, posters, maps, repos,
LinkedIn address and art, with
instructions beside each. A placeholder turns into the real thing once you fill
it in. To switch on the Art button, change `artOpen: false` to `artOpen: true`.

**This repository is public.** Anyone can open every file in it, including the
data inside an exported map. Keep sensitive code and data out.

File names are case-sensitive: `poster.jpg` and `poster.JPG` are different files.

| Path | What it is |
| --- | --- |
| `content.js` | Everything you add: the file to edit |
| `posters/`, `maps/` | Your poster pictures, PDFs and exported maps |
| `index.html` | The page and its fixed text |
| `css/style.css` | How it looks |
| `js/city.js` | The 3D city behind the page, which follows the pointer |
| `data/city.bin` | Building positions and heights for the 3D city |
| `js/scroll.js`, `js/lenis/` | Smooth scrolling and the spinning project cards |
| `js/main.js` | Builds the sections from `content.js`, and sends the contact form |
| `images/` | Satellite picture, still picture for browsers without 3D, and artwork |
| `fonts/` | The font, with its license |
| `CNAME` | Connects the site to ebascanvas.com. Do not delete it |

The contact form is delivered by [Web3Forms](https://web3forms.com). The access key
in `index.html` is meant to be public and doesn't reveal the address it delivers to.

## The 3D city

Central Addis Ababa, within about 2.3 km of the financial district, plus taller
buildings a little further out. Outlines come from Overture Maps (release
2026-12-16.0), simplified to boxes. Heights are 2023 estimates from Google Open
Buildings 2.5D Temporal, with mapped heights or floor counts where they are
greater. They are drawn 1.35 times taller than life; the figures on the page are
not. The ground is a Sentinel-2 image from 3 December 2025.

## License

The code is under the MIT License. The artwork, posters, maps and writing are all
rights reserved. See [LICENSE.md](LICENSE.md).
