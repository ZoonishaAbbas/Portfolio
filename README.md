# AI Engineer Portfolio

A responsive, single-page portfolio website built with plain HTML, CSS and JavaScript. No build step or package installation is required.

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a browser.

For a local development server, run this in the project folder:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Add your profile photo
Add your chosen portrait image to this folder and name it `profile.jpg`. The photo area on the homepage will display it automatically. If you do not add a photo yet, a clear placeholder will appear.

## Before publishing — important edits
Search the files for these placeholders and replace them:
- `YOUR_EMAIL@example.com` in `index.html`
- `https://github.com/` with your actual GitHub profile and each project's repository URL
- `https://www.linkedin.com/` with your LinkedIn profile URL
- Update any project descriptions or technologies that don't exactly match your implementation.
- Add a real project demo or screenshots where available.
- Confirm that the experience dates, education and CGPA are accurate.

The project cards currently use illustrative CSS artwork, not screenshots of the actual applications. Do not present them as product screenshots.

## Deploy with GitHub Pages
1. Create a GitHub repository, for example `ai-engineer-portfolio`.
2. Upload `index.html`, `styles.css`, `script.js` and `README.md` to the repository root.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for the published URL shown in the Pages section.

## Deploy with Netlify
1. Open Netlify and sign in.
2. Choose **Add new site → Deploy manually**.
3. Drag the extracted project folder into the upload area.
4. Netlify will publish it and provide a live URL.

## Notes
- This is a static website; no backend or environment variables are needed.
- Google Fonts load from the internet. System fallback fonts are included.
- The contact button opens the visitor's email app after you replace the placeholder email.
