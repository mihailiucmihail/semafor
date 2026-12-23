import { useState } from "react";
import { LANGS, LANG_NAME, T, type Lang } from "./i18n";
import { PLANS } from "~/lib/plans";

const EUR_PER_LEI = 1 / 4.97; // BNR, December 2026 (approximate, shown with "≈")
const eur = (lei: number) => `≈ ${Math.round(lei * EUR_PER_LEI)} €`;

function Lamp({ on, color }: { on: boolean; color: "red" | "yellow" | "green" }) {
  return <span className={`sm-lamp sm-${color}${on ? " is-on" : ""}`}><i /></span>;
}

function Signal({ level, vertical = true }: { level: "red" | "yellow" | "green" | null; vertical?: boolean }) {
  return (
    <span className={`sm-signal${vertical ? "" : " sm-h"}`} aria-hidden="true">
      <Lamp on={level === "red"} color="red" />
      <Lamp on={level === "yellow"} color="yellow" />
      <Lamp on={level === "green"} color="green" />
    </span>
  );
}

function Demo({ t }: { t: T }) {
  const [who, setWho] = useState<"good" | "bad" | null>(null);
  const [pay, setPay] = useState<"cod" | "card">("cod");
  const red = who === "bad";
  const choose = (w: "good" | "bad") => { setWho(w); setPay(w === "bad" ? "card" : "cod"); };
  return (
    <div className="sm-demo">
      <Signal level={who === "bad" ? "red" : who === "good" ? "green" : null} />
      <div className="sm-check">
        <p className="sm-demo-label" id="demo-label">{t.demo.label}</p>
        <div className="sm-who" role="group" aria-labelledby="demo-label">
          <button type="button" aria-pressed={who === "good"} onClick={() => choose("good")}><span className="sm-dot sm-green" />{t.demo.good}</button>
          <button type="button" aria-pressed={who === "bad"} onClick={() => choose("bad")}><span className="sm-dot sm-red" />{t.demo.bad}</button>
        </div>
        <div className="sm-form" aria-live="polite">
          <label className="sm-f">
            <span>{t.demo.email}</span>
            <input readOnly value={who ? t.demo[who] : ""} placeholder="name@example.com" tabIndex={-1} />
          </label>
          <fieldset className="sm-f">
            <legend>{t.demo.pay}</legend>
            <div className={`sm-opt sm-cod${red ? " is-gone" : ""}`} aria-hidden={red}>
              <label><input type="radio" name="pay" checked={pay === "cod"} disabled={red} onChange={() => setPay("cod")} /> {t.demo.cod}</label>
            </div>
            <div className="sm-opt">
              <label><input type="radio" name="pay" checked={pay === "card"} onChange={() => setPay("card")} /> {t.demo.card}</label>
            </div>
          </fieldset>
          <span className="sm-place">{t.demo.place}</span>
        </div>
        <p className={`sm-verdict ${who ?? ""}`}>
          {who === "bad" ? <>{t.demo.red} <em>{t.demo.quiet}</em></> : who === "good" ? t.demo.green : "\u00a0"}
        </p>
      </div>
    </div>
  );
}

