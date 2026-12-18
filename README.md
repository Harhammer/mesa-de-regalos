# Mesa de regalos · Diana & Frederik

Gift registry for our wedding in Morelia (22 May 2027). Guests pick a gift, send its value, and we buy it in Germany.

- `index.html`: the page. Items, prices and payment details live in `CONFIG` at the top of the script.
- `apps-script.gs`: Google Apps Script backend that records gifts in a Google Sheet. Without `CONFIG.apiUrl` the page runs in demo mode (gifts stored in the browser only).

Hosted with GitHub Pages (Settings → Pages → Branch `main`).
