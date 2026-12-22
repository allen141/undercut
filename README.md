# The Crooked Ledger · Phase 2

Run a travelling shop across five towns. The first day opens in Cinderwick with 300 crowns and three stocked tables. A full trading day lasts four minutes at normal speed. Menus and hidden tabs pause the clock. The settings cog controls sound and lets you reset your shop.

## Sound

Tap the shop or the sound prompt to start playback. Browsers require a gesture on each fresh load. Settings → Game audio toggles all sound. Adjust Music, Harbour and Shop effects independently. The mix and previous mute preference are saved locally. Switching tabs suspends playback.

The score “The Ferryman’s Key”, the waterfront loop and the 13 short cues are bundled in public/audio. The shop plays each industrial sound on its own schedule. Highvault has crystal chimes, Gloamford has looms, Thornmere has bubbling brews, Mirehaven has harbour bells and Cinderwick has hammer blows. The audio assets are prebuilt. To render them again from scratch, run `python3 sound/render.py` with NumPy, SciPy and FFmpeg installed. The playback code is in src/audio.ts. The control tests use simulated Web Audio.

## The waterfront

Tap the canal to leave ripples and scatter gulls. Look for a delivery cart carrying your latest purchase after you close Trade. Dock workers wave as the cart passes. A sale briefly lights up the local landmark. These effects leave the shop economy unchanged.

The five towns have their own animated landmarks, weather and evening light. The harbour pauses with the game and respects the device’s reduced motion preference. Turn it off in Settings → Harbour motion. This choice is saved locally.

## First route

Read the Gazette, then order Cinderwick heatstones in Trade. Open Stock, tap Heatstone under All inventory and lock some for the next town. Tap Shop open to finish early, pick Highvault on the map and travel. Release the heatstones in Stock, select a display and tap Fill table and Match price. Apply your changes, then open the shop.

## Trade and discovery

- Each town has five specialties. Read the Gazette for news affecting prices and supply. Ledger → Prices shows your last observed retail values. Select an item and town to plot up to 12 visits. Quotes are marked stale after three days.
- Stock and Trade can filter by origin and sort by profit per space. In Stock, projected profit uses your weighted average acquisition cost. Trade uses the current wholesale price. Auto restock replaces each item taken while unlocked stock lasts.
- Customers pay at checkout. Prices lock at pickup. Early closing and reload settle outstanding baskets. History keeps up to 90 days. Profit deducts the cost of sold items and operating fees. Purchases affect cash immediately. Upgrades, borrowing and loan payments are outside operating profit.
- Local sales earn up to 12% off wholesale. Upkeep is 8 crowns a day. Changing towns costs 5 crowns. Stock upgrades expand capacity from 60 to 160.
- Estate holds the previous owner's story. Sell a specialty of each of the five towns in a different town and pay the inherited debt of 600 crowns. There is no deadline. After the final letter you can keep trading. Emergency credit provides 100 crowns for 105 owed. Any unpaid upkeep joins your credit balance.
- Automatic local browser saves keep the existing demo save key. The upgrade preserves demo cash, stock, selling prices, location and day. Earlier totals remain in History, though detailed receipts for past demo days are unavailable. Hosted and offline copies use separate saves.

## Development

Use Node.js 24. Run `npm ci`, then `npm run dev`. Run `npm test` for market rules and harbour rendering tests and `npm run build` for TypeScript and production assets. Run `npm run integration` after building to exercise the bundled game in an emulated DOM. Serve dist at the web root. The optional Playwright scripts use a local Chromium and local test server.

The economy and save migration live in src/market.ts. The shop, responsive sprite positions and customer paths live in src/scene.ts. The waterfront renderer lives in src/waterfront.ts and its event handling in src/harbour.ts. The interface and clock are in src/main.ts. All art, fonts and sound effects run locally. The illustrated shop uses preset movement paths. Free furniture placement and staff are outside this phase.
