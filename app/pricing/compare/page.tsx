import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { providers, rates, money } from '@/lib/competitor-rates';
import { RateExplorer } from './rate-explorer';
import s from './compare.module.css';

const title = 'AI image and video model pricing comparison | MaxDay AI';
const description =
  'Compare model prices across creative platforms and APIs, with source links, generation settings, and subscription cost estimates.';
const url = 'https://www.maxday.ai/pricing/compare';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url },
  twitter: { title, description },
};

const example = ['BytePlus', 'Krea', 'Higgsfield', 'Pika'].map((name) =>
  rates.find(
    (r) =>
      r.provider.name === name &&
      r.model === 'Seedance 2.5' &&
      r.unit === '5s' &&
      r.settings.startsWith('720p'),
  )!,
);

export default function ComparisonPage() {
  return (
    <>
      <SiteHeader />
      <main className={s.page}>
        <div className={s.wrap}>
          <nav aria-label="Breadcrumb" className={s.crumb}>
            <Link href="/pricing">Pricing</Link>
            <span>/</span> Model comparison
          </nav>
          <header className={s.hero}>
            <div>
              <div className={s.eyebrow}>
                <span className={s.dot} /> Production budget guide
              </div>
              <h1>
                Model pricing,
                <br />
                <em>side by side.</em>
              </h1>
              <p className={s.intro}>
                What will your next campaign cost to generate? Compare image and
                video rates across {providers.length} platforms, down to the
                model, settings, and length of a clip.
              </p>
              <a href="#rates" className={s.jump}>
                Explore the rates <ArrowDown size={16} />
              </a>
            </div>
            <figure className={s.example}>
              <div className={s.figureTop}>
                <span className={s.eyebrow}>One clip, four platforms</span>
                <span className={s.film} aria-hidden="true">
                  ▶
                </span>
              </div>
              <figcaption>Seedance 2.5</figcaption>
              <p className={s.spec}>
                5-second video <span>·</span> 720p
              </p>
              <div className={s.plot}>
                {example.map((r) => (
                  <div className={s.barGroup} key={r.provider.name}>
                    <div>
                      <a href={r.provider.source}>
                        {r.provider.name} <ArrowUpRight size={12} />
                      </a>
                      <strong>≈ {money(r.usd!, 2)}</strong>
                    </div>
                    <div className={s.track}>
                      <span style={{ width: (100 * r.usd!) / 2.15 + '%' }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className={s.note}>
                BytePlus estimates a 16:9 clip without video input. The other
                figures assume full use of a subscription. Krea specifies no
                video reference. Higgsfield and Pika list length and resolution.
              </p>
            </figure>
          </header>
          <RateExplorer />
          <section className={s.method} id="sources">
            <div>
              <p className={s.eyebrow}>Research notes</p>
              <h2>
                How to read <br />
                these prices
              </h2>
              <span className={s.date}>Checked December 3, 2026</span>
            </div>
            <div>
              <p>
                <b>Match the output.</b> Check resolution, clip length, audio,
                and inputs before comparing two rows. A per-second price covers
                one second of output. A megapixel is one million pixels.
                Settings omitted by the vendor remain unspecified.
              </p>
              <p>
                <b>Read ≈ as an estimate.</b> For subscriptions, we divide the
                plan price by its included credits and multiply by the credits
                used. When a provider gives an output count, we divide the plan
                price by that count. Unused credits increase your effective
                cost. Some APIs bill by token. Their per-output examples are
                marked ≈. “Account rate” means the vendor publishes the credit
                charge and your contract determines its dollar value.
              </p>
              <p>
                <b>Check the billing terms.</b> These are selected public USD
                rates before tax. “From” marks a starting price. Extra inputs,
                retries, unlimited modes, and custom deals can change the total.
                A missing row means we haven’t listed a rate for that
                configuration.
              </p>
              <details className={s.sources}>
                <summary>
                  Sources and billing terms{' '}
                  <span>{providers.length} platforms</span>
                </summary>
                <ul>
                  {providers.map((p) => (
                    <li key={p.name}>
                      <b>{p.name}</b>
                      <p>{p.basis}</p>
                      <a href={p.source}>Model rates ↗</a>
                      {p.planSource && (
                        <a href={p.planSource}>Billing details ↗</a>
                      )}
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
