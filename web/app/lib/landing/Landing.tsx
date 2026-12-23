import { useEffect, useRef, useState } from "react";
import { LANGS, LANG_NAME, T, type Lang } from "./i18n";
import { PLANS } from "~/lib/plans";

const EUR_PER_LEI = 1 / 4.97; // BNR, December 2026 (approximate, shown with "≈")
const eur = (lei: number) => `≈ ${Math.round(lei * EUR_PER_LEI)} €`;

/** The Semafor mark: the disc of the Shopify app icon (red, amber, green bands with thin gaps). */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="sm-mark">
      <defs><clipPath id="sm-disc"><circle cx="50" cy="50" r="50" /></clipPath></defs>
      <g clipPath="url(#sm-disc)">
        <rect width="100" height="32" fill="#E0483D" />
        <rect y="35" width="100" height="30" fill="#F2A33A" />
        <rect y="68" width="100" height="32" fill="#23B26D" />
      </g>
    </svg>
  );
}

/** true once the element has scrolled into view (the small animations start then, once). */
function useInView<E extends HTMLElement>() {
  const ref = useRef<E>(null);
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { set(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { set(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

function Lights({ level }: { level: "red" | "yellow" | "green" | null }) {
  return (
    <span className="sm-lights" aria-hidden="true">
      {(["red", "yellow", "green"] as const).map((c) => <i key={c} className={`sm-l-${c}${level === c ? " on" : ""}`} />)}
    </span>
  );
}

function Demo({ t }: { t: T }) {
  const [who, setWho] = useState<"good" | "bad">("good");
  const [touched, setTouched] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>();
  // Plays by itself (good → bad → good…) until the visitor picks a buyer; never with reduced motion.
  useEffect(() => {
    if (touched || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const first = setTimeout(() => setWho("bad"), 1400);
    const id = setInterval(() => setWho((w) => (w === "good" ? "bad" : "good")), 3600);
    return () => { clearInterval(id); clearTimeout(first); };
  }, [touched, inView]);
  const choose = (w: "good" | "bad") => { setTouched(true); setWho(w); };
  const red = who === "bad";
  return (
    <div className="sm-stage" ref={ref}>
      <div className="sm-who" role="group" aria-label={t.demo.label}>
        <p>{t.demo.label}</p>
        <button type="button" aria-pressed={who === "good"} onClick={() => choose("good")}><span className="sm-dot g" />{t.demo.good}</button>
        <button type="button" aria-pressed={who === "bad"} onClick={() => choose("bad")}><span className="sm-dot r" />{t.demo.bad}</button>
      </div>
      <div className={`sm-phone${red ? " is-red" : " is-green"}`}>
        <div className="sm-phone-top"><Mark size={18} /><span>{t.demo.pay}</span></div>
        <div className="sm-field"><span>{t.demo.email}</span><b>{t.demo[who]}</b></div>
        <div className="sm-pays">
          <div className={`sm-pay sm-pay-cod${red ? " gone" : " sel"}`} aria-hidden={red}><i />{t.demo.cod}</div>
          <div className={`sm-pay${red ? " sel" : ""}`}><i />{t.demo.card}</div>
        </div>
        <div className="sm-place">{t.demo.place}</div>
      </div>
      <div className="sm-verdict" aria-live="polite">
        <Lights level={red ? "red" : "green"} />
        <p className={red ? "r" : "g"}>{red ? t.demo.red : t.demo.green}</p>
        <small>{red ? t.demo.quiet : "\u00a0"}</small>
      </div>
    </div>
  );
}

function Bento({ t }: { t: T }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const f = t.feat.items;
  return (
    <div className={`sm-bento${inView ? " is-in" : ""}`} ref={ref}>
      <article className="sm-tile sm-t-cod">
        <div className="sm-viz">
          <div className="sm-mini-pay strike"><i />{t.demo.cod}</div>
          <div className="sm-mini-pay sel"><i />{t.demo.card}</div>
        </div>
        <div><h3>{f[0].t}</h3><p>{f[0].d}</p></div>
      </article>
      <article className="sm-tile sm-t-net">
        <div className="sm-viz">
          <svg viewBox="0 0 220 110" className="sm-net" aria-hidden="true">
            <g className="lines"><line x1="110" y1="55" x2="30" y2="22" /><line x1="110" y1="55" x2="190" y2="20" /><line x1="110" y1="55" x2="40" y2="92" /><line x1="110" y1="55" x2="186" y2="90" /></g>
            <circle cx="30" cy="22" r="8" className="n" /><circle cx="190" cy="20" r="8" className="n hit" /><circle cx="40" cy="92" r="8" className="n hit" /><circle cx="186" cy="90" r="8" className="n hit" />
            <circle cx="110" cy="55" r="15" className="c" />
          </svg>
          <span className="sm-chip r">{t.viz.net}</span>
        </div>
        <h3>{f[1].t}</h3><p>{f[1].d}</p>
      </article>
      <article className="sm-tile sm-t-list">
        <div className="sm-viz sm-rows">
          {t.viz.list.map((s, i) => <div key={s} style={{ transitionDelay: `${i * 140}ms` }}><span>{s}</span><span className="sm-chip">{t.viz.added}</span></div>)}
        </div>
        <h3>{f[2].t}</h3><p>{f[2].d}</p>
      </article>
      <article className="sm-tile sm-t-mail">
        <div className="sm-viz">
          <div className="sm-notif"><Mark size={26} /><div><b>{t.viz.alert}</b><span>{t.orders.rows[2].why}</span></div></div>
        </div>
        <h3>{f[3].t}</h3><p>{f[3].d}</p>
      </article>
      <article className="sm-tile sm-t-path">
        <div className="sm-viz">
          <ol className="sm-path">{t.viz.path.map((s, i) => <li key={s} style={{ transitionDelay: `${i * 180}ms` }}>{s}</li>)}</ol>
        </div>
        <h3>{f[4].t}</h3><p>{f[4].d}</p>
      </article>
    </div>
  );
}

function LangMenu({ lang }: { lang: Lang }) {
  return (
    <details className="sm-lang">
      <summary aria-label="Language">{lang.toUpperCase()}</summary>
      <ul>{LANGS.map((l) => <li key={l}><a href={`/${l}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}>{LANG_NAME[l]}</a></li>)}</ul>
    </details>
  );
}

export function Landing({ lang }: { lang: Lang }) {
  const t = T[lang];
  const lv = t.orders.lv;
  return (
    <div className="sm" lang={lang}>
      <header className="sm-top">
        <a className="sm-brand" href={`/${lang}`}><Mark size={30} /><span>Semafor</span></a>
        <nav className="sm-nav">
          <a href="#demo">{t.nav.how}</a>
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
          <picture className="sm-hero-img">
            <source media="(max-width: 760px)" srcSet="/landing/hero-m.webp" type="image/webp" />
            <source srcSet="/landing/hero.webp" type="image/webp" />
            <img src="/landing/hero.jpg" alt="" fetchPriority="high" />
          </picture>
          <div className="sm-hero-text">
            <h1>{t.hero.h1}</h1>
            <p className="sm-lead">{t.hero.sub}</p>
            <div className="sm-cta">
              <a className="sm-btn" href="/register">{t.hero.cta}</a>
              <span>{t.hero.note}</span>
            </div>
          </div>
        </section>

        <section className="sm-plat-strip" aria-label={t.plat.title}>
          <p>{t.plat.title}</p>
          <div><span>Gomag</span><span>MerchantPro</span><span>WooCommerce</span><span>Shopify</span></div>
        </section>

        <section className="sm-sec sm-center" id="demo">
          <h2>{t.demo.title}</h2>
          <p className="sm-sub">{t.demo.sub}</p>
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
            {t.how.steps.map((s, i) => <li key={i}><span className="sm-step-n">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>)}
          </ol>
        </section>

        <section className="sm-sec" id="features">
          <h2>{t.feat.title}</h2>
          <Bento t={t} />
        </section>

        <section className="sm-sec">
          <div className="sm-head">
            <h2>{t.orders.title}</h2>
            <p>{t.orders.sub}</p>
          </div>
          <div className="sm-table" role="table" aria-label={t.orders.title}>
            <div className="sm-tr sm-th" role="row">{t.orders.head.map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
            {t.orders.rows.map((r) => (
              <div className="sm-tr" role="row" key={r.no}>
                <span role="cell" className="sm-no">{r.no}</span>
                <span role="cell" className="sm-name">{r.name}</span>
                <span role="cell" className="sm-amt">{r.total}</span>
                <span role="cell" className="sm-lv"><Lights level={r.level} /><b className={`c-${r.level}`}>{lv[r.level]}</b><small>{r.why}</small></span>
              </div>
            ))}
          </div>
        </section>

        <section className="sm-sec">
          <div className="sm-trust">
            <div className="sm-trust-head"><Mark size={48} /><h2>{t.trust.title}</h2></div>
            <ul>{t.trust.items.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        </section>

        <section className="sm-sec sm-center" id="pricing">
          <h2>{t.price.title}</h2>
          <p className="sm-sub">{t.price.sub}</p>
          <div className="sm-plans">
            {(["start", "pro"] as const).map((k) => (
              <div className={`sm-plan${k === "pro" ? " sm-plan-pro" : ""}`} key={k}>
                <h3>{PLANS[k].name}</h3>
                <p className="sm-price"><b>{PLANS[k].lei} lei</b> {t.price.month}{t.price.eur && <small>{eur(PLANS[k].lei)}</small>}</p>
                <ul>{t.price[k].map((s) => <li key={s}>{s}</li>)}</ul>
                <a className={`sm-btn${k === "pro" ? " sm-btn-light" : " sm-btn-ghost"}`} href="/register">{t.price.cta}</a>
              </div>
            ))}
          </div>
          <p className="sm-fine">{t.price.both}{t.price.billing && <> {t.price.billing}</>}</p>
        </section>

        <section className="sm-sec sm-faq-wrap" id="faq">
          <h2>{t.faq.title}</h2>
          <div className="sm-faq">
            {t.faq.items.map((f, i) => <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </section>

        <section className="sm-end">
          <Mark size={76} />
          <h2>{t.end.title}</h2>
          <p>{t.end.sub}</p>
          <a className="sm-btn" href="/register">{t.hero.cta}</a>
        </section>
      </main>

      <footer className="sm-foot">
        <a className="sm-brand" href={`/${lang}`}><Mark size={22} /><span>Semafor</span></a>
        <nav aria-label="Language">{LANGS.map((l) => <a key={l} href={`/${l}`} hrefLang={l} lang={l}>{LANG_NAME[l]}</a>)}</nav>
        <span>© 2026 Semafor. <a href="https://db-ip.com" target="_blank" rel="noopener">{t.foot.geo}</a></span>
      </footer>
    </div>
  );
}
