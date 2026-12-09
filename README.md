# KisanSetu – Transparent Market for Farmers

**Hack2Skill hackathon project.** Farmers rarely see how the price they get compares with what shoppers pay. KisanSetu shows it.

## Features
1. **Price board** – MSP, mandi and retail price side by side, with the farmer's share of the retail price.
2. **Price breakdown** – enter your crop, quantity and price. A bar shows how much goes to transport, mandi commission, wholesaler and retailer. It warns if you are below MSP and shows what you would earn selling direct.
3. **Farmer listings** – farmers post produce. Each listing gets a *Below market / Fair price / Above market* badge.
4. **Deal ledger** – every recorded deal is public and hash-chained to the previous one. "Check ledger" detects any edited record.

## Run it
No install needed. Download the folder and double-click `index.html`.

### Host free on GitHub Pages
1. Create a new repository on GitHub and upload `index.html`, `style.css`, `script.js`, `README.md`.
2. Go to **Settings → Pages**.
3. Under **Branch**, choose `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.

## Tech
Plain HTML, CSS and JavaScript. No libraries, no backend, no build step. Data is saved in the browser's `localStorage`.

## Limits and next steps
- Prices are sample data. Next step: load live rates from the Agmarknet / data.gov.in API.
- The split of the price gap (12/18/30/40%) is an assumption. Replace it with surveyed margins.
- The ledger runs in one browser. A real version would use a shared database or blockchain.
- Add Marathi and Hindi language options and voice input for farmers.

## Team
Vaishnavi Rathod, DY Patil, Pune
