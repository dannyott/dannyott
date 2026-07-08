# Daniel Ott — Portfolio

Personal engineering portfolio, built as plain HTML/CSS/JS with an "engineering blueprint" design system — grid-paper backgrounds, dimension-line dividers, and a SolidWorks-style title-block footer. No frameworks, no build step, no external requests (fonts are self-hosted).

## Structure

```
index.html                      Landing page (hero, about, project cards, press)
projects/
  morphing-nose-cone.html       PRJ-001 — ISEF flagship project
  ncd-technologies.html         PRJ-002
  tvc-rockets.html              PRJ-003
  high-speed-3d-printing.html   PRJ-004 (in progress)
  lathe-restoration.html        PRJ-005 (in progress)
  _template.html                Copy this to add a new project
css/style.css                   The entire design system (tokens at the top)
js/main.js                      Theme toggle, scroll reveals, lightbox
assets/fonts/                   Self-hosted Space Grotesk + JetBrains Mono
assets/img|video|docs/          Your media goes here (see below)
design-system/                  Persisted ui-ux-pro-max design rules
```

## Previewing locally

Open `index.html` directly in a browser, or run a local server:

```
python -m http.server 8000
```

then visit http://localhost:8000.

### Media guidelines (for fast loading)

- **Images** → WebP, ~1600px wide max, target under ~300 KB. Add
  `loading="lazy"` plus real `width`/`height` attributes, and `class="zoomable"`
  if it should open in the lightbox.
- **Videos** → H.264 MP4 re-encoded for web (target < 5 MB for short clips),
  with a `poster` image and `preload="none"`. **Always strip metadata** —
  phone videos routinely embed GPS coordinates (`-map_metadata -1` removes
  them along with device make/model and timestamps):
  `ffmpeg -i input.mp4 -vf scale=1280:720 -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -map_metadata -1 -movflags +faststart out.mp4`
  Extract a poster frame with `ffmpeg -ss 1 -i out.mp4 -frames:v 1 -q:v 80 poster.webp`.
- **Square / collage images** (e.g. a multi-photo composite from Adobe
  Express) — add `class="collage"` to the `<figure>` so it's capped to a
  comfortable width and centered instead of stretching a 1:1 image to the
  full section width (which would make it as tall as the section is wide).
  Skip the class if the image already sits inside a `.media-row` — that
  grid already constrains its width. See any `figure class="reveal collage"`
  in the project pages for the pattern.
- **PDFs** → compress large ones (the 13.5 MB poster especially) and link them
  with a `doc-link` rather than embedding. For a scrollable page preview
  (like the CFD data / drawings on the nose cone page), render pages to WebP
  with `pip install pymupdf`, then in Python:
  `fitz.open("doc.pdf")` → per page `page.get_pixmap(matrix=fitz.Matrix(z, z))`
  with `z = 1100 / page.rect.width` → `pix.pil_save("page-01.webp", quality=70)`,
  and copy a `.pdf-preview` block from `projects/morphing-nose-cone.html`.
- **Crop controls (any image/video)** — every `img`/`video` inside a
  `.media-frame` or `.card-media` accepts inline dials, e.g.
  `style="--crop-y: 30%; --crop-zoom: 1.2"`:
  - `--crop-y` — `0%` = top … `50%` = center … `100%` = bottom
  - `--crop-x` — `0%` = left … `50%` = center … `100%` = right
  - `--crop-zoom` — `1` = no zoom, `1.3` = 30% zoomed in
  Position dials only bite when the media overflows its box: give the element
  an aspect ratio (`class="ar-16x9"` or `style="aspect-ratio: 16 / 9"`) or a
  zoom above 1. Avoid zoom on videos with visible player controls — it scales
  the control bar too. (The hero portrait keeps its own `--portrait-*` dials.)
- **Source files** — keep full-resolution originals in `assets/img/heavy/`;
  the whole folder is gitignored, so raw phone photos/videos (and whatever
  metadata they carry) never reach GitHub — only the optimized, stripped
  versions in `assets/img|video|docs/` deploy.

### Security checklist before adding new media

1. Drop raw uploads straight into `assets/img/heavy/` (gitignored) — never
   commit an unprocessed original.
2. Re-encode videos with `-map_metadata -1` (see above) to strip GPS/location.
3. Save images through Pillow/WebP rather than copying them — a plain
   `im.save(..., "WEBP")` does not carry EXIF/GPS forward.
4. For PDFs, scrub metadata explicitly before compressing:
   `doc.set_metadata({}); doc.del_xml_metadata()` (PyMuPDF) before `doc.save(...)`.
5. Before committing, spot-check: `ffprobe -show_entries format_tags file.mp4`
   should show no `location`/`com.apple.quicktime.location.*` tags, and
   `python -c "from PIL import Image; print(Image.open('f.webp').getexif())"`
   should be empty.

## Adding a new project

1. Copy `projects/_template.html` and follow the checklist in its top comment.
2. Add a card to the `#projects` grid in `index.html` (copy an existing card).
3. Update prev/next links on the neighboring project pages, and the
   "Sheet X of Y" counts in the footers.

## Deploying to GitHub Pages

1. Push to GitHub.
2. Repo → Settings → Pages → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. The site appears at `https://<username>.github.io/portfolio/`.

The `.nojekyll` file tells Pages to serve files as-is (no Jekyll processing).
