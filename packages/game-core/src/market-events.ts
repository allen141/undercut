import type { GoodId, Town } from './catalog.js';
import { seededRandom } from './random.js';
import type { WorldArticle } from './world-news.js';

const events = [
  {
    id: 'dry-fields', townId: 'meadow', relatedGood: 'grain',
    headline: 'Dry fields in Meadow',
    body: 'Meadow has half its usual grain stock today. Local grain demand rises 50%.',
    effects: [
      { type: 'townSupply', townId: 'meadow', goodId: 'grain', percent: -50 },
      { type: 'townDemand', townId: 'meadow', goodId: 'grain', percent: 50 },
    ],
  },
  {
    id: 'tea-fleet', townId: 'harbor', relatedGood: 'tea',
    headline: 'Tea fleet docks in Harbor',
    body: 'Harbor has 50% more tea today. Wholesale tea prices fall 20% across all towns.',
    effects: [
      { type: 'townSupply', townId: 'harbor', goodId: 'tea', percent: 50 },
      { type: 'globalPrice', goodId: 'tea', percent: -20 },
    ],
  },
  {
    id: 'forge-fair', townId: 'forge', relatedGood: 'cloth',
    headline: 'Forge prepares for the fair',
    body: 'Stallholders need awnings. Demand for cloth in Forge rises 40% today.',
    effects: [{ type: 'townDemand', townId: 'forge', goodId: 'cloth', percent: 40 }],
  },
  {
    id: 'blocked-pass', townId: 'forge', relatedGood: 'iron',
    headline: 'Rockfall blocks the pass',
    body: 'Forge has half its usual iron stock today. Wholesale iron prices rise 25% everywhere.',
    effects: [
      { type: 'townSupply', townId: 'forge', goodId: 'iron', percent: -50 },
      { type: 'globalPrice', goodId: 'iron', percent: 25 },
    ],
  },
] satisfies Pick<WorldArticle, 'id' | 'townId' | 'relatedGood' | 'headline' | 'body' | 'effects'>[];

// Alternate event days with ordinary trading days. Keep this draw independent of vendor and customer rolls.
export function marketEvent(seed: number, day: number): WorldArticle | undefined {
  if (day % 2 !== 0) return undefined;
  const draw = seededRandom(seed ^ Math.imul(day, 0x85ebca6b))();
  const event = events[Math.floor(draw * events.length)];
  return {
    ...event, effects: event.effects.map(effect => ({ ...effect })),
    id: `${event.id}-${day}`, occurredOn: day, expiresOn: day,
    category: 'world', source: 'The Wandering Gazette',
  };
}

export function marketMultiplier(event: WorldArticle | null | undefined, type: 'globalPrice' | 'townSupply' | 'townDemand',
  goodId: GoodId, townId?: string) {
  const effect = event?.effects.find(item => item.type === type && item.goodId === goodId
    && (item.type === 'globalPrice' || item.townId === townId));
  return effect && 'percent' in effect ? 1 + effect.percent / 100 : 1;
}

export function marketTown(town: Town, event?: WorldArticle): Town {
  if (!event || event.townId !== town.id || !event.relatedGood) return town;
  const good = event.relatedGood;
  const demand = town.demand[good] * marketMultiplier(event, 'townDemand', good, town.id);
  return { ...town, demand: { ...town.demand, [good]: demand } };
}