function LangMenu({ lang }: { lang: Lang }) {
  return (
    <details className="sm-lang">
      <summary aria-label="Language">{lang.toUpperCase()}</summary>
      <ul>
        {LANGS.map((l) => (
          <li key={l}><a href={`/${l}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}>{LANG_NAME[l]}</a></li>
        ))}
      </ul>
    </details>
  );
}

export function Landing({ lang }: { lang: Lang }) {
  const t = T[lang];
  const lv = t.orders.lv;
  return (
    <div className="sm" lang={lang}>
      <header className="sm-top">
        <a className="sm-brand" href={`/${lang}`}><Signal level={null} vertical={false} /><span>Semafor</span></a>
        <nav className="sm-nav">
          <a href="#how">{t.nav.how}</a>
          <a href="#features">{t.nav.features}</a>
          <a href="#pricing">{t.nav.pricing}</a>
          <a href="#faq">{t.nav.faq}</a>
        </nav>
        <div className="sm-top-end">
          <LangMenu lang={lang} />
          <a className="sm-link" href="/login">{t.nav.login}</a>
          <a className="sm-btn sm-btn-s" href="/register">{t.nav.start}</a>
        </div>
      </header>

      <main>
        <section className="sm-hero">
          <div className="sm-hero-text">
            <h1>{t.hero.h1}</h1>
            <p className="sm-lead">{t.hero.sub}</p>
            <div className="sm-cta">
              <a className="sm-btn" href="/register">{t.hero.cta}</a>
              <p>{t.hero.note}</p>
            </div>
          </div>
          <Demo t={t} />
        </section>

        {t.stat && (
          <section className="sm-stat">
            <p className="sm-num">{t.stat.value}</p>
            <p className="sm-stat-text">{t.stat.text} <a href={t.stat.href} target="_blank" rel="noopener">{t.stat.src}</a></p>
          </section>
        )}

        <section className="sm-sec" id="how">
          <h2>{t.how.title}</h2>
          <ol className="sm-steps">
            {t.how.steps.map((s, i) => (
              <li key={i}><span className="sm-step-n">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>
            ))}
          </ol>
        </section>

        <section className="sm-sec sm-split" id="features">
          <h2>{t.feat.title}</h2>
          <ul className="sm-feats">
            {t.feat.items.map((f, i) => (
              <li key={i}><h3>{f.t}</h3><p>{f.d}</p></li>
            ))}
          </ul>
        </section>

        <section className="sm-sec">
          <div className="sm-head">
            <h2>{t.orders.title}</h2>
            <p>{t.orders.sub}</p>
          </div>
          <div className="sm-table" role="table" aria-label={t.orders.title}>
            <div className="sm-tr sm-th" role="row">{t.orders.head.map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
            {t.orders.rows.map((r) => (
              <div className={`sm-tr sm-${r.level}-row`} role="row" key={r.no}>
                <span role="cell" className="sm-no">{r.no}</span>
                <span role="cell">{r.name}</span>
                <span role="cell" className="sm-amt">{r.total}</span>
                <span role="cell" className="sm-lv"><span className={`sm-pill sm-${r.level}`}><span className={`sm-dot sm-${r.level}`} />{lv[r.level]}</span><small>{r.why}</small></span>
              </div>
            ))}
          </div>
        </section>

        <section className="sm-dark">
          <div className="sm-dark-in">
            <h2>{t.trust.title}</h2>
            <ul>{t.trust.items.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        </section>

        <section className="sm-sec sm-plat">
          <h2>{t.plat.title}</h2>
          <p className="sm-plat-names"><span>Gomag</span><span>MerchantPro</span><span>WooCommerce</span><span>Shopify</span></p>
          <p>{t.plat.text}</p>
        </section>

        <section className="sm-sec" id="pricing">
          <div className="sm-head">
            <h2>{t.price.title}</h2>
            <p>{t.price.sub}</p>
          </div>
          <div className="sm-plans">
            {(["start", "pro"] as const).map((k) => (
              <div className={`sm-plan${k === "pro" ? " sm-plan-pro" : ""}`} key={k}>
                <h3>{PLANS[k].name}</h3>
                <p className="sm-price"><b>{PLANS[k].lei} lei</b> {t.price.month}{t.price.eur && <small>{eur(PLANS[k].lei)}</small>}</p>
                <ul>{t.price[k].map((s) => <li key={s}>{s}</li>)}</ul>
                <a className={`sm-btn${k === "pro" ? "" : " sm-btn-ghost"}`} href="/register">{t.price.cta}</a>
              </div>
            ))}
          </div>
          <p className="sm-note">{t.price.both}{t.price.billing && <> {t.price.billing}</>}</p>
        </section>

        <section className="sm-sec sm-split" id="faq">
          <h2>{t.faq.title}</h2>
          <div className="sm-faq">
            {t.faq.items.map((f, i) => (
              <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </section>

        <section className="sm-end">
          <Signal level="green" />
          <div>
            <h2>{t.end.title}</h2>
            <p>{t.end.sub}</p>
            <a className="sm-btn sm-btn-light" href="/register">{t.hero.cta}</a>
          </div>
        </section>
      </main>

      <footer className="sm-foot">
        <span>© 2026 Semafor</span>
        <nav aria-label="Language">{LANGS.map((l) => <a key={l} href={`/${l}`} hrefLang={l} lang={l}>{LANG_NAME[l]}</a>)}</nav>
        <a href="https://db-ip.com" target="_blank" rel="noopener">{t.foot.geo}</a>
      </footer>
    </div>
  );
}

