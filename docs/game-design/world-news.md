# World news and market outlook

## Morning newspaper

Every campaign day starts with **The Wandering Gazette** over the shop scene. The issue has a short world dispatch, a trade or previous-day town report, and a market outlook for all six goods. Once the player chooses **Choose today's town**, the newspaper yields to the Route Atlas. The player can reopen the atlas or the newspaper without changing campaign state.

The opening issue appears on day one. Later issues include a report derived from yesterday's recorded town and sales, so the paper reflects the player's world history without changing simulation rules.

## Data and repeatability

`newspaperForDay(seed, day, history)` returns typed articles and market outlook rows. The issue is derived from the campaign seed, day, deterministic vendor quotes, and recorded daily results. It does not need a separate save record: reopening or refreshing the same day reconstructs the same issue.

## Market events

Day one and other odd days use ordinary markets. On even days the campaign seed and day select one dispatch that expires at closing. The same event can recur. The Gazette announces it before the player picks a destination.

| Dispatch | Market effect for the day |
| --- | --- |
| Dry fields in Meadow | Meadow grain stock falls 50% and local grain demand rises 50%. |
| Tea fleet docks in Harbor | Harbor tea stock rises 50% and wholesale tea prices fall 20% everywhere. |
| Forge prepares for the fair | Forge cloth demand rises 40%. |
| Rockfall blocks the pass | Forge iron stock falls 50% and wholesale iron prices rise 25% everywhere. |

Stock and wholesale prices round to whole units with a minimum of one. Vendor discounts apply after the price adjustment. Demand affects the customer selection weights and budget ranges shown in the Route Atlas. The server records the dispatch and market snapshot when the player picks a town. The ledger retains the headline and report even if the player traveled elsewhere. Existing visits without a saved dispatch keep ordinary demand and their saved offers.

## Prices and projections

The paper's current global price is the average of regular wholesale quotes across the towns and vendors, before reputation discounts. The change compares the previous day's global average. The projected value is a deterministic, damped continuation of recent movement with small uncertainty. It is a forecast, not a promise or an input to today's vendor quote generation.

Display current value, today's movement, projected value, and projected movement together. Use arrows and signed changes as well as color so the outlook stays readable on phones and for color-blind players. Keep the label **Global average** visible to distinguish the paper's market-wide view from the town-specific wholesale quotes in the Route Atlas.

## Future event growth

Multi-day effects, events triggered by player trades, and story flags remain future work. Keep resolution in the game core and archive the resolved effects with each visit.
