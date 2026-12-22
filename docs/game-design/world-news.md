# World news and market outlook

## Morning newspaper

Every campaign day starts with **The Wandering Gazette** over the shop scene. The issue has a short world dispatch, a trade or previous-day town report, and a market outlook for all six goods. Once the player chooses **Choose today's town**, the newspaper yields to the Route Atlas. The player can reopen the atlas or the newspaper without changing campaign state.

The opening issue appears on day one. Later issues include a report derived from yesterday's recorded town and sales, so the paper reflects the player's world history without changing simulation rules.

## Data and repeatability

`newspaperForDay(seed, day, history)` returns typed articles and market outlook rows. The issue is derived from the campaign seed, day, deterministic vendor quotes, and recorded daily results. It does not need a separate save record: reopening or refreshing the same day reconstructs the same issue.

## Market events

Day one opens with ordinary markets. Each even day starts a seeded event. The Gazette announces the affected town and goods before travel. If the player meets the local need on the first day, the closing report and following Gazette report the recovery. Otherwise the event continues through the following day and expires at closing. The same event can recur.

To resolve a shortage or the Forge fair, sell at least one more unit of the affected good to local customers than you buy from that town’s vendors that day. Bring stock from a previous day to do this. To clear Harbor’s tea surplus, buy at least two more units of tea than you sell in Harbor. Trading elsewhere changes that town’s market but cannot resolve the event.

| Dispatch | Market effect for the day |
| --- | --- |
| Dry fields in Meadow | Meadow grain stock falls 50% and local grain demand rises 50%. |
| Tea fleet docks in Harbor | Harbor tea stock rises 50% and wholesale tea prices fall 20% everywhere. |
| Forge prepares for the fair | Forge cloth demand rises 40%. |
| Rockfall blocks the pass | Forge iron stock falls 50% and wholesale iron prices rise 25% everywhere. |

Stock and wholesale prices round to whole units with a minimum of one. Vendor discounts apply after the price adjustment. Demand affects the customer selection weights and budget ranges shown in the Route Atlas. The server records the dispatch and market snapshot when the player picks a town. The ledger retains the headline and report even if the player traveled elsewhere. Existing visits without a saved dispatch keep ordinary demand and their saved offers.

## Persistent local markets

The game tracks each good independently in each town. At closing, retain 60% of the previous local adjustment, rounding toward zero. Each unit purchased from vendors adds six percentage points of scarcity. Each completed customer sale subtracts six, including negotiated sales. Limit the total to 30% in either direction. The adjustment decays even when the merchant visits another town.

For example, buying five grain in Meadow and selling two leaves a net withdrawal of three. Tomorrow, Meadow has 18% less grain stock, 18% higher wholesale grain prices and 18% higher grain demand before rounding. Without further trades the adjustment falls to 10%, then 6%, 3%, 1% and zero. A surplus reverses these effects. Event multipliers apply separately.

The Route Atlas marks scarcity with ↑ and surplus with ↓. The Markets page in the ledger records the next day's local adjustments for each visit. Saved market history also feeds the town price charts and Gazette averages.

## Prices and projections

The paper's current global price is the average of regular wholesale quotes across the towns and vendors, before reputation discounts. The change compares the previous day's global average. The projected value is a deterministic, damped continuation of recent movement with small uncertainty. It is a forecast, not a promise or an input to today's vendor quote generation.

Display current value, today's movement, projected value, and projected movement together. Use arrows and signed changes as well as color so the outlook stays readable on phones and for color-blind players. Keep the label **Global average** visible to distinguish the paper's market-wide view from the town-specific wholesale quotes in the Route Atlas.

## Future event growth

Events triggered by accumulated scarcity and story flags remain future work. Keep resolution in the game core and archive the resolved effects with each visit.
