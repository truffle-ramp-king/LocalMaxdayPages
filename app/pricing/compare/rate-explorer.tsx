'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  rates,
  providers,
  money,
  unitName,
  type Rate,
} from '@/lib/competitor-rates';
import s from './compare.module.css';

const models = [...new Set(rates.map((r) => r.model))].sort();
const platforms = providers.map((p) => p.name).sort();
const featured = [
  'Morphic',
  'Figma Weave',
  'Magic Hour',
  'Leonardo.AI',
  'Pixlr',
  'BytePlus',
];
function matchesPlatform(r: Rate, value: string) {
  if (value === '@api') return !r.provider.subscription;
  if (value === '@studio') return r.provider.subscription;
  return !value || value === r.provider.name;
}
const startModels = ['Seedance 2.5', 'Nano Banana Pro', 'Veo 3.1'];
const sorted = [...rates].sort((a, b) => {
  const rank = (model: string) => {
    const i = startModels.indexOf(model);
    return i < 0 ? 3 : i;
  };
  return (
    rank(a.model) - rank(b.model) ||
    a.model.localeCompare(b.model, 'en') ||
    a.provider.name.localeCompare(b.provider.name, 'en')
  );
});
function native(r: Rate) {
  if (r.nativeRate) return r.nativeRate;
  const amount = r.charge.toLocaleString('en-US', { maximumFractionDigits: 5 });
  if (r.flag === 'allowance') return '≈ ' + amount + ' outputs/month';
  if (r.provider.currency === 'USD') return 'USD per ' + unitName(r.unit);
  return (
    (r.provider.approximate ? '≈ ' : '') +
    amount +
    ' ' +
    (r.charge === 1 && r.provider.currency === 'credits'
      ? 'credit'
      : r.provider.currency)
  );
}
export function RateExplorer() {
  const [media, setMedia] = useState('All');
  const [platform, setPlatform] = useState('');
  const [model, setModel] = useState('');
  const [limit, setLimit] = useState(12);
  const rows = sorted.filter(
    (r) =>
      (media === 'All' || media === r.media) &&
      matchesPlatform(r, platform) &&
      (!model || model === r.model),
  );
  const availableModels = models.filter((m) =>
    rates.some(
      (r) =>
        r.model === m &&
        (media === 'All' || r.media === media) &&
        matchesPlatform(r, platform),
    ),
  );
  const availablePlatforms = platforms.filter((p) =>
    rates.some(
      (r) =>
        r.provider.name === p &&
        (media === 'All' || r.media === media) &&
        (!model || r.model === model),
    ),
  );
  function rowsForChannel(subscription: boolean) {
    return rates.some(
      (r) =>
        r.provider.subscription === subscription &&
        (media === 'All' || media === r.media) &&
        (!model || model === r.model),
    );
  }
  const selectedProvider = providers.find((p) => p.name === platform);
  function selectMedia(v: string) {
    const matching = rates.filter((r) => v === 'All' || v === r.media);
    const eligible = matching.filter((r) => matchesPlatform(r, platform));
    if (!eligible.length) setPlatform('');
    if (
      model &&
      !(eligible.length ? eligible : matching).some((r) => r.model === model)
    )
      setModel('');
    setMedia(v);
    setLimit(12);
  }
  function resetFilters() {
    setMedia('All');
    setModel('');
    setPlatform('');
    setLimit(12);
  }
  return (
    <section className={s.explorer} id="rates" aria-labelledby="rates-title">
      <div className={s.tableTitle}>
        <div>
          <p className={s.eyebrow}>Rate directory</p>
          <h2 id="rates-title">Compare model costs</h2>
        </div>
        <a href="#sources">
          How prices are calculated <ArrowUpRight size={14} />
        </a>
      </div>
      <div className={s.toolbar}>
        <fieldset className={s.tabs}>
          <legend className={s.sr}>Output type</legend>
          {['All', 'Image', 'Video'].map((v) => (
            <button
              key={v}
              aria-pressed={media === v}
              onClick={() => selectMedia(v)}
            >
              {v === 'All' ? 'All outputs' : v === 'Image' ? 'Images' : 'Video'}
            </button>
          ))}
        </fieldset>
        <div className={s.selects}>
          <label>
            Platform
            <select
              value={platform}
              onChange={(e) => {
                setPlatform(e.target.value);
                setLimit(12);
              }}
            >
              <option value="">All platforms</option>
              <optgroup label="Billing channel">
                <option value="@api" disabled={!rowsForChannel(false)}>
                  APIs only
                </option>
                <option value="@studio" disabled={!rowsForChannel(true)}>
                  Creative platforms only
                </option>
              </optgroup>
              <optgroup label="Individual platforms">
                {availablePlatforms.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </optgroup>
            </select>
          </label>
          <label>
            Model
            <select
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setLimit(12);
              }}
            >
              <option value="">All models</option>
              {availableModels.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className={s.picks} aria-label="Featured platforms">
        <span>Explore</span>
        {featured.map((p) => (
          <button
            type="button"
            key={p}
            aria-pressed={platform === p}
            onClick={() => {
              setMedia('All');
              setModel('');
              setPlatform(p);
              setLimit(12);
            }}
          >
            {p}
          </button>
        ))}
      </div>
      {selectedProvider && (
        <aside className={s.planNote}>
          <strong>{selectedProvider.name}</strong> {selectedProvider.basis}{' '}
          <a href={selectedProvider.planSource ?? selectedProvider.source}>
            Billing details ↗
          </a>
        </aside>
      )}
      <div className={s.info}>
        <span aria-live="polite">
          {rows.length} configurations <i>·</i>{' '}
          {new Set(rows.map((r) => r.provider.name)).size}{' '}
          {new Set(rows.map((r) => r.provider.name)).size === 1
            ? 'platform'
            : 'platforms'}
        </span>
        {(model || platform || media !== 'All') && (
          <button onClick={resetFilters}>Reset filters</button>
        )}
        <span className={s.legend}>
          USD <i>·</i> ≈ estimated
        </span>
      </div>
      <table className={s.table}>
        <caption className={s.sr}>
          Published generation rates and estimated subscription costs in US
          dollars
        </caption>
        <thead>
          <tr>
            <th>Model</th>
            <th>Platform</th>
            <th>Output settings</th>
            <th>Billing unit</th>
            <th>Cost in USD</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, limit).map((r) => (
            <tr key={[r.provider.name, r.model, r.settings, r.unit].join('|')}>
              <th scope="row">
                <strong>{r.model}</strong>
                <small>{r.media}</small>
              </th>
              <td data-label="Platform">
                <a
                  href={r.source}
                  aria-label={r.provider.name + ' model pricing source'}
                >
                  {r.provider.name} <ArrowUpRight size={12} />
                </a>
                <small>{r.provider.plan}</small>
              </td>
              <td data-label="Output">
                <span>{r.settings}</span>
                <small>
                  {unitName(r.unit)}
                  {r.unit === 'clip' ? ' · length unspecified' : ''}
                </small>
              </td>
              <td data-label="Billing unit">
                <span>{native(r)}</span>
              </td>
              <td data-label="Cost in USD" className={s.price}>
                <strong>
                  {r.flag === 'from' || r.provider.starting ? 'From ' : ''}
                  {r.usd === null ? (
                    'Account rate'
                  ) : (
                    <>
                      {r.provider.subscription || r.flag === 'estimate'
                        ? '≈ '
                        : ''}
                      {money(r.usd, r.provider.subscription ? 4 : 5)}
                    </>
                  )}
                </strong>
                <small>per {unitName(r.unit)}</small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.pager}>
        <span>
          Showing {Math.min(limit, rows.length)} of {rows.length}
        </span>
        {limit < rows.length && (
          <button onClick={() => setLimit((v) => v + 24)}>
            Show more rates <span aria-hidden="true">↓</span>
          </button>
        )}
      </div>
    </section>
  );
}
