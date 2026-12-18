import { render } from "preact";
import { useEffect, useState } from "preact/hooks";
import { APP, LEVELS, KINDS, api, tr, lang } from "./shared.js";

export default async () => { render(<Block />, document.body); };

const title = (level) => (LEVELS.includes(level) ? tr(`title.${level}`) : level);
const kind = (k) => (KINDS.includes(k) ? tr(`kind.${k}`) : k);

function Block() {
  const orderId = shopify.data.selected?.[0]?.id;
  const [st, setSt] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!orderId) return;
    api(`/api/order-block?orderId=${encodeURIComponent(orderId)}&lang=${lang()}`).then(setSt).catch((e) => setErr(String(e.message || e)));
  }, [orderId]);

  return (
    <s-admin-block heading="Semafor">
      {err && <s-banner tone="critical">{err}</s-banner>}
      {!st && !err && <s-spinner accessibilityLabel={tr("checking")} />}
      {st && (
        <s-stack direction="inline" gap="base" alignItems="center">
          <s-box inlineSize="64px">
            <s-image src={`${APP}/light/${st.level}`} alt={title(st.level)} aspectRatio="100/260" objectFit="contain" />
          </s-box>
          <s-stack gap="small-200">
            <s-heading>{title(st.level)}</s-heading>
            {(st.matches || []).map((m, i) => (
              <s-text key={i} color="subdued">{m.kind === "device" || m.kind === "order" ? m.normalized : `${kind(m.kind)}: ${m.normalized} (${m.reason})`}</s-text>
            ))}
            {st.networkShops > 0 && <s-text color="subdued">{tr("network", { n: st.networkShops })}</s-text>}
            {st.inList
              ? <s-text>{tr("inList")}</s-text>
              : <s-text color="subdued">{tr("howToAdd")}</s-text>}
          </s-stack>
        </s-stack>
      )}
      {st && <Origin o={st.origin} />}
    </s-admin-block>
  );
}

const CHANNELS = ["meta_ads", "google_ads", "google_shopping", "google", "email", "instagram", "facebook", "tiktok", "direct", "other", "unknown"];

/** Where the buyer came from: channel, campaign / ad, and the picture they saw (ad cover or product photo in Google). */
function Origin({ o }) {
  if (!o) return null;
  const ch = CHANNELS.includes(o.channel) ? o.channel : "unknown";
  const when = o.at ? new Date(o.at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  const campaign = o.campaignName || (o.channel === "google_ads" ? o.campaign : null);
  const ad = o.adName;
  return (
    <s-stack gap="small-200" paddingBlockStart="base">
      <s-divider />
      <s-text color="subdued">{tr("src.heading")}</s-text>
      <s-stack direction="inline" gap="base" alignItems="center">
        {o.image && (
          <s-box inlineSize="88px">
            <s-image src={o.image} alt={o.product || ad || tr(`src.${ch}`)} aspectRatio="1/1" objectFit="cover" borderRadius="base" />
          </s-box>
        )}
        <s-stack gap="small-200">
          <s-heading>{tr(`src.${ch}`)}</s-heading>
          {campaign && <s-text>{tr("src.campaign", { name: campaign })}</s-text>}
          {ad && ad !== campaign && <s-text>{tr("src.ad", { name: ad })}</s-text>}
          {o.product && (ch === "google_shopping" || ch === "google_ads") && <s-text>{tr("src.product", { name: o.product })}</s-text>}
          {(when || o.landing) && (
            <s-text color="subdued">{[when, o.touch ? tr(`src.${o.touch}`) : "", o.landing ? tr("src.landed", { page: o.landing }) : ""].filter(Boolean).join(" · ")}</s-text>
          )}
          {o.referrer && ch === "other" && <s-text color="subdued">{tr("src.from", { site: o.referrer })}</s-text>}
          {o.also && o.also !== o.channel && CHANNELS.includes(o.also) && o.also !== "direct" && o.also !== "unknown" && (
            <s-text color="subdued">+ {tr(`src.${o.also}`)}</s-text>
          )}
          {o.link && <s-link href={o.link} target="_blank">{tr("src.preview")}</s-link>}
          {!o.ready && ch === "unknown" && <s-text color="subdued">{tr("src.notReady")}</s-text>}
        </s-stack>
      </s-stack>
    </s-stack>
  );
}
