# Framework Collective website

A portable, static, responsive multi-page site. There are no npm packages, build commands, API keys, database, or backend required.

## Included pages
- Home — services, featured portfolio decks, latest news.
- Portfolio — Discord bot fan and website deck, clickable project details.
- Foundation — editable principles and organizational cards.
- Talent — editable player and creator rosters.
- Partnerships — three banner sections with hover/touch details and Coming soon slots.
- News — editable articles, cover images, playable videos.
- Contact — native Formspree form and email.
- Admin — editable settings, uploadable media and portable content.js.

## Preview locally
Open a terminal in the extracted folder and run:
```
python -m http.server 8000
```
On Windows, if Python is installed through the launcher, use `py -m http.server 8000`. Open http://localhost:8000. Using HTTP is recommended for browser draft storage. Directly opening index.html may restrict local storage.

## Host on Cloudflare Pages or GitHub Pages
1. Extract the ZIP.
2. Create a GitHub repository. Upload all files **inside** the extracted folder into the repository root, including the entire assets folder.
3. For Cloudflare Pages, connect that repository, choose no framework/build command, and set the output directory to the repository root (e.g. `.`). Deploy.
4. Alternatively, enable GitHub Pages from the repository's selected branch/root. The links use relative paths, so a project subdirectory also works.
5. Test the contact form on the hosted site; follow any verification prompts from your own Formspree project.

## Admin editor
Open `admin.html` or use the Admin portal link in the footer. Editing code: **124356**.

The admin code is a **client-side convenience gate, not secure authentication**. Anybody inspecting the source can find or bypass it. It grants no ability to change the hosted repository. Do not use the site to store private credentials or sensitive information. For real server-side publishing authentication, use an authenticated backend or Git repository access.

1. Select the section you want to edit. Add or delete cards; use up/down arrows to reorder them.
2. For any image or video field, select a local file or paste a hosted URL. Uploaded images and videos are embedded as data URLs in your exported content.js. The per-file upload limit is 25 MB. Prefer hosted MP4/WebM URLs for longer videos, as embedded uploads make content.js larger.
3. **Save local draft** stores the draft in IndexedDB on this browser and displays it across the site's pages. This does not change the public version.
4. Click **Download content.js**, replace the repository's existing content.js, then commit the change. Your hosting provider will deploy the update. Backup the old file before replacing it.
5. To move to another device, use **Import content.js** and select the exported file (or a JSON file with the same schema), then save a draft. Keep the original assets folder for bundled imagery and video. Embedded uploads travel with content.js.
6. After deployment, **Clear local draft** to see the new published content. This removes only local browser changes.
7. Add valid Discord invite links in each bot, website and partner entry. No invite URLs were provided, so the default is an honest "Discord link coming soon" placeholder.
8. Add player/creator entries under Talent; the site ships without invented roster names. Add additional websites as you complete them.

The Formspree endpoint is https://formspree.io/f/xoewbezb and the contact address is frameworkgg@outlook.com.

## Notes
- Motion respects the operating system's reduced-motion setting. Touch devices have visible project selectors and partner details.
- Supported upload types: PNG, JPEG, GIF, WebP, AVIF, BMP, MP4, WebM, Ogg and QuickTime (browser support varies for video codecs).
- Use a direct video URL rather than a YouTube watch-page URL. Links to external articles/videos may be placed in the Read more URL field.
- This release uses the supplied Framework banner/logo and bot/website screenshots, plus the original Framework introduction video.

## If your Cloudflare deployment opens as a blank page
This fixed edition places index.html at the ZIP root and includes pre-rendered HTML on every page. The JS renders published content first and only then loads any local draft, with a timeout. For GitHub-connected Pages, set the production branch to your actual branch (typically main), framework preset None, build command exit 0, output directory . and root directory blank if index.html is at the GitHub repository root. Commit all the extracted files (including fallback.js). Redeploy and try the production *.pages.dev URL before testing the custom domain. Hard refresh to clear cached older assets.
