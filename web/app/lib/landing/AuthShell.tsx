import type { ReactNode } from "react";
import { useState } from "react";
import { Mark } from "./Landing";
import type { Lang } from "./i18n";

export function AuthShell({ lang, title, children }: { lang: Lang; title: string; children: ReactNode }) {
  return (
    <div className="sm sm-auth" lang={lang}>
      <div className="sm-auth-card">
        <a className="sm-brand" href={`/${lang}`}><Mark size={30} /><span>Semafor</span></a>
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function Field({ id, label, note, children }: { id: string; label: string; note?: string; children: ReactNode }) {
  return (
    <div className="sm-af">
      <label htmlFor={id}>{label}{note && <span> ({note})</span>}</label>
      {children}
    </div>
  );
}

export function Password({ id, auto, show, hide }: { id: string; auto: string; show: string; hide: string }) {
  const [vis, setVis] = useState(false);
  return (
    <div className="sm-pw">
      <input id={id} name="password" type={vis ? "text" : "password"} required minLength={auto === "new-password" ? 8 : undefined} autoComplete={auto} />
      <button type="button" onClick={() => setVis((v) => !v)} aria-pressed={vis}>{vis ? hide : show}</button>
    </div>
  );
}
