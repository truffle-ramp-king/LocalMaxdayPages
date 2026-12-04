import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog, comparisonFor, rateCard } from '../lib/maxday-comparison';
import { rates } from '../lib/competitor-rates';

void test('the supplied prices are preserved and image/video variants remain distinct', () => {
  assert.equal(catalog.length, 22);
  assert.equal(catalog.filter((c) => c.media === 'Video').length, 8);
  assert.deepEqual(
    rateCard.map((c) => c.cents),
    [
      134, 80, 40, 65, 56, 244, 146, 164, 2, 28, 14, 8, 2, 2, 9, 7, 8, 6, 16, 6,
      33, 20,
    ],
  );
  assert.equal(new Set(catalog.map((c) => c.id)).size, 22);
  const wan = catalog.filter((c) => c.model === 'Wan 2.7');
  assert.deepEqual(
    wan.map((c) => [c.unit, c.resolution, c.cents]),
    [
      ['5s clip', '720p', 244],
      ['image', undefined, 6],
    ],
  );
});
void test('only higher eligible offers are shown, and the percentage uses the competitor price', () => {
  const c = rateCard[0];
  const base = {
    ...rates[0],
    model: c.key,
    media: 'Video',
    settings: '720p',
    unit: '5s',
  };
  const fixtures = [
    { ...base, usd: 1 },
    { ...base, usd: 1.34 },
    { ...base, usd: null },
    { ...base, usd: 2, unit: '10s' },
    { ...base, usd: 2, media: 'Image' },
    { ...base, usd: 2, model: 'Seedance 2.5 Flash' },
    { ...base, usd: 0.4, unit: 'second' },
  ];
  const [entry, ...rest] = comparisonFor(c, fixtures);
  assert.equal(rest.length, 0);
  assert.equal(entry.usd, 2);
  assert.ok(Math.abs(entry.percent - 33) < 1e-8);
  const h3 = rateCard.find((c) => c.resolution === '2K')!;
  assert.equal(
    comparisonFor(h3, [{ ...base, model: h3.key, usd: 4, settings: '720p' }])
      .length,
    0,
  );
  for (const c of catalog)
    for (const q of c.comparisons) {
      assert.ok(q.usd > c.cents / 100);
      assert.ok(q.percent > 0 && q.percent < 100);
      assert.ok(q.source.startsWith('https://'));
    }
});
