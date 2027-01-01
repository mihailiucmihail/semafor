// Is a cart / checkout from a person or a robot? Pure rules — the DNS lookups live in app/semafor/bot.server.ts.
// Used on the owner page «Реклама» → Корзины, so robots (Google's shopping checker, price scrapers, test browsers
// in data centres) are not counted as buyers.

export type BotInfo = { kind: 'bot' | 'datacenter'; label: string } | null;

/** Robots that say who they are in the User-Agent. */
const UA_BOTS: [RegExp, string][] = [
  [/Storebot-Google|Google-InspectionTool|AdsBot-Google|Googlebot|Mediapartners-Google|GoogleOther|Google-Read-Aloud/i, 'Google (проверка товаров)'],
  [/facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher/i, 'Meta (проверка каталога)'],
  [/bingbot|BingPreview|adidxbot|msnbot/i, 'Bing'],
  [/Applebot/i, 'Apple'],
  [/PinterestBot|Pinterest\/\d/i, 'Pinterest'],
  [/TikTokSpider|Bytespider/i, 'TikTok / ByteDance'],
  [/YandexBot|YandexMetrika/i, 'Yandex'],
  [/AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|DataForSeoBot|BLEXBot|SeznamBot/i, 'SEO-сканер'],
  [/Chrome-Lighthouse|Lighthouse|PageSpeed|GTmetrix|Pingdom|UptimeRobot/i, 'Проверка скорости'],
  [/HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|webdriver/i, 'Автоматический браузер'],
  [/python-requests|python-urllib|aiohttp|curl\/|Wget|Go-http-client|okhttp|axios|node-fetch|Java\/|libwww|Scrapy/i, 'Скрипт'],
  [/\b(bot|crawler|spider|scraper)\b/i, 'Робот'],
];

export function uaBot(ua: string | null | undefined): BotInfo {
  const s = String(ua ?? '');
  if (!s.trim()) return null;
  for (const [re, label] of UA_BOTS) if (re.test(s)) return { kind: 'bot', label };
  return null;
}

/** Host names (reverse DNS of the IP) of crawlers and of data centres, where real shoppers don't browse from. */
const HOST_BOTS: [RegExp, BotInfo][] = [
  [/\.googlebot\.com$|^crawl-[\d-]+\.googlebot\.com$|^rate-limited-proxy-.*\.google\.com$|\.crawl\.google\.com$/i, { kind: 'bot', label: 'Google (проверка товаров)' }],
  [/\.fbsv\.net$|\.tfbnw\.net$|\.facebook\.com$/i, { kind: 'bot', label: 'Meta (проверка каталога)' }],
  [/\.search\.msn\.com$/i, { kind: 'bot', label: 'Bing' }],
  [/\.applebot\.apple\.com$/i, { kind: 'bot', label: 'Apple' }],
  [/\.bytedance\.com$|\.tiktok\.com$/i, { kind: 'bot', label: 'TikTok / ByteDance' }],
  [/amazonaws\.com$|\.compute\.internal$/i, { kind: 'datacenter', label: 'Сервер Amazon (AWS)' }],
  [/googleusercontent\.com$/i, { kind: 'datacenter', label: 'Сервер Google Cloud' }],
  [/cloudapp\.(net|azure\.com)$|azure/i, { kind: 'datacenter', label: 'Сервер Microsoft Azure' }],
  [/your-server\.de$|hetzner|clients\.your-server/i, { kind: 'datacenter', label: 'Сервер Hetzner' }],
  [/\.ovh\.(net|com|ca)$|ip-\d+-\d+-\d+\.eu$|\.kimsufi\.com$|\.ovh$/i, { kind: 'datacenter', label: 'Сервер OVH' }],
  [/digitalocean/i, { kind: 'datacenter', label: 'Сервер DigitalOcean' }],
  [/linode|akamaitechnologies|members\.linode/i, { kind: 'datacenter', label: 'Сервер Linode / Akamai' }],
  [/vultr|choopa/i, { kind: 'datacenter', label: 'Сервер Vultr' }],
  [/contabo|vmi\d+\./i, { kind: 'datacenter', label: 'Сервер Contabo' }],
  [/oraclecloud|oraclevcn/i, { kind: 'datacenter', label: 'Сервер Oracle Cloud' }],
  [/scaleway|online\.net/i, { kind: 'datacenter', label: 'Сервер Scaleway' }],
  [/leaseweb|m247|datacamp|cdn77|servers\.com|hostinger|ionos|1and1|netcup|hosteurope|alibaba|aliyun/i, { kind: 'datacenter', label: 'Сервер хостинга' }],
];

export function hostBot(host: string | null | undefined): BotInfo {
  const h = String(host ?? '').toLowerCase().replace(/\.$/, '');
  if (!h) return null;
  for (const [re, info] of HOST_BOTS) if (re.test(h)) return info;
  return null;
}

/** A person's cart, or which robot: the User-Agent first, then the IP's host name. */
export function botOf(ua: string | null | undefined, host: string | null | undefined): BotInfo {
  return uaBot(ua) ?? hostBot(host);
}
