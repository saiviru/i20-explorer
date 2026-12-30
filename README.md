# i20 explorer

Interactive 3D parts explorer for a 2021 Hyundai i20 N Line N8 DCT. Tap a part to see what it does, open the doors and bonnet, or drive it.

Unofficial, with simplified styling. Not affiliated with Hyundai.

## Files

- `site/index.html` – landing page with two buttons
- `site/listing/` – listing details and photos
- `site/model/` – the 3D explorer. Plain HTML and JavaScript, no build step.
  - `parts.js` – names and descriptions
  - `car.js` – the 3D model
  - `app.js` – views, controls and the driving simulation
- `deploy.sh` – copies the site and adds one nginx site
- `nginx.conf.template` – the nginx config it uses

## Run locally

```
python3 -m http.server 8000 -d site
```

## Update the server

```
cd /opt/i20-explorer && git pull && sudo bash deploy.sh car.saiviru.in
```

three.js r128 is included under its MIT licence (`site/vendor/LICENSE`).
