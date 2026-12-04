import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { catalog } from '@/lib/maxday-comparison';
import { dollars, percentLabel } from '@/lib/price-format';
import { RateExplorer } from './rate-explorer';
import s from './compare.module.css';

const title = 'MaxDay image and video model prices | MaxDay AI';
const description =
  'Find MaxDay’s price per image or five-second video and compare selected higher-priced offers for the same model.';
const url = 'https://www.maxday.ai/pricing/compare';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url },
  twitter: { title, description },
};

const featured = catalog.find((c) => c.key === 'Seedance 2.5')!;
const examples = featured.comparisons
  .filter((q) => q.settings.startsWith('720p'))
  .slice(0, 2);
const sourceOffers = [
  ...new Map(
    catalog.flatMap((c) => c.comparisons).map((q) => [q.provider, q]),
  ).values(),
].sort((a, b) => a.provider.localeCompare(b.provider));
export default function ComparisonPage() {
  return (
    <>
      <SiteHeader />
      <main className={s.page}>
        <div className={s.wrap}>
          <nav className={s.crumb} aria-label="Breadcrumb">
            <Link href="/pricing">Pricing</Link>
            <span>/</span> Model comparison
          </nav>
          <header className={s.hero}>
            <div>
              <div className={s.eyebrow}>
                <span className={s.dot} /> Pricing by output
              </div>
              <h1>
                Model pricing,
                <br />
                <em>side by side.</em>
              </h1>
              <p className={s.intro}>
                See what MaxDay charges for one image or five seconds of video.
                Compare our rate with selected higher-priced offers for the
                models you use.
              </p>
              <a className={s.jump} href="#rates">
                Explore all {catalog.length} rates <ArrowDown size={16} />
              </a>
            </div>
            <figure className={s.example}>
              <div className={s.figureTop}>
                <span className={s.eyebrow}>Five-second clip</span>
              </div>
              <figcaption>{featured.model}</figcaption>
              <div className={s.featurePrice}>
                <span>MaxDay</span>
                <strong>{dollars(featured.cents / 100)}</strong>
              </div>
              <div className={s.plot}>
                {examples.map((q) => (
                  <div key={q.provider} className={s.barGroup}>
                    <div>
                      <a href={q.source}>{q.provider} ↗</a>
                      <strong>
                        {q.estimated ? '≈ ' : ''}
                        {dollars(q.usd)}
                      </strong>
                    </div>
                    <small>
                      {q.settings} · MaxDay’s listed price is{' '}
                      {percentLabel(q.percent)} lower
                      {q.estimated ? ' (est.)' : ''}
                    </small>
                  </div>
                ))}
              </div>
              <p className={s.note}>
                MaxDay’s rate card specifies duration only for this model. Check
                the resolution and inputs you need before comparing quotes.
              </p>
            </figure>
          </header>
          <RateExplorer catalog={catalog} />
          <section className={s.method} id="sources">
            <div>
              <p className={s.eyebrow}>Research notes</p>
              <h2>How we compare</h2>
              <span className={s.date}>
                MaxDay rates · December 4, 2026
                <br />
                Competitor snapshot · December 3, 2026
              </span>
            </div>
            <div>
              <p>
                <b>Which offers appear?</b> We show selected competitor
                configurations priced above MaxDay for the same model and output
                unit. Cheaper and equal-priced configurations are omitted,
                including other offers from a platform shown here. Every model
                on the MaxDay rate card is listed, even when there’s no
                comparison.
              </p>
              <p>
                <b>What does the percentage mean?</b> We subtract MaxDay’s price
                from the competitor’s price, divide by the competitor’s price,
                and multiply by 100. This compares listed prices. Where the
                MaxDay card leaves quality, resolution, audio, or inputs
                unspecified, those settings may differ.
              </p>
              <p>
                <b>How are units matched?</b> Image rates cover one image. Video
                rates cover five seconds. A published per-second rate is
                multiplied by five. We exclude clips of other lengths, unpriced
                offers, and incompatible resolutions where the MaxDay card
                specifies one.
              </p>
              <p>
                <b>What does ≈ mean?</b> Subscription estimates assume full use
                of the included allowance. Some APIs publish token-based
                estimates for a sample clip. Actual costs can change with
                settings, usage, or plan. “From” marks a starting price.
              </p>
              <details className={s.sources}>
                <summary>
                  Competitor sources and billing terms{' '}
                  <span>{sourceOffers.length} platforms</span>
                </summary>
                <ul>
                  {sourceOffers.map((q) => (
                    <li key={q.provider}>
                      <b>{q.provider}</b>
                      <p>{q.basis}</p>
                      <a href={q.planSource}>Pricing source ↗</a>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
