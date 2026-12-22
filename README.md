# The Crooked Ledger

A mobile-first trading prototype. The first day opens in Cinderwick with three stocked tables and 300 crowns. A full day lasts four minutes at normal speed. The clock pauses in menus and when the page is hidden.

## Playing

- Tap a price or display to set the quantity for sale. The rest stays reserved. Match price uses the local retail value. Raising prices increases the potential profit on each sale and lowers the chance of a purchase.
- Use Trade to order goods. Both reserves and displayed items count toward the 60 spaces. Stock shows your reserves.
- Customers select stocked displays, decide whether to buy and carry their purchase to the till. Unsold goods travel with you. A sale locks in the price and cost at pickup, then pays at checkout. Closing and reloading settle outstanding baskets.
- Tap Shop open to finish early. Select a town after closing. Restock and reprice before pressing Open shop. Visit Ledger to compare past prices and review the last 20 daily profits.
- Try carrying spare heatstones to Highvault. Demand weakens after repeated sales of a product and recovers over time.
- The settings cog controls sound and starts a fresh game after confirmation. Progress is automatic in local browser storage. The game has no server-side account or sync.

## Development

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Run `npm run build` to check TypeScript and build the static site under `dist`. Serve the resulting directory from the root of a web server.

Run `npm test` for market rules. With Chromium available at /usr/bin/chromium or CHROME_PATH and the app running at localhost port 3000, run `npm run check` for headless browser tests. The automated tests use fresh browser contexts.

The simulation is in src/market.ts. The painted shop, illustrated sprite paths and two responsive layouts are in src/scene.ts. The controls, clock and persisted state are in src/main.ts. The runtime uses layered WebP artwork, HTML, CSS, Web Audio and TypeScript. The game works with the included assets and locally bundled fonts. No image-generation service is used at runtime.

## Prototype scope

Six trade goods and four customer illustrations are available. The shop is fixed, with illustrated figures moving along preset routes. The world map is a destination list with painted panoramas. The prototype has no construction system, staff, quests or long-term progression beyond money, stock and market history. Prices and demand are initial tuning values.
