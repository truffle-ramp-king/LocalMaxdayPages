'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Catalog } from '@/lib/maxday-comparison';
import { dollars, percentLabel } from '@/lib/price-format';
import s from './compare.module.css';

export function RateExplorer({ catalog }: { catalog: Catalog }) {
  const [media, setMedia] = useState('All');
  const [model, setModel] = useState('');
  const [platform, setPlatform] = useState('');
  const cards = catalog.filter((c) => media === 'All' || c.media === media);
  const selected = cards.filter((c) => !model || c.id === model);
  const platforms = [
    ...new Set(selected.flatMap((c) => c.comparisons.map((q) => q.provider))),
  ].sort();
  const shown = selected
    .map((c) => ({
      ...c,
      comparisons: c.comparisons.filter(
        (q) =>
          !platform || q.provider === platform || '@' + q.channel === platform,
      ),
    }))
    .filter((c) => !platform || c.comparisons.length);
  const offerCount = shown.reduce((n, card) => n + card.comparisons.length, 0);
  function reset() {
    setMedia('All');
    setModel('');
    setPlatform('');
  }
  return (
    <section id="rates" className={s.explorer} aria-labelledby="rates-title">
      <div className={s.tableTitle}>
        <div>
          <p className={s.eyebrow}>MaxDay rate card</p>
          <h2 id="rates-title">Prices by model</h2>
        </div>
        <a href="#sources">
          How we compare <ArrowUpRight size={14} />
        </a>
      </div>
      <p className={s.selection}>
        All MaxDay prices are shown. Competitor quotes appear only when higher
        for the same model and output unit. Settings can differ.
      </p>
      <div className={s.toolbar}>
        <fieldset className={s.tabs}>
          <legend className={s.sr}>Output type</legend>
          {['All', 'Image', 'Video'].map((v) => (
            <button
              key={v}
              aria-pressed={v === media}
              onClick={() => {
                setMedia(v);
                setModel('');
                setPlatform('');
              }}
            >
              {v === 'All' ? 'All outputs' : v === 'Image' ? 'Images' : 'Video'}
            </button>
          ))}
        </fieldset>
        <div className={s.selects}>
          <label>
            Model
            <select
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setPlatform('');
              }}
            >
              <option value="">All models</option>
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.model}
                  {c.resolution ? ' · ' + c.resolution : ''} ·{' '}
                  {c.media.toLowerCase()}
                </option>
              ))}
            </select>
          </label>
          <label>
            Competitor
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option value="">All shown</option>
              <optgroup label="Billing channel">
                {(['API', 'Studio'] as const)
                  .filter((ch) =>
                    selected.some((c) =>
                      c.comparisons.some((q) => q.channel === ch),
                    ),
                  )
                  .map((ch) => (
                    <option key={ch} value={'@' + ch}>
                      {ch === 'API' ? 'APIs only' : 'Creative platforms only'}
                    </option>
                  ))}
              </optgroup>
              {platforms.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className={s.info}>
        <span aria-live="polite">
          {shown.length} {shown.length === 1 ? 'model' : 'models'} ·{' '}
          {offerCount} higher-priced {offerCount === 1 ? 'offer' : 'offers'}
        </span>
        {(model || platform || media !== 'All') && (
          <button onClick={reset}>Reset filters</button>
        )}
        <span className={s.legend}>USD · ≈ estimated</span>
      </div>
      <div className={s.groups}>
        {shown.map((c) => (
          <article className={s.rateGroup} key={c.id}>
            <header className={s.cardHeader}>
              <div>
                <small>
                  {c.media} · {c.media === 'Video' ? '5 seconds' : 'one image'}
                  {c.resolution ? ' · ' + c.resolution : ''}
                </small>
                <h3>{c.model}</h3>
              </div>
              <div className={s.ours}>
                <small>MaxDay</small>
                <strong>{dollars(c.cents / 100)}</strong>
              </div>
            </header>
            {c.comparisons.length ? (
              <table className={s.offers}>
                <caption className={s.sr}>
                  Higher-priced {c.model} offers per {c.unit}
                </caption>
                <thead>
                  <tr>
                    <th>Competitor</th>
                    <th>Competitor settings</th>
                    <th>Price / {c.unit}</th>
                    <th>MaxDay lower by</th>
                  </tr>
                </thead>
                <tbody>
                  {c.comparisons.map((q) => (
                    <tr key={[q.provider, q.settings, q.perSecond].join('|')}>
                      <th scope="row">
                        <a href={q.source}>{q.provider} ↗</a>
                        <small>{q.plan}</small>
                      </th>
                      <td>
                        {q.settings}
                        {q.perSecond !== null && (
                          <small>{dollars(q.perSecond)} per second × 5</small>
                        )}
                      </td>
                      <td>
                        {q.starting ? 'From ' : ''}
                        {q.estimated ? '≈ ' : ''}
                        {dollars(q.usd)}
                      </td>
                      <td>
                        {q.estimated ? '≈ ' : ''}
                        {percentLabel(q.percent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className={s.noOffer}>No higher-priced comparison listed.</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
