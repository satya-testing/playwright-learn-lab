# Hosting PW Learn Lab for free

A static site: HTML, CSS, JS and JSON. No build step, no server, no sign-in needed to view it.
Pick ONE option below.

## Option A: GitHub Pages (recommended, link never expires)
1. Create a public repo (e.g. `pw-learn-lab`) and upload everything in this folder, including the
   hidden `.github` folder and `.nojekyll` (drag-and-drop in the GitHub web UI works).
2. Repo > Settings > Pages > Source: **GitHub Actions**. (The included workflow deploys on every push to `main`.)
3. Wait about a minute. Your link: `https://<username>.github.io/pw-learn-lab/`

No Actions? Use Source: "Deploy from a branch", branch `main`, folder `/ (root)`.

## Option B: Netlify Drop (fastest, 1 minute)
1. Open https://app.netlify.com/drop
2. Drag this whole folder onto the page.
3. You get a link like `https://random-name.netlify.app`. Sign in to Netlify to keep it permanently and rename it.

## Option C: Cloudflare Pages / Vercel
Push to GitHub, "Import project", framework preset **None**, build command empty, output directory `/`.

## What works off Claude
Works the same: all lessons, the IDE, the practice apps, runnable complete code, Learn by typing,
challenges, interview prep, the welcome page, progress (saved in each visitor's own browser),
Copy prompt, and Excel/CSV export (downloads from the browser).

Differs off Claude:
- Narration uses the visitor's own browser voices (on Apple devices these are Apple's Siri-quality voices). The Claude voices are not offered.
- The AI test case generator can't call Claude, so Generate shows a friendly message instead. Use **Copy prompt** and paste into ChatGPT, Claude or Gemini, then paste the result back.
- Progress does not sync across devices.

For all of the above to work, share the Claude artifact link instead (it keeps AI generation, Claude voices and sync).

## Notes
- Needs internet at runtime: Monaco editor and Excel export load from cdnjs; fonts from Google Fonts.
- Change the author name, photo or LinkedIn link in `js/config.js`.
- To update later: edit files, re-upload (Netlify Drop) or push (GitHub Pages).
