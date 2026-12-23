import { useEffect, useMemo, useRef, useState } from "react";
import { LANGS, LANG_NAME, T, type Lang } from "./i18n";
import { PLANS } from "~/lib/plans";
import { normEmail, normPhone } from "../../../../core/normalize";

const EUR_PER_LEI = 1 / 4.97; // BNR, December 2026 (approximate, shown with "≈")
const eur = (lei: number) => `≈ ${Math.round(lei * EUR_PER_LEI)} €`;
const PHONE_CC: Record<Lang, string> = { ro: "RO", en: "RO", bg: "BG", el: "GR", hu: "HU", cs: "CZ", sk: "SK", pl: "PL", hr: "HR" };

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

/** true once the element has scrolled into view (each animation starts then, once). */
function useInView<E extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<E>(null);
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { set(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { set(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Lights({ level }: { level: "red" | "yellow" | "green" | null }) {
  return (
    <span className="sm-lights" aria-hidden="true">
      {(["red", "yellow", "green"] as const).map((c) => <i key={c} className={`sm-l-${c}${level === c ? " on" : ""}`} />)}
    </span>
  );
}

const PLATFORMS = [
  { k: "gomag", name: "Gomag", h: 30 },
  { k: "merchantpro", name: "MerchantPro", h: 19 },
  { k: "woo", name: "WooCommerce", h: 22 },
  { k: "shopify", name: "Shopify", h: 28 },
];
const LOGO_W: Record<string, number> = { gomag: 314, merchantpro: 1057, woo: 368, shopify: 336 };

function Platforms({ t }: { t: T }) {
  return (
    <section className="sm-plat-strip" aria-label={t.plat.title}>
      <p>{t.plat.title}</p>
      <ul>
        {PLATFORMS.map((p) => (
          <li key={p.k}><span className="sm-logo" role="img" aria-label={p.name}
            style={{ width: Math.round((LOGO_W[p.k] / 96) * p.h), height: p.h, WebkitMaskImage: `url(/landing/p-${p.k}.png)`, maskImage: `url(/landing/p-${p.k}.png)` }} /></li>
        ))}
      </ul>
    </section>
  );
}

function Demo({ t }: { t: T }) {
  const [who, setWho] = useState<"good" | "bad">("good");
  const [touched, setTouched] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>(0.5);
  // One automatic switch to the risky buyer when the demo comes into view, then it waits for the visitor.
  useEffect(() => {
    if (touched || !inView || reduced()) return;
    const id = setTimeout(() => setWho("bad"), 1600);
    return () => clearTimeout(id);
  }, [touched, inView]);
  const choose = (w: "good" | "bad") => { setTouched(true); setWho(w); };
  const red = who === "bad";
  return (
    <div className="sm-stage" ref={ref}>
      <div className="sm-who" role="group" aria-label={t.demo.label}>
        <p>{t.demo.label}</p>
        <button type="button" aria-pressed={who === "good"} onClick={() => choose("good")}><span className="sm-dot g" />{t.demo.good}</button>
        <button type="button" aria-pressed={who === "bad"} onClick={() => choose("bad")}><span className="sm-dot r" />{t.demo.bad}</button>
        <small>{t.demo.note}</small>
      </div>
      <div className="sm-verdict" aria-live={touched ? "polite" : "off"}>
        <Lights level={red ? "red" : "green"} />
        <div className={`sm-vtext${red ? " is-red" : ""}`}>
          <div aria-hidden={red}><p className="g">{t.demo.green}</p></div>
          <div aria-hidden={!red}><p className="r">{t.demo.red}</p><small>{t.demo.quiet}</small></div>
        </div>
      </div>
      <div className={`sm-phone${red ? " is-red" : " is-green"}`} aria-hidden="true">
        <span className="sm-badge">{t.demo.badge}</span>
        <div className="sm-phone-top"><Mark size={18} /><span>{t.demo.pay}</span></div>
        <div className="sm-field"><span>{t.demo.email}</span><b>{t.demo[who]}</b></div>
        <div className="sm-pays">
          <div className={`sm-pay sm-pay-cod${red ? " gone" : " sel"}`}><i /><span><span className="lbl">{t.demo.cod}</span><em>{t.demo.hidden}</em></span></div>
          <div className={`sm-pay${red ? " sel" : ""}`}><i />{t.demo.card}</div>
        </div>
        <div className="sm-place">{t.demo.place}</div>
      </div>
    </div>
  );
}

function Tile({ cls, children }: { cls: string; children: React.ReactNode }) {
  const [ref, inView] = useInView<HTMLElement>(0.4);
  return <article ref={ref} className={`sm-tile ${cls}${inView ? " is-in" : ""}`}>{children}</article>;
}

function Bento({ t }: { t: T }) {
  const f = t.feat.items;
  return (
    <div className="sm-bento">
      <Tile cls="sm-t-cod">
        <div className="sm-viz">
          <div className="sm-mini-pay strike"><i />{t.demo.cod}</div>
          <div className="sm-mini-pay sel"><i />{t.demo.card}</div>
        </div>
        <div><h3>{f[0].t}</h3><p>{f[0].d}</p></div>
      </Tile>
      <Tile cls="sm-t-net">
        <div className="sm-viz">
          <svg viewBox="0 0 220 110" className="sm-net" aria-hidden="true">
            <g className="lines"><line x1="110" y1="55" x2="30" y2="22" /><line x1="110" y1="55" x2="190" y2="20" /><line x1="110" y1="55" x2="40" y2="92" /><line x1="110" y1="55" x2="186" y2="90" /></g>
            <circle cx="30" cy="22" r="9" className="n" /><circle cx="190" cy="20" r="9" className="n hit" /><circle cx="40" cy="92" r="9" className="n hit" /><circle cx="186" cy="90" r="9" className="n hit" />
            <circle cx="110" cy="55" r="16" className="c" />
          </svg>
          <span className="sm-chip r">{t.viz.net}</span>
        </div>
        <h3>{f[1].t}</h3><p>{f[1].d}</p>
      </Tile>
      <Tile cls="sm-t-list">
        <div className="sm-viz sm-rows">
          {t.viz.list.map((s, i) => <div key={s} style={{ transitionDelay: `${i * 140}ms` }}><span>{s}</span><span className="sm-chip">{t.viz.added}</span></div>)}
        </div>
        <h3>{f[2].t}</h3><p>{f[2].d}</p>
      </Tile>
      <Tile cls="sm-t-mail">
        <div className="sm-viz">
          <div className="sm-notif back" aria-hidden="true" />
          <div className="sm-notif"><Mark size={26} /><div><b>{t.viz.alert}</b><span>{t.orders.rows[2].why}</span></div></div>
        </div>
        <h3>{f[3].t}</h3><p>{f[3].d}</p>
      </Tile>
      <Tile cls="sm-t-path">
        <div className="sm-viz">
          <ol className="sm-path">{t.viz.path.map((s, i) => <li key={s} style={{ transitionDelay: `${i * 180}ms` }}>{s}</li>)}</ol>
        </div>
        <h3>{f[4].t}</h3><p>{f[4].d}</p>
      </Tile>
    </div>
  );
}

/** The big number counts up once when it comes into view (the source stays next to it). */
function CountUp({ value }: { value: string }) {
  const m = /^(.*?)(\d+)([.,](\d+))?(.*)$/.exec(value);
  const [ref, inView] = useInView<HTMLParagraphElement>(0.6);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!m || !inView || reduced()) return;
    const [, pre, int, , dec, post] = m;
    const sep = value.includes(",") ? "," : ".";
    const target = Number(int + "." + (dec || "0"));
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1300);
      const v = target * (1 - Math.pow(1 - p, 3));
      const txt = dec ? v.toFixed(dec.length).replace(".", sep) : String(Math.round(v));
      setShown(pre + txt + post);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return <p className="sm-num" ref={ref} aria-label={value}><span aria-hidden="true">{shown}</span></p>;
}

const DEMO_KEY = "semafor-demo";
async function hmacHex(text: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(DEMO_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(text));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** What goes into the network: the real normalization (core/normalize) and a keyed hash, computed in the browser only. */
function Fingerprint({ t, lang }: { t: T; lang: Lang }) {
  const [raw, setRaw] = useState("");
  const [hash, setHash] = useState("");
  const norm = useMemo(() => {
    const s = raw.trim();
    if (!s) return null;
    if (s.includes("@")) { const n = normEmail(s); return n ? { kind: "email", n } : null; }
    const n = normPhone(s, PHONE_CC[lang]);
    return n ? { kind: "phone", n } : null;
  }, [raw, lang]);
  useEffect(() => {
    let live = true;
    if (!norm || typeof crypto === "undefined" || !crypto.subtle) { setHash(""); return; }
    hmacHex(`${norm.kind}:${norm.n}`).then((h) => { if (live) setHash(h); });
    return () => { live = false; };
  }, [norm]);
  const local = t.fp.ph.split("@")[0].replace(/\+.*/, "").replace(/\./g, "").toLowerCase();
  const tries = [t.fp.ph, `${local}@gmail.com`, t.fp.ph.toUpperCase()];
  return (
    <div className="sm-fp">
      <div className="sm-fp-in">
        <label htmlFor="fp-in">{t.fp.label}</label>
        <input id="fp-in" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={t.fp.ph} autoComplete="off" spellCheck={false} />
        <div className="sm-fp-try">{tries.map((s, i) => <button type="button" key={i} onClick={() => setRaw(s)}>{s}</button>)}</div>
      </div>
      <div className="sm-fp-out" aria-live="polite">
        <div className="sm-fp-step"><span>{t.fp.s1}</span><code>{norm ? norm.n : raw.trim() ? t.fp.bad : "—"}</code></div>
        <div className="sm-fp-step sm-fp-hash"><span>{t.fp.s2}</span><code>{hash ? hash.match(/.{1,8}/g)!.join(" ") : "—"}</code></div>
        <p>{t.fp.same}</p>
        <small>{t.fp.key}</small>
      </div>
    </div>
  );
}

function Calculator({ t, lang }: { t: T; lang: Lang }) {
  const c = t.calc;
  const lei = c.cur === "lei";
  const stat = t.stat ? Number((/(\d+)/.exec(t.stat.value) || [])[1]) : NaN;
  const [v, setV] = useState({ orders: "300", cod: Number.isFinite(stat) && lang === "ro" ? String(stat) : "", ref: "", ship: "" });
  const n = (s: string) => Number(String(s).replace(",", "."));
  const ok = [v.orders, v.cod, v.ref, v.ship].every((s) => s !== "" && Number.isFinite(n(s)) && n(s) >= 0);
  const cost = ok ? n(v.orders) * (n(v.cod) / 100) * (n(v.ref) / 100) * n(v.ship) : 0;
  const price = lei ? PLANS.start.lei : PLANS.start.lei * EUR_PER_LEI;
  const breakEven = ok && n(v.ship) > 0 ? Math.max(1, Math.ceil(price / n(v.ship))) : null;
  const fmt = new Intl.NumberFormat(lang === "en" ? "en-GB" : lang, { maximumFractionDigits: 0 });
  const money = (x: number) => (lei ? `${fmt.format(x)} lei` : `${fmt.format(x)} €`);
  const field = (k: keyof typeof v, label: string, ph: string) => (
    <label className="sm-calc-f" key={k}><span>{label}</span>
      <input inputMode="decimal" value={v[k]} placeholder={`${c.ex} ${ph}`} onChange={(e) => setV({ ...v, [k]: e.target.value.replace(/[^\d.,]/g, "") })} />
    </label>
  );
  return (
    <div className="sm-calc">
      <div className="sm-calc-fields">
        {field("orders", c.orders, "300")}
        {field("cod", c.cod, "50")}
        {field("ref", c.ref, "10")}
        {field("ship", `${c.ship} (${lei ? "lei" : "€"})`, lei ? "30" : "6")}
      </div>
      <div className="sm-calc-out" aria-live="polite">
        {ok ? (
          <>
            <span>{c.res}</span>
            <b>{money(cost)}</b>
            <span>{c.per}</span>
            {breakEven && <p>{c.pay} <strong>{breakEven}</strong> {c.payU}.</p>}
            {n(v.orders) > 1000 && <p className="sm-calc-pro">{c.pro}</p>}
          </>
        ) : <p className="sm-calc-wait">{c.fill}</p>}
      </div>
    </div>
  );
}

function Dashboard({ t }: { t: T }) {
  const lv = t.orders.lv;
  const count = (l: string) => t.orders.rows.filter((r) => r.level === l).length;
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  return (
    <div className={`sm-window${inView ? " is-in" : ""}`} ref={ref}>
      <div className="sm-win-bar" aria-hidden="true"><i /><i /><i /><span>semaforapp.com/app</span></div>
      <div className="sm-win-body">
        <div className="sm-win-head">
          <span className="sm-brand"><Mark size={22} /><span>Semafor</span></span>
          <span className="sm-badge">{t.demo.badge}</span>
        </div>
        <div className="sm-kpis">
          {(["green", "yellow", "red"] as const).map((l) => (
            <div key={l} className="sm-kpi"><span className={`sm-dot ${l[0]}`} />{lv[l]}<b>{count(l)}</b></div>
          ))}
        </div>
        <div className="sm-table" role="table" aria-label={t.orders.title}>
          <div className="sm-tr sm-th" role="row">{t.orders.head.map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
          {t.orders.rows.map((r, i) => (
            <div className="sm-tr" role="row" key={r.no} style={{ transitionDelay: `${200 + i * 180}ms` }}>
              <span role="cell" className="sm-no">{r.no}</span>
              <span role="cell" className="sm-name">{r.name}</span>
              <span role="cell" className="sm-amt">{r.total}</span>
              <span role="cell" className="sm-lv"><Lights level={r.level} /><b className={`c-${r.level}`}>{lv[r.level]}</b><small>{r.why}</small></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** <details> menus close on Escape, on a tap outside and after choosing a link. */
function useDismiss() {
  useEffect(() => {
    const close = (except?: Node | null) => document.querySelectorAll<HTMLDetailsElement>("details.sm-pop[open]").forEach((d) => { if (!except || !d.contains(except)) d.open = false; });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const down = (e: PointerEvent) => close(e.target as Node);
    const clickLink = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("details.sm-pop a")) close(); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    document.addEventListener("click", clickLink);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down); document.removeEventListener("click", clickLink); };
  }, []);
}

function LangMenu({ lang }: { lang: Lang }) {
  return (
    <details className="sm-lang sm-pop">
      <summary aria-label={LANG_NAME[lang]}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M2 10h16M10 2c2.5 2.5 2.5 13.5 0 16M10 2c-2.5 2.5-2.5 13.5 0 16" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>{lang.toUpperCase()}</summary>
      <ul>{LANGS.map((l) => <li key={l}><a href={`/${l}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}>{LANG_NAME[l]}</a></li>)}</ul>
    </details>
  );
}

export function Landing({ lang }: { lang: Lang }) {
  const t = T[lang];
  const reg = (plan?: string) => `/register?lang=${lang}${plan ? `&plan=${plan}` : ""}`;
  useDismiss();
  const [js, setJs] = useState(false);
  useEffect(() => setJs(true), []);
  return (
    <div className={`sm${js ? " js" : ""}`} lang={lang}>
      <header className="sm-top">
        <a className="sm-brand" href={`/${lang}`}><Mark size={30} /><span>Semafor</span></a>
        <nav className="sm-nav" aria-label="Semafor">
          <a href="#how">{t.nav.how}</a>
          <a href="#features">{t.nav.features}</a>
          <a href="#pricing">{t.nav.pricing}</a>
          <a href="#faq">{t.nav.faq}</a>
        </nav>
        <div className="sm-top-end">
          <LangMenu lang={lang} />
          <a className="sm-link" href={`/login?lang=${lang}`}>{t.nav.login}</a>
          <a className="sm-btn sm-btn-s" href={reg()}><span className="l">{t.nav.start}</span><span className="s">{t.nav.short}</span></a>
          <details className="sm-menu sm-pop">
            <summary aria-label={t.nav.menu}><i /><i /><i /></summary>
            <nav aria-label={t.nav.menu}>
              <a href="#how">{t.nav.how}</a>
              <a href="#features">{t.nav.features}</a>
              <a href="#pricing">{t.nav.pricing}</a>
              <a href="#faq">{t.nav.faq}</a>
              <a href={`/login?lang=${lang}`} className="sm-menu-login">{t.nav.login}</a>
            </nav>
          </details>
        </div>
      </header>

      <main>
        <section className="sm-hero">
          <div className="sm-hero-img" aria-hidden="true">
            <picture>
              <source media="(max-width: 760px)" srcSet="/landing/hero-m.webp" type="image/webp" />
              <source srcSet="/landing/hero.webp" type="image/webp" />
              <img src="/landing/hero.jpg" alt="" fetchPriority="high" />
            </picture>
            <picture className="sm-hero-g">
              <source media="(max-width: 760px)" srcSet="/landing/hero-m-g.webp" type="image/webp" />
              <img src="/landing/hero-g.webp" alt="" />
            </picture>
            <picture className="sm-hero-r">
              <source media="(max-width: 760px)" srcSet="/landing/hero-m-r.webp" type="image/webp" />
              <img src="/landing/hero-r.webp" alt="" />
            </picture>
          </div>
          <div className="sm-hero-text">
            <h1>{t.hero.h1}</h1>
            <p className="sm-lead">{t.hero.sub}</p>
            <div className="sm-cta">
              <a className="sm-btn" href={reg()}>{t.hero.cta}</a>
              <span>{t.hero.note}</span>
            </div>
          </div>
        </section>

        <Platforms t={t} />

        <section className="sm-sec sm-center" id="demo">
          <h2>{t.demo.title}</h2>
          <p className="sm-sub">{t.demo.sub}</p>
          <Demo t={t} />
        </section>

        {t.stat && (
          <section className="sm-stat">
            <CountUp value={t.stat.value} />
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

        <section className="sm-sec sm-dash">
          <div className="sm-head">
            <h2>{t.orders.title}</h2>
            <p>{t.orders.sub}</p>
          </div>
          <Dashboard t={t} />
        </section>

        <section className="sm-sec">
          <div className="sm-head">
            <h2>{t.fp.title}</h2>
            <p>{t.fp.sub}</p>
          </div>
          <Fingerprint t={t} lang={lang} />
          <div className="sm-trust">
            <div className="sm-trust-head"><Mark size={44} /><h2>{t.trust.title}</h2></div>
            <ul>{t.trust.items.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        </section>

        <section className="sm-sec">
          <div className="sm-head">
            <h2>{t.calc.title}</h2>
            <p>{t.calc.sub}</p>
          </div>
          <Calculator t={t} lang={lang} />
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
                <a className={`sm-btn${k === "pro" ? " sm-btn-light" : ""}`} href={reg(k)}>{t.price.cta}</a>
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
          <a className="sm-btn" href={reg()}>{t.hero.cta}</a>
        </section>
      </main>

      <footer className="sm-foot">
        <a className="sm-brand" href={`/${lang}`}><Mark size={22} /><span>Semafor</span></a>
        <nav aria-label={t.nav.menu}>{LANGS.map((l) => <a key={l} href={`/${l}`} hrefLang={l} lang={l}>{LANG_NAME[l]}</a>)}</nav>
        <span>© 2026 Semafor. <a href="https://db-ip.com" target="_blank" rel="noopener">{t.foot.geo}</a></span>
      </footer>
    </div>
  );
}
