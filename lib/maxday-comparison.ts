// MaxDay rate card supplied December 4, 2026. Store quoted USD as integer cents.
import { rates, type Rate } from './competitor-rates';

type Card = {
  model: string;
  key: string;
  media: 'Video' | 'Image';
  cents: number;
  resolution?: string;
};
const video = (
  model: string,
  key: string,
  cents: number,
  resolution?: string,
): Card => ({ model, key, cents, media: 'Video', resolution });
const image = (model: string, key: string, cents: number): Card => ({
  model,
  key,
  cents,
  media: 'Image',
});

export const rateCard: Card[] = [
  video('Seedance 2.5', 'Seedance 2.5', 134),
  video('Seedance 2', 'Seedance 2.0', 80),
  video('Seedance 2 Mini', 'Seedance 2.0 Mini', 40),
  video('Seedance 2 Fast', 'Seedance 2.0 Fast', 65),
  video('Wan 3.0', 'Wan 3.0', 56),
  video('Wan 2.7', 'Wan 2.7', 244, '720p'),
  video('MiniMax H3', 'MiniMax H3', 146, '2K'),
  video('Kling O3', 'Kling O3', 164),
  image('GPT Image 2', 'GPT Image 2', 2),
  image('Nano Banana Pro', 'Nano Banana Pro', 28),
  image('Nano Banana 2', 'Nano Banana 2', 14),
  image('Nano Banana', 'Nano Banana', 8),
  image('GPT Image 2.5 Sunburst', 'GPT 2.5 Sunburst', 2),
  image('GPT Image 2.5 Flare', 'GPT 2.5 Flare', 2),
  image('Seedream 5 Pro', 'Seedream 5.0 Pro', 9),
  image('Seedream 5 Lite', 'Seedream 5.0 Lite', 7),
  image('Seedream 4.5', 'Seedream 4.5', 8),
  image('Seedream 4', 'Seedream 4.0', 6),
  image('M Uncensored', 'M Uncensored', 16),
  image('Wan 2.7', 'Wan 2.7', 6),
  image('Midjourney 8', 'Midjourney 8', 33),
  image('Midjourney', 'Midjourney', 20),
];

export function quoteFor(card: Card, r: Rate) {
  if (
    r.model !== card.key ||
    r.media !== card.media ||
    r.usd == null ||
    r.usd <= 0
  )
    return null;
  if (
    card.resolution &&
    !r.settings
      .split(/[^\w]+/i)
      .some((s) => s.toLowerCase() === card.resolution!.toLowerCase())
  )
    return null;
  // Exclude different operations and inputs that would change the comparison.
  if (
    /\b(edit|upscale|replacement|animation)\b|· video reference|with video input/i.test(
      r.settings,
    )
  )
    return null;
  const factor =
    card.media === 'Image'
      ? r.unit === 'image'
        ? 1
        : 0
      : r.unit === '5s'
        ? 1
        : r.unit === 'second'
          ? 5
          : 0;
  if (!factor) return null;
  return {
    provider: r.provider.name,
    plan: r.provider.plan,
    channel: r.provider.subscription ? 'Studio' : 'API',
    usd: r.usd * factor,
    estimated:
      r.provider.subscription ||
      r.provider.approximate === true ||
      r.flag === 'estimate',
    starting: r.flag === 'from' || !!r.provider.starting,
    settings: r.settings,
    source: r.source,
    planSource: r.provider.planSource ?? r.provider.source,
    basis: r.provider.basis,
    perSecond: factor === 5 ? r.usd : null,
  };
}
export function comparisonFor(card: Card, observations: Rate[]) {
  const ours = card.cents / 100;
  return observations
    .map((r) => quoteFor(card, r))
    .filter(
      (q): q is NonNullable<typeof q> => q !== null && q.usd - ours > 1e-9,
    )
    .sort((a, b) => a.usd - b.usd)
    .map((q) => ({ ...q, percent: (100 * (q.usd - ours)) / q.usd }));
}
export const catalog = rateCard.map((card) => ({
  ...card,
  id: card.media + '-' + card.key,
  unit: card.media === 'Image' ? 'image' : '5s clip',
  comparisons: comparisonFor(card, rates),
}));
export type Catalog = typeof catalog;
