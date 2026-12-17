# The Secret Trails

*Every place leaves a story.* A personal travel archive: destinations visited, experiences lived, and practical travel tips with tick-off checklists.

A static site (HTML, CSS, vanilla JavaScript, JSON). No build step, no backend, works on GitHub Pages. Content lives in `data/`.

## Run locally
Pages load JSON with `fetch`, so use a local server (not double-click):

    python3 -m http.server 8000      # then open http://localhost:8000

## Structure
    index.html  destinations.html  destination.html?id=…
    experiences.html (and ?id=…)   travel-tips.html  guide.html?id=…  about.html
    data/destinations.json  experiences.json  travel-tips.json
    data/needs-confirmation.json   (items from the Life Goals page to confirm; not shown on the site)
    css/site.css  js/*.js  images/  tools/generate-sitemap.py

## Adding content
All examples edit the JSON files. Keep commas and quotes valid (paste into any JSON validator if unsure). `id` values are lowercase-with-hyphens, unique, and used in links.

### 1. Add a new destination
Copy an object in `data/destinations.json` → `destinations`, change every field. Fields: `id, name, country, region, regionType, type, location, intro, about, attractions[], places[], photos[], visited{when,note}, ourExperience, facts[], bestTime, travelInfo[], featured, added`. Set `featured: true` to show it on the homepage.

### 2. Add a new country or state
There is no separate list: a destination's `country` and `region` create the group automatically. Adding a destination with `"country": "Japan", "region": "Kyoto"` creates the Japan group. For India, set `"country": "India"`, `"region": "Goa"` and `"regionType": "State"` or `"Union Territory"`.

### 3. Add a new attraction
Either add it to an existing destination's `attractions` list, or add a destination of its own with `"type": "Attraction"` and the same `region` as its parent.

### 4. Add a travel experience
Copy an object in `data/experiences.json` → `experiences`. `categories` uses ids from the `categories` list at the top (e.g. `adventure`, `rail-journeys`). `relatedDestinations` lists destination `id`s. Experiences can belong to several categories.

### 5. Add photographs
1. Resize photos to about 1600px wide (JPEG, under ~400 KB) and put them in `images/destinations/<id>/`.
2. Add to the destination's `photos` (works the same in experiences):

        "photos": [
          { "src": "images/destinations/sikkim/rafting.jpg", "alt": "Rafting on the Teesta", "caption": "Rapids", "date": "2007" }
        ]
The first photo becomes the card image. Images are lazy-loaded and open in a lightbox.

### 6. Add a travel tip or checklist
Copy a guide in `data/travel-tips.json` → `guides`. Use `checklist` (sections of tick-off items) and/or `tips` (bullets). `group` is one of `packing, essentials, preparation, special, habits`. Set `officialCheck: true` to show the "check official guidance" note. Ticks are saved in the visitor's browser (localStorage) with a Reset button; the same component (`TST.checklist`) is reused by every guide.

### 7. Add personal memories
In a destination, fill `ourExperience` with your text. In an experience, fill `notes`. Empty values show a "will be added" placeholder.

## Before publishing
- Review `data/needs-confirmation.json` and fix the items there (missing years, unclear wording). Entries with `needsConfirmation` in the data files are the same items; delete those two fields once confirmed.
- Replace `images/hero.jpg` (a generic stock landscape, not from your travels) with your own.
- `images/legacy-stock/` holds the old stock photos. They are not your journey photos; delete when done.
- Regenerate `sitemap.xml` after adding content: `python3 tools/generate-sitemap.py`.

## Deployment (GitHub Pages)
All paths are relative, `.nojekyll` is present and `CNAME` is kept. Publish from the branch/root you already use (Settings → Pages). The old Jekyll theme, agency pages and stories were removed on this branch; they remain in git history on `master`.

General travel advice on this site is not a substitute for current official guidance on visas, entry, health and safety.
