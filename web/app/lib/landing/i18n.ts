// Landing page texts (23.12.2026, the owner: «очень премиальную страницу… английский, румынский, болгарский, греческий…
// посмотри, где есть рамбурсы… добавить еще какие-то языки… язык по стране посетителя»).
// Languages: the cash-on-delivery markets (ECDB 2025: GR 85.6 %, BG 80.3 %, SK 80.1 %, PL 60.7 % of shops offer COD;
// RO ≈ 51 % of online orders paid on delivery, peak 2025) + HU, CZ, HR where COD is common, + English for everyone else.
// Facts only from what Semafor Web does (README, app/lib/*): no claim that is not in the code.

export const LANGS = ["ro", "en", "bg", "el", "hu", "cs", "sk", "pl", "hr"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAME: Record<Lang, string> = { ro: "Română", en: "English", bg: "Български", el: "Ελληνικά", hu: "Magyar", cs: "Čeština", sk: "Slovenčina", pl: "Polski", hr: "Hrvatski" };
export const COUNTRY_LANG: Record<string, Lang> = { RO: "ro", MD: "ro", BG: "bg", GR: "el", CY: "el", HU: "hu", CZ: "cs", SK: "sk", PL: "pl", HR: "hr", BA: "hr" };
export const isLang = (s: string | undefined): s is Lang => !!s && (LANGS as readonly string[]).includes(s);

type Row = { no: string; name: string; level: "green" | "yellow" | "red"; why: string; total: string };
export interface T {
  title: string; desc: string;
  nav: { how: string; features: string; pricing: string; faq: string; login: string; start: string; short: string; menu: string };
  hero: { h1: string; sub: string; cta: string; note: string };
  demo: { title: string; sub: string; badge: string; note: string; hidden: string; label: string; good: string; bad: string; email: string; pay: string; cod: string; card: string; place: string; green: string; red: string; quiet: string };
  stat?: { value: string; text: string; src: string; href: string };
  how: { title: string; steps: { t: string; d: string }[] };
  feat: { title: string; items: { t: string; d: string }[] };
  viz: { net: string; list: string[]; added: string; alert: string; path: string[] };
  fp: { title: string; sub: string; label: string; ph: string; s1: string; s2: string; same: string; key: string; bad: string };
  calc: { title: string; sub: string; orders: string; cod: string; ref: string; ship: string; cur: string; res: string; per: string; pay: string; payU: string; pro: string; fill: string; ex: string };
  orders: { title: string; sub: string; head: [string, string, string, string]; rows: Row[]; lv: { green: string; yellow: string; red: string } };
  trust: { title: string; items: string[] };
  plat: { title: string; text: string };
  price: { title: string; sub: string; month: string; start: string[]; pro: string[]; both: string; cta: string; eur: boolean; billing: string };
  faq: { title: string; items: { q: string; a: string }[] };
  end: { title: string; sub: string };
  foot: { geo: string };
}


export const T: Record<Lang, T> = {
 "en": {
  "title": "Semafor — stop refused cash-on-delivery parcels",
  "desc": "Semafor checks every new order against your blacklist and a network of online stores, and hides cash on delivery from buyers who refuse parcels. For Gomag, MerchantPro, WooCommerce and Shopify.",
  "nav": {
   "how": "How it works",
   "features": "Features",
   "pricing": "Pricing",
   "faq": "Questions",
   "login": "Log in",
   "start": "Start free",
   "short": "Start free",
   "menu": "Menu"
  },
  "hero": {
   "h1": "Ship only to people who accept the parcel.",
   "sub": "Semafor recognises buyers who refuse parcels and hides cash on delivery from them. You ship with peace of mind.",
   "cta": "Try free for 14 days",
   "note": "No card needed. Ready in minutes."
  },
  "demo": {
   "label": "Try it: pick a buyer",
   "good": "anna.smith@example.com",
   "bad": "returned.parcels@example.com",
   "email": "E-mail",
   "pay": "Payment",
   "cod": "Cash on delivery",
   "card": "Card",
   "place": "Place order",
   "green": "No reports. Cash on delivery stays.",
   "red": "Refused parcels in 3 stores. Cash on delivery is hidden; card payment stays.",
   "quiet": "No public accusations: the buyer only sees card payment.",
   "title": "See it work",
   "sub": "Pick a buyer. Semafor decides on the spot what they see at checkout.",
   "badge": "Example",
   "note": "Made-up addresses, for demonstration only.",
   "hidden": "hidden for this buyer"
  },
  "stat": {
   "value": "85.6%",
   "text": "of online stores in Greece offer cash on delivery, 80.3% in Bulgaria, and in Romania about half of all online orders are paid on delivery.",
   "src": "ECDB, 2025",
   "href": "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096"
  },
  "how": {
   "title": "Up and running in three steps",
   "steps": [
    {
     "t": "Connect your store",
     "d": "Gomag, MerchantPro, WooCommerce or Shopify. No developer needed."
    },
    {
     "t": "Semafor checks every order",
     "d": "Against your list and the network of stores."
    },
    {
     "t": "You decide",
     "d": "Green: ship it. Red: ask for card payment, or don't ship."
    }
   ]
  },
  "feat": {
   "title": "Everything that protects you from refused parcels",
   "items": [
    {
     "t": "Cash on delivery disappears for risky buyers",
     "d": "A red buyer only sees card payment. No messages, no arguments."
    },
    {
     "t": "A network of stores",
     "d": "When another store had trouble with the same buyer, you know too."
    },
    {
     "t": "Your own blacklist",
     "d": "Add a buyer once. Semafor recognises them by e-mail, phone or address."
    },
    {
     "t": "E-mail alerts",
     "d": "Every red order lands in your inbox right away."
    },
    {
     "t": "Every visitor's path",
     "d": "See what they looked at, what they added to the cart and where they gave up."
    }
   ]
  },
  "orders": {
   "title": "Your orders, at a glance",
   "sub": "Each new order is checked within minutes. Red and yellow come with the reason.",
   "head": [
    "Order",
    "Buyer",
    "Total",
    "Semafor"
   ],
   "lv": {
    "green": "Green",
    "yellow": "Yellow",
    "red": "Red"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Anna Smith",
     "total": "€49.00",
     "level": "green",
     "why": "No reports"
    },
    {
     "no": "#1043",
     "name": "Mark Taylor",
     "total": "€86.50",
     "level": "yellow",
     "why": "Reported by 1 store"
    },
    {
     "no": "#1044",
     "name": "Paul Jones",
     "total": "€132.00",
     "level": "red",
     "why": "Refused parcel, 3 stores"
    },
    {
     "no": "#1045",
     "name": "Laura Brown",
     "total": "€27.90",
     "level": "green",
     "why": "No reports"
    }
   ]
  },
  "trust": {
   "title": "The network never sees your customers' data",
   "items": [
    "Stores share only irreversible fingerprints (hashes), never names, addresses or numbers.",
    "Each store has one vote per buyer.",
    "A name alone never blocks anyone.",
    "Leave the network whenever you want."
   ]
  },
  "plat": {
   "title": "Works with your platform",
   "text": "On Gomag and MerchantPro without an API key, on any subscription."
  },
  "price": {
   "title": "Simple pricing",
   "sub": "14 days free with everything included. Then pick a plan.",
   "month": "/ month",
   "start": [
    "Up to 1,000 checked orders a month",
    "1 store"
   ],
   "pro": [
    "Unlimited orders",
    "Up to 5 stores"
   ],
   "both": "Both plans: blacklist, store network, cash on delivery hiding, e-mail alerts, visitor statistics.",
   "cta": "Start free",
   "eur": true,
   "billing": "Billed in Romanian lei; the euro amount is approximate."
  },
  "faq": {
   "title": "Questions",
   "items": [
    {
     "q": "Do I need an API key?",
     "a": "No. On Gomag and MerchantPro one line of code on your site is enough, on any subscription. With an API key, Semafor also writes a tag or note on the order in your store."
    },
    {
     "q": "What happens if Semafor doesn't respond?",
     "a": "Checkout works as usual: cash on delivery stays available and the order goes through. At most it waits 3 seconds, once. Orders are checked automatically when Semafor is back."
    },
    {
     "q": "Does the buyer see that cash on delivery was removed?",
     "a": "No message and no accusation is shown. Cash on delivery simply isn't offered, and card payment stays. We recommend mentioning order checks in your store's privacy policy."
    },
    {
     "q": "What is shared with other stores?",
     "a": "Only irreversible fingerprints (hashes) of the e-mail, phone, and name with address, plus the reason. Never readable personal data."
    },
    {
     "q": "Can a good customer be blocked by mistake?",
     "a": "A name alone never counts, and name with address is at most yellow. Red needs an e-mail or phone match, or reports from as many stores as you choose."
    },
    {
     "q": "What happens after the 14 days?",
     "a": "You choose Start or Pro and pay by card. Without a plan, Semafor stops checking new orders; your list stays."
    }
   ]
  },
  "end": {
   "title": "Fewer refused parcels, from the first checked order.",
   "sub": "Connect your store in a few minutes. The first 14 days are free."
  },
  "foot": {
   "geo": "IP geolocation by DB-IP"
  },
  "viz": {
   "net": "Reported by 3 stores",
   "list": [
    "E-mail",
    "Phone",
    "Name and address"
   ],
   "added": "On your list",
   "alert": "Red order #1044",
   "path": [
    "Product page",
    "Added to cart",
    "Left the checkout"
   ]
  },
  "fp": {
   "title": "What goes into the network",
   "sub": "Type an e-mail or a phone number. Semafor brings it to one standard form and turns it into a fingerprint it can't be rebuilt from. Everything is calculated here in your browser; nothing is sent.",
   "label": "E-mail or phone",
   "ph": "John.Smith+promo@Gmail.com",
   "s1": "One standard form",
   "s2": "The fingerprint that goes into the network",
   "same": "Try another spelling of the same address: the fingerprint stays the same.",
   "key": "Here we use a demo key; the server uses a secret one.",
   "bad": "Type a valid e-mail or phone number."
  },
  "calc": {
   "title": "What refused parcels cost you",
   "sub": "Enter your store's numbers. The calculation stays on this page.",
   "orders": "Orders per month",
   "cod": "Paid cash on delivery (%)",
   "ref": "Refused, of cash-on-delivery orders (%)",
   "ship": "Shipping both ways for one parcel",
   "cur": "€",
   "res": "Refused parcels cost you",
   "per": "a month",
   "pay": "Semafor Start pays for itself if it stops",
   "payU": "refused parcels a month",
   "pro": "Above 1,000 orders a month you need the Pro plan.",
   "fill": "Fill in all four fields.",
   "ex": "e.g."
  }
 },
 "ro": {
  "title": "Semafor — oprește coletele refuzate la ramburs",
  "desc": "Semafor verifică fiecare comandă nouă după lista ta neagră și după rețeaua de magazine online și ascunde plata ramburs clienților care refuză coletele. Pentru Gomag, MerchantPro, WooCommerce și Shopify.",
  "nav": {
   "how": "Cum funcționează",
   "features": "Funcții",
   "pricing": "Prețuri",
   "faq": "Întrebări",
   "login": "Intră în cont",
   "start": "Începe gratuit",
   "short": "Începe",
   "menu": "Meniu"
  },
  "hero": {
   "h1": "Trimite colete doar celor care le ridică.",
   "sub": "Semafor recunoaște clienții care refuză coletele și le ascunde plata ramburs. Tu trimiți liniștit.",
   "cta": "Încearcă gratuit 14 zile",
   "note": "Fără card. Gata în câteva minute."
  },
  "demo": {
   "label": "Încearcă: alege un client",
   "good": "maria.ionescu@example.com",
   "bad": "colet.refuzat@example.com",
   "email": "E-mail",
   "pay": "Plată",
   "cod": "Ramburs la curier",
   "card": "Card",
   "place": "Trimite comanda",
   "green": "Fără semnalări. Rambursul rămâne.",
   "red": "Colete refuzate în 3 magazine. Rambursul e ascuns, plata cu cardul rămâne.",
   "quiet": "Fără acuzații publice: clientul vede doar plata cu cardul.",
   "title": "Vezi cum lucrează",
   "sub": "Alege un client. Semafor hotărăște pe loc ce vede el la plată.",
   "badge": "Exemplu",
   "note": "Adrese fictive, doar pentru demonstrație.",
   "hidden": "ascuns pentru acest client"
  },
  "stat": {
   "value": "≈ 51%",
   "text": "din comenzile online din România se plătesc ramburs, în sezonul de vârf 2025. Fiecare colet refuzat înseamnă transport plătit de două ori.",
   "src": "Elogy, 2025",
   "href": "https://elogy.io/en/cash-on-delivery-in-eastern-europe/"
  },
  "how": {
   "title": "Pornești în trei pași",
   "steps": [
    {
     "t": "Conectezi magazinul",
     "d": "Gomag, MerchantPro, WooCommerce sau Shopify. Fără programator."
    },
    {
     "t": "Semafor verifică fiecare comandă",
     "d": "După lista ta și după rețeaua de magazine."
    },
    {
     "t": "Tu decizi",
     "d": "Verde: trimiți. Roșu: ceri plata cu cardul sau nu trimiți."
    }
   ]
  },
  "feat": {
   "title": "Tot ce te apără de coletele refuzate",
   "items": [
    {
     "t": "Rambursul dispare pentru clienții riscanți",
     "d": "Clientul roșu vede doar plata cu cardul. Fără mesaje, fără discuții."
    },
    {
     "t": "O rețea de magazine",
     "d": "Când alt magazin a pățit-o cu același client, afli și tu."
    },
    {
     "t": "Lista ta neagră",
     "d": "Adaugi un client o dată. Semafor îl recunoaște după e-mail, telefon sau adresă."
    },
    {
     "t": "Alerte pe e-mail",
     "d": "Fiecare comandă roșie îți ajunge imediat în inbox."
    },
    {
     "t": "Drumul fiecărui vizitator",
     "d": "Vezi ce a privit, ce a pus în coș și unde a renunțat."
    }
   ]
  },
  "orders": {
   "title": "Comenzile tale, dintr-o privire",
   "sub": "Fiecare comandă nouă e verificată în câteva minute. La roșu și galben vezi și motivul.",
   "head": [
    "Comanda",
    "Client",
    "Total",
    "Semafor"
   ],
   "lv": {
    "green": "Verde",
    "yellow": "Galben",
    "red": "Roșu"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Maria Ionescu",
     "total": "189,00 lei",
     "level": "green",
     "why": "Fără semnalări"
    },
    {
     "no": "#1043",
     "name": "Andrei Popa",
     "total": "245,50 lei",
     "level": "yellow",
     "why": "Semnalat de 1 magazin"
    },
    {
     "no": "#1044",
     "name": "Cristian Dima",
     "total": "412,00 lei",
     "level": "red",
     "why": "Colet refuzat, 3 magazine"
    },
    {
     "no": "#1045",
     "name": "Elena Stan",
     "total": "99,90 lei",
     "level": "green",
     "why": "Fără semnalări"
    }
   ]
  },
  "trust": {
   "title": "Rețeaua nu vede datele clienților tăi",
   "items": [
    "Magazinele împart doar amprente ireversibile (hash), niciodată nume, adrese sau numere.",
    "Fiecare magazin are un singur vot pe client.",
    "Numele singur nu blochează pe nimeni.",
    "Ieși din rețea oricând vrei."
   ]
  },
  "plat": {
   "title": "Merge cu platforma ta",
   "text": "Pe Gomag și MerchantPro fără cheie API, pe orice abonament."
  },
  "price": {
   "title": "Prețuri simple",
   "sub": "14 zile gratuite, cu tot inclus. Apoi alegi un plan.",
   "month": "/ lună",
   "start": [
    "Până la 1.000 de comenzi verificate pe lună",
    "1 magazin"
   ],
   "pro": [
    "Comenzi nelimitate",
    "Până la 5 magazine"
   ],
   "both": "Ambele planuri: listă neagră, rețeaua magazinelor, rambursul ascuns, alerte pe e-mail, statistica vizitatorilor.",
   "cta": "Începe gratuit",
   "eur": false,
   "billing": ""
  },
  "faq": {
   "title": "Întrebări",
   "items": [
    {
     "q": "Am nevoie de cheie API?",
     "a": "Nu. Pe Gomag și MerchantPro ajunge un rând de cod pe site, pe orice abonament. Cu cheie API, Semafor scrie și o etichetă sau o notă pe comandă în magazin."
    },
    {
     "q": "Ce se întâmplă dacă Semafor nu răspunde?",
     "a": "Checkout-ul merge normal: rambursul rămâne disponibil și comanda trece. Cel mult așteaptă 3 secunde, o singură dată. Comenzile se verifică automat când Semafor revine."
    },
    {
     "q": "Vede clientul că i s-a scos rambursul?",
     "a": "Nu apare niciun mesaj și nicio acuzație: pur și simplu nu i se oferă rambursul, iar plata cu cardul rămâne. Îți recomandăm să menționezi verificarea comenzilor în politica de confidențialitate a magazinului."
    },
    {
     "q": "Ce se trimite către alte magazine?",
     "a": "Doar amprente ireversibile (hash) ale e-mailului, telefonului și numelui cu adresa, plus motivul. Niciodată date personale lizibile."
    },
    {
     "q": "Poate fi blocat din greșeală un client bun?",
     "a": "Numele singur nu contează, iar numele cu adresa dă cel mult galben. Roșu cere potrivire de e-mail sau telefon ori semnalări de la câte magazine alegi tu."
    },
    {
     "q": "Ce se întâmplă după cele 14 zile?",
     "a": "Alegi Start sau Pro și plătești cu cardul. Fără plan, Semafor nu mai verifică comenzile noi; lista ta rămâne."
    }
   ]
  },
  "end": {
   "title": "Mai puține colete refuzate, de la prima comandă verificată.",
   "sub": "Conectezi magazinul în câteva minute. Primele 14 zile sunt gratuite."
  },
  "foot": {
   "geo": "Geolocație IP de la DB-IP"
  },
  "viz": {
   "net": "Semnalat de 3 magazine",
   "list": [
    "E-mail",
    "Telefon",
    "Nume și adresă"
   ],
   "added": "În listă",
   "alert": "Comandă roșie #1044",
   "path": [
    "Pagina produsului",
    "A pus în coș",
    "A plecat de la plată"
   ]
  },
  "fp": {
   "title": "Ce pleacă în rețea",
   "sub": "Scrie un e-mail sau un telefon. Semafor îl aduce la aceeași formă și îl transformă într-o amprentă din care nu se poate reconstrui. Totul se calculează aici, în browser; nu trimitem nimic.",
   "label": "E-mail sau telefon",
   "ph": "Ion.Popescu+promo@Gmail.com",
   "s1": "Aceeași formă",
   "s2": "Amprenta care pleacă în rețea",
   "same": "Încearcă și altă scriere a aceleiași adrese: amprenta rămâne aceeași.",
   "key": "Aici folosim o cheie de demonstrație; pe server, o cheie secretă.",
   "bad": "Scrie un e-mail sau un număr de telefon valid."
  },
  "calc": {
   "title": "Cât te costă coletele refuzate",
   "sub": "Pune cifrele magazinului tău. Calculul rămâne în pagină.",
   "orders": "Comenzi pe lună",
   "cod": "Plătite ramburs (%)",
   "ref": "Refuzate din cele cu ramburs (%)",
   "ship": "Transport dus-întors pentru un colet",
   "cur": "lei",
   "res": "Coletele refuzate te costă",
   "per": "pe lună",
   "pay": "Semafor Start se plătește singur dacă oprește",
   "payU": "colete refuzate pe lună",
   "pro": "Peste 1.000 de comenzi pe lună ai nevoie de planul Pro.",
   "fill": "Completează toate cele patru câmpuri.",
   "ex": "ex."
  }
 },
 "bg": {
  "title": "Semafor — край на отказаните пратки с наложен платеж",
  "desc": "Semafor проверява всяка нова поръчка по вашия черен списък и мрежа от онлайн магазини и скрива наложения платеж от клиенти, които отказват пратки. За Gomag, MerchantPro, WooCommerce и Shopify.",
  "nav": {
   "how": "Как работи",
   "features": "Функции",
   "pricing": "Цени",
   "faq": "Въпроси",
   "login": "Вход",
   "start": "Започнете безплатно",
   "short": "Старт",
   "menu": "Меню"
  },
  "hero": {
   "h1": "Изпращайте пратки само на хора, които ги получават.",
   "sub": "Semafor разпознава клиентите, които отказват пратки, и скрива от тях наложения платеж. Вие изпращате спокойно.",
   "cta": "Опитайте 14 дни безплатно",
   "note": "Без карта. Готово за минути."
  },
  "demo": {
   "label": "Опитайте: изберете клиент",
   "good": "ivana.petrova@example.com",
   "bad": "otkazana.pratka@example.com",
   "email": "Имейл",
   "pay": "Плащане",
   "cod": "Наложен платеж",
   "card": "Карта",
   "place": "Поръчай",
   "green": "Няма сигнали. Наложеният платеж остава.",
   "red": "Отказани пратки в 3 магазина. Наложеният платеж е скрит, плащането с карта остава.",
   "quiet": "Без публични обвинения: клиентът вижда само плащане с карта.",
   "title": "Вижте как работи",
   "sub": "Изберете клиент. Semafor решава на момента какво вижда той при плащане.",
   "badge": "Пример",
   "note": "Измислени адреси, само за демонстрация.",
   "hidden": "скрит за този клиент"
  },
  "stat": {
   "value": "80,3%",
   "text": "от онлайн магазините в България предлагат наложен платеж. Всяка отказана пратка означава двойно платена доставка.",
   "src": "ECDB, 2025",
   "href": "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096"
  },
  "how": {
   "title": "Започвате в три стъпки",
   "steps": [
    {
     "t": "Свързвате магазина",
     "d": "Gomag, MerchantPro, WooCommerce или Shopify. Без програмист."
    },
    {
     "t": "Semafor проверява всяка поръчка",
     "d": "По вашия списък и по мрежата от магазини."
    },
    {
     "t": "Вие решавате",
     "d": "Зелено: изпращате. Червено: искате плащане с карта или не изпращате."
    }
   ]
  },
  "feat": {
   "title": "Всичко, което ви пази от отказани пратки",
   "items": [
    {
     "t": "Наложеният платеж изчезва за рисковите клиенти",
     "d": "Червеният клиент вижда само плащане с карта. Без съобщения, без спорове."
    },
    {
     "t": "Мрежа от магазини",
     "d": "Когато друг магазин е имал проблем със същия клиент, разбирате и вие."
    },
    {
     "t": "Вашият черен списък",
     "d": "Добавяте клиент веднъж. Semafor го разпознава по имейл, телефон или адрес."
    },
    {
     "t": "Сигнали по имейл",
     "d": "Всяка червена поръчка идва веднага във вашата поща."
    },
    {
     "t": "Пътят на всеки посетител",
     "d": "Виждате какво е разгледал, какво е сложил в количката и къде се е отказал."
    }
   ]
  },
  "orders": {
   "title": "Поръчките ви с един поглед",
   "sub": "Всяка нова поръчка се проверява за минути. При червено и жълто виждате и причината.",
   "head": [
    "Поръчка",
    "Клиент",
    "Сума",
    "Semafor"
   ],
   "lv": {
    "green": "Зелено",
    "yellow": "Жълто",
    "red": "Червено"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Ивана Петрова",
     "total": "€49,00",
     "level": "green",
     "why": "Няма сигнали"
    },
    {
     "no": "#1043",
     "name": "Георги Иванов",
     "total": "€86,50",
     "level": "yellow",
     "why": "Отбелязан от 1 магазин"
    },
    {
     "no": "#1044",
     "name": "Николай Димитров",
     "total": "€132,00",
     "level": "red",
     "why": "Отказана пратка, 3 магазина"
    },
    {
     "no": "#1045",
     "name": "Мария Стоянова",
     "total": "€27,90",
     "level": "green",
     "why": "Няма сигнали"
    }
   ]
  },
  "trust": {
   "title": "Мрежата не вижда данните на вашите клиенти",
   "items": [
    "Магазините споделят само необратими отпечатъци (хешове), никога имена, адреси или номера.",
    "Всеки магазин има един глас за клиент.",
    "Само името никога не блокира никого.",
    "Излизате от мрежата, когато пожелаете."
   ]
  },
  "plat": {
   "title": "Работи с вашата платформа",
   "text": "При Gomag и MerchantPro без API ключ, с всеки абонамент."
  },
  "price": {
   "title": "Ясни цени",
   "sub": "14 дни безплатно, всичко включено. След това избирате план.",
   "month": "/ месец",
   "start": [
    "До 1000 проверени поръчки на месец",
    "1 магазин"
   ],
   "pro": [
    "Неограничени поръчки",
    "До 5 магазина"
   ],
   "both": "И двата плана: черен списък, мрежа от магазини, скриване на наложения платеж, сигнали по имейл, статистика на посетителите.",
   "cta": "Започнете безплатно",
   "eur": true,
   "billing": "Плащането е в румънски леи; сумата в евро е приблизителна."
  },
  "faq": {
   "title": "Въпроси",
   "items": [
    {
     "q": "Трябва ли ми API ключ?",
     "a": "Не. При Gomag и MerchantPro е достатъчен един ред код на сайта, с всеки абонамент. С API ключ Semafor записва и етикет или бележка върху поръчката в магазина."
    },
    {
     "q": "Какво става, ако Semafor не отговаря?",
     "a": "Поръчката работи нормално: наложеният платеж остава и поръчката минава. Чака най-много 3 секунди, само веднъж. Поръчките се проверяват автоматично, когато Semafor се върне."
    },
    {
     "q": "Вижда ли клиентът, че наложеният платеж е премахнат?",
     "a": "Не се показва никакво съобщение или обвинение. Наложеният платеж просто не се предлага, а плащането с карта остава. Препоръчваме да споменете проверката на поръчките в политиката за поверителност на магазина."
    },
    {
     "q": "Какво се споделя с другите магазини?",
     "a": "Само необратими отпечатъци (хешове) на имейла, телефона и името с адреса, заедно с причината. Никога четими лични данни."
    },
    {
     "q": "Може ли добър клиент да бъде блокиран по грешка?",
     "a": "Само името не се брои, а името с адреса дава най-много жълто. За червено трябва съвпадение на имейл или телефон или сигнали от толкова магазина, колкото изберете."
    },
    {
     "q": "Какво става след 14-те дни?",
     "a": "Избирате Start или Pro и плащате с карта. Без план Semafor спира да проверява новите поръчки; списъкът ви остава."
    }
   ]
  },
  "end": {
   "title": "По-малко отказани пратки от първата проверена поръчка.",
   "sub": "Свързвате магазина за няколко минути. Първите 14 дни са безплатни."
  },
  "foot": {
   "geo": "IP геолокация от DB-IP"
  },
  "viz": {
   "net": "Отбелязан от 3 магазина",
   "list": [
    "Имейл",
    "Телефон",
    "Име и адрес"
   ],
   "added": "В списъка",
   "alert": "Червена поръчка #1044",
   "path": [
    "Страница на продукта",
    "Сложи в количката",
    "Напусна плащането"
   ]
  },
  "fp": {
   "title": "Какво отива в мрежата",
   "sub": "Въведете имейл или телефон. Semafor го привежда в една и съща форма и го превръща в отпечатък, от който не може да се възстанови. Всичко се изчислява тук, в браузъра; нищо не се изпраща.",
   "label": "Имейл или телефон",
   "ph": "Ivan.Petrov+promo@Gmail.com",
   "s1": "Една и съща форма",
   "s2": "Отпечатъкът, който отива в мрежата",
   "same": "Опитайте друго изписване на същия адрес: отпечатъкът остава същият.",
   "key": "Тук използваме демонстрационен ключ; на сървъра — таен ключ.",
   "bad": "Въведете валиден имейл или телефон."
  },
  "calc": {
   "title": "Колко ви струват отказаните пратки",
   "sub": "Въведете числата на вашия магазин. Изчислението остава на страницата.",
   "orders": "Поръчки на месец",
   "cod": "С наложен платеж (%)",
   "ref": "Отказани от тези с наложен платеж (%)",
   "ship": "Доставка в двете посоки за една пратка",
   "cur": "€",
   "res": "Отказаните пратки ви струват",
   "per": "на месец",
   "pay": "Semafor Start се изплаща сам, ако спре",
   "payU": "отказани пратки на месец",
   "pro": "Над 1000 поръчки на месец ви трябва планът Pro.",
   "fill": "Попълнете и четирите полета.",
   "ex": "напр."
  }
 },
 "el": {
  "title": "Semafor — τέλος στα δέματα αντικαταβολής που επιστρέφουν",
  "desc": "Το Semafor ελέγχει κάθε νέα παραγγελία με τη μαύρη λίστα σας και ένα δίκτυο ηλεκτρονικών καταστημάτων και κρύβει την αντικαταβολή από πελάτες που αρνούνται τα δέματα. Για Gomag, MerchantPro, WooCommerce και Shopify.",
  "nav": {
   "how": "Πώς λειτουργεί",
   "features": "Λειτουργίες",
   "pricing": "Τιμές",
   "faq": "Ερωτήσεις",
   "login": "Σύνδεση",
   "start": "Δωρεάν δοκιμή",
   "short": "Δοκιμή",
   "menu": "Μενού"
  },
  "hero": {
   "h1": "Στείλτε δέματα μόνο σε όσους τα παραλαμβάνουν.",
   "sub": "Το Semafor αναγνωρίζει τους πελάτες που αρνούνται δέματα και τους κρύβει την αντικαταβολή. Εσείς στέλνετε με ησυχία.",
   "cta": "Δοκιμάστε δωρεάν 14 ημέρες",
   "note": "Χωρίς κάρτα. Έτοιμο σε λίγα λεπτά."
  },
  "demo": {
   "label": "Δοκιμάστε: διαλέξτε πελάτη",
   "good": "eleni.papa@example.com",
   "bad": "epistrofi.dematos@example.com",
   "email": "Email",
   "pay": "Πληρωμή",
   "cod": "Αντικαταβολή",
   "card": "Κάρτα",
   "place": "Ολοκλήρωση παραγγελίας",
   "green": "Καμία αναφορά. Η αντικαταβολή μένει.",
   "red": "Αρνήθηκε δέματα σε 3 καταστήματα. Η αντικαταβολή κρύβεται, η πληρωμή με κάρτα μένει.",
   "quiet": "Χωρίς δημόσιες κατηγορίες: ο πελάτης βλέπει μόνο πληρωμή με κάρτα.",
   "title": "Δείτε το να λειτουργεί",
   "sub": "Διαλέξτε πελάτη. Το Semafor αποφασίζει αμέσως τι βλέπει στην πληρωμή.",
   "badge": "Παράδειγμα",
   "note": "Φανταστικές διευθύνσεις, μόνο για επίδειξη.",
   "hidden": "κρυφή για αυτόν τον πελάτη"
  },
  "stat": {
   "value": "85,6%",
   "text": "των ηλεκτρονικών καταστημάτων στην Ελλάδα προσφέρουν αντικαταβολή, το υψηλότερο ποσοστό στην Ευρώπη. Κάθε δέμα που επιστρέφει σημαίνει διπλά μεταφορικά.",
   "src": "ECDB, 2025",
   "href": "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096"
  },
  "how": {
   "title": "Ξεκινάτε σε τρία βήματα",
   "steps": [
    {
     "t": "Συνδέετε το κατάστημα",
     "d": "Gomag, MerchantPro, WooCommerce ή Shopify. Χωρίς προγραμματιστή."
    },
    {
     "t": "Το Semafor ελέγχει κάθε παραγγελία",
     "d": "Με τη λίστα σας και το δίκτυο καταστημάτων."
    },
    {
     "t": "Εσείς αποφασίζετε",
     "d": "Πράσινο: στέλνετε. Κόκκινο: ζητάτε πληρωμή με κάρτα ή δεν στέλνετε."
    }
   ]
  },
  "feat": {
   "title": "Όλα όσα σας προστατεύουν από τα δέματα που επιστρέφουν",
   "items": [
    {
     "t": "Η αντικαταβολή εξαφανίζεται για τους επικίνδυνους πελάτες",
     "d": "Ο κόκκινος πελάτης βλέπει μόνο πληρωμή με κάρτα. Χωρίς μηνύματα, χωρίς λογομαχίες."
    },
    {
     "t": "Δίκτυο καταστημάτων",
     "d": "Όταν άλλο κατάστημα είχε πρόβλημα με τον ίδιο πελάτη, το μαθαίνετε κι εσείς."
    },
    {
     "t": "Η δική σας μαύρη λίστα",
     "d": "Προσθέτετε έναν πελάτη μία φορά. Το Semafor τον αναγνωρίζει από email, τηλέφωνο ή διεύθυνση."
    },
    {
     "t": "Ειδοποιήσεις με email",
     "d": "Κάθε κόκκινη παραγγελία έρχεται αμέσως στο inbox σας."
    },
    {
     "t": "Η διαδρομή κάθε επισκέπτη",
     "d": "Βλέπετε τι κοίταξε, τι έβαλε στο καλάθι και πού τα παράτησε."
    }
   ]
  },
  "orders": {
   "title": "Οι παραγγελίες σας με μια ματιά",
   "sub": "Κάθε νέα παραγγελία ελέγχεται μέσα σε λίγα λεπτά. Στο κόκκινο και το κίτρινο βλέπετε και τον λόγο.",
   "head": [
    "Παραγγελία",
    "Πελάτης",
    "Σύνολο",
    "Semafor"
   ],
   "lv": {
    "green": "Πράσινο",
    "yellow": "Κίτρινο",
    "red": "Κόκκινο"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Ελένη Παπαδοπούλου",
     "total": "49,00 €",
     "level": "green",
     "why": "Καμία αναφορά"
    },
    {
     "no": "#1043",
     "name": "Γιώργος Νικολάου",
     "total": "86,50 €",
     "level": "yellow",
     "why": "Αναφορά από 1 κατάστημα"
    },
    {
     "no": "#1044",
     "name": "Κώστας Αντωνίου",
     "total": "132,00 €",
     "level": "red",
     "why": "Αρνήθηκε δέμα, 3 καταστήματα"
    },
    {
     "no": "#1045",
     "name": "Μαρία Γεωργίου",
     "total": "27,90 €",
     "level": "green",
     "why": "Καμία αναφορά"
    }
   ]
  },
  "trust": {
   "title": "Το δίκτυο δεν βλέπει τα δεδομένα των πελατών σας",
   "items": [
    "Τα καταστήματα μοιράζονται μόνο μη αναστρέψιμα αποτυπώματα (hash), ποτέ ονόματα, διευθύνσεις ή αριθμούς.",
    "Κάθε κατάστημα έχει μία ψήφο ανά πελάτη.",
    "Το όνομα μόνο του δεν μπλοκάρει κανέναν.",
    "Βγαίνετε από το δίκτυο όποτε θέλετε."
   ]
  },
  "plat": {
   "title": "Λειτουργεί με την πλατφόρμα σας",
   "text": "Σε Gomag και MerchantPro χωρίς κλειδί API, με οποιαδήποτε συνδρομή."
  },
  "price": {
   "title": "Απλές τιμές",
   "sub": "14 ημέρες δωρεάν, με όλα μέσα. Μετά διαλέγετε πακέτο.",
   "month": "/ μήνα",
   "start": [
    "Έως 1.000 ελεγμένες παραγγελίες τον μήνα",
    "1 κατάστημα"
   ],
   "pro": [
    "Απεριόριστες παραγγελίες",
    "Έως 5 καταστήματα"
   ],
   "both": "Και τα δύο πακέτα: μαύρη λίστα, δίκτυο καταστημάτων, απόκρυψη αντικαταβολής, ειδοποιήσεις με email, στατιστικά επισκεπτών.",
   "cta": "Δωρεάν δοκιμή",
   "eur": true,
   "billing": "Η χρέωση γίνεται σε ρουμανικά λέι· το ποσό σε ευρώ είναι κατά προσέγγιση."
  },
  "faq": {
   "title": "Ερωτήσεις",
   "items": [
    {
     "q": "Χρειάζομαι κλειδί API;",
     "a": "Όχι. Σε Gomag και MerchantPro αρκεί μία γραμμή κώδικα στο site, με οποιαδήποτε συνδρομή. Με κλειδί API, το Semafor γράφει επίσης ετικέτα ή σημείωση στην παραγγελία μέσα στο κατάστημα."
    },
    {
     "q": "Τι γίνεται αν το Semafor δεν απαντά;",
     "a": "Η ολοκλήρωση παραγγελίας λειτουργεί κανονικά: η αντικαταβολή μένει διαθέσιμη και η παραγγελία περνά. Περιμένει το πολύ 3 δευτερόλεπτα, μία φορά. Οι παραγγελίες ελέγχονται αυτόματα όταν το Semafor επανέλθει."
    },
    {
     "q": "Βλέπει ο πελάτης ότι αφαιρέθηκε η αντικαταβολή;",
     "a": "Δεν εμφανίζεται κανένα μήνυμα ούτε κατηγορία. Απλώς δεν του προσφέρεται η αντικαταβολή και η πληρωμή με κάρτα μένει. Σας προτείνουμε να αναφέρετε τον έλεγχο παραγγελιών στην πολιτική απορρήτου του καταστήματος."
    },
    {
     "q": "Τι μοιράζεται με άλλα καταστήματα;",
     "a": "Μόνο μη αναστρέψιμα αποτυπώματα (hash) του email, του τηλεφώνου και του ονόματος με διεύθυνση, μαζί με τον λόγο. Ποτέ αναγνώσιμα προσωπικά δεδομένα."
    },
    {
     "q": "Μπορεί ένας καλός πελάτης να μπλοκαριστεί κατά λάθος;",
     "a": "Το όνομα μόνο του δεν μετράει και το όνομα με διεύθυνση δίνει το πολύ κίτρινο. Το κόκκινο απαιτεί αντιστοίχιση email ή τηλεφώνου ή αναφορές από όσα καταστήματα ορίσετε."
    },
    {
     "q": "Τι γίνεται μετά τις 14 ημέρες;",
     "a": "Διαλέγετε Start ή Pro και πληρώνετε με κάρτα. Χωρίς πακέτο, το Semafor σταματά να ελέγχει νέες παραγγελίες· η λίστα σας μένει."
    }
   ]
  },
  "end": {
   "title": "Λιγότερα δέματα που επιστρέφουν, από την πρώτη ελεγμένη παραγγελία.",
   "sub": "Συνδέετε το κατάστημα σε λίγα λεπτά. Οι πρώτες 14 ημέρες είναι δωρεάν."
  },
  "foot": {
   "geo": "Γεωεντοπισμός IP από DB-IP"
  },
  "viz": {
   "net": "Αναφορά από 3 καταστήματα",
   "list": [
    "Email",
    "Τηλέφωνο",
    "Όνομα και διεύθυνση"
   ],
   "added": "Στη λίστα",
   "alert": "Κόκκινη παραγγελία #1044",
   "path": [
    "Σελίδα προϊόντος",
    "Πρόσθεσε στο καλάθι",
    "Έφυγε από την πληρωμή"
   ]
  },
  "fp": {
   "title": "Τι πηγαίνει στο δίκτυο",
   "sub": "Γράψτε ένα email ή ένα τηλέφωνο. Το Semafor το φέρνει σε ενιαία μορφή και το μετατρέπει σε αποτύπωμα από το οποίο δεν μπορεί να ανακατασκευαστεί. Όλα υπολογίζονται εδώ, στον browser· δεν στέλνουμε τίποτα.",
   "label": "Email ή τηλέφωνο",
   "ph": "Giorgos.Nikolaou+promo@Gmail.com",
   "s1": "Ενιαία μορφή",
   "s2": "Το αποτύπωμα που πηγαίνει στο δίκτυο",
   "same": "Δοκιμάστε άλλη γραφή της ίδιας διεύθυνσης: το αποτύπωμα μένει το ίδιο.",
   "key": "Εδώ χρησιμοποιούμε κλειδί επίδειξης· στον server, μυστικό κλειδί.",
   "bad": "Γράψτε ένα έγκυρο email ή τηλέφωνο."
  },
  "calc": {
   "title": "Πόσο σας κοστίζουν τα δέματα που επιστρέφουν",
   "sub": "Βάλτε τα νούμερα του καταστήματός σας. Ο υπολογισμός μένει στη σελίδα.",
   "orders": "Παραγγελίες τον μήνα",
   "cod": "Με αντικαταβολή (%)",
   "ref": "Επιστροφές από αυτές με αντικαταβολή (%)",
   "ship": "Μεταφορικά πήγαινε-έλα για ένα δέμα",
   "cur": "€",
   "res": "Τα δέματα που επιστρέφουν σας κοστίζουν",
   "per": "τον μήνα",
   "pay": "Το Semafor Start αποσβένεται αν σταματήσει",
   "payU": "δέματα που επιστρέφουν τον μήνα",
   "pro": "Πάνω από 1.000 παραγγελίες τον μήνα χρειάζεστε το πακέτο Pro.",
   "fill": "Συμπληρώστε και τα τέσσερα πεδία.",
   "ex": "π.χ."
  }
 },
 "hu": {
  "title": "Semafor — vége a visszautasított utánvétes csomagoknak",
  "desc": "A Semafor minden új rendelést ellenőriz a saját feketelistád és webáruházak hálózata alapján, és elrejti az utánvétet azok elől, akik nem veszik át a csomagot. Gomag, MerchantPro, WooCommerce és Shopify áruházakhoz.",
  "nav": {
   "how": "Hogyan működik",
   "features": "Funkciók",
   "pricing": "Árak",
   "faq": "Kérdések",
   "login": "Belépés",
   "start": "Ingyenes kezdés",
   "short": "Kezdés",
   "menu": "Menü"
  },
  "hero": {
   "h1": "Csak annak küldj csomagot, aki át is veszi.",
   "sub": "A Semafor felismeri azokat, akik nem veszik át a csomagot, és elrejti előlük az utánvétet. Te nyugodtan adod fel.",
   "cta": "Próbáld ki 14 napig ingyen",
   "note": "Bankkártya nélkül. Percek alatt kész."
  },
  "demo": {
   "label": "Próbáld ki: válassz vásárlót",
   "good": "kovacs.anna@example.com",
   "bad": "nem.vette.at@example.com",
   "email": "E-mail",
   "pay": "Fizetés",
   "cod": "Utánvét",
   "card": "Bankkártya",
   "place": "Megrendelem",
   "green": "Nincs jelzés. Az utánvét marad.",
   "red": "3 áruházban nem vette át a csomagot. Az utánvét rejtve, a kártyás fizetés marad.",
   "quiet": "Nyilvános vádaskodás nélkül: a vásárló csak kártyás fizetést lát.",
   "title": "Nézd meg működés közben",
   "sub": "Válassz vásárlót. A Semafor azonnal eldönti, mit lát a fizetésnél.",
   "badge": "Példa",
   "note": "Kitalált címek, csak bemutatáshoz.",
   "hidden": "rejtve ennél a vásárlónál"
  },
  "how": {
   "title": "Három lépésben indulsz",
   "steps": [
    {
     "t": "Összekötöd az áruházat",
     "d": "Gomag, MerchantPro, WooCommerce vagy Shopify. Programozó nélkül."
    },
    {
     "t": "A Semafor minden rendelést ellenőriz",
     "d": "A listád és az áruházhálózat alapján."
    },
    {
     "t": "Te döntesz",
     "d": "Zöld: feladod. Piros: kártyás fizetést kérsz, vagy nem adod fel."
    }
   ]
  },
  "feat": {
   "title": "Minden, ami megvéd az át nem vett csomagoktól",
   "items": [
    {
     "t": "Az utánvét eltűnik a kockázatos vásárlóknál",
     "d": "A piros vásárló csak kártyás fizetést lát. Üzenetek és viták nélkül."
    },
    {
     "t": "Áruházak hálózata",
     "d": "Ha egy másik áruháznak gondja volt ugyanazzal a vásárlóval, te is megtudod."
    },
    {
     "t": "Saját feketelista",
     "d": "Egyszer felveszel valakit. A Semafor felismeri e-mail, telefonszám vagy cím alapján."
    },
    {
     "t": "E-mailes riasztások",
     "d": "Minden piros rendelés azonnal megérkezik a postafiókodba."
    },
    {
     "t": "Minden látogató útja",
     "d": "Látod, mit nézett meg, mit tett a kosárba és hol adta fel."
    }
   ]
  },
  "orders": {
   "title": "A rendeléseid egy pillantással",
   "sub": "Minden új rendelést perceken belül ellenőrzünk. Pirosnál és sárgánál az okot is látod.",
   "head": [
    "Rendelés",
    "Vásárló",
    "Összeg",
    "Semafor"
   ],
   "lv": {
    "green": "Zöld",
    "yellow": "Sárga",
    "red": "Piros"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Kovács Anna",
     "total": "18 900 Ft",
     "level": "green",
     "why": "Nincs jelzés"
    },
    {
     "no": "#1043",
     "name": "Nagy Péter",
     "total": "32 500 Ft",
     "level": "yellow",
     "why": "1 áruház jelezte"
    },
    {
     "no": "#1044",
     "name": "Szabó Gábor",
     "total": "51 000 Ft",
     "level": "red",
     "why": "Át nem vett csomag, 3 áruház"
    },
    {
     "no": "#1045",
     "name": "Tóth Eszter",
     "total": "10 900 Ft",
     "level": "green",
     "why": "Nincs jelzés"
    }
   ]
  },
  "trust": {
   "title": "A hálózat nem látja a vásárlóid adatait",
   "items": [
    "Az áruházak csak visszafejthetetlen ujjlenyomatokat (hash) osztanak meg, soha neveket, címeket vagy számokat.",
    "Minden áruháznak egy szavazata van vásárlónként.",
    "A név önmagában senkit sem tilt le.",
    "Bármikor kiléphetsz a hálózatból."
   ]
  },
  "plat": {
   "title": "Működik a platformoddal",
   "text": "Gomag és MerchantPro esetén API-kulcs nélkül, bármely előfizetéssel."
  },
  "price": {
   "title": "Egyszerű árak",
   "sub": "14 nap ingyen, mindennel együtt. Utána választasz csomagot.",
   "month": "/ hó",
   "start": [
    "Havonta legfeljebb 1000 ellenőrzött rendelés",
    "1 áruház"
   ],
   "pro": [
    "Korlátlan rendelés",
    "Legfeljebb 5 áruház"
   ],
   "both": "Mindkét csomagban: feketelista, áruházhálózat, utánvét elrejtése, e-mailes riasztások, látogatói statisztika.",
   "cta": "Ingyenes kezdés",
   "eur": true,
   "billing": "A számlázás román lejben történik; az euróösszeg tájékoztató jellegű."
  },
  "faq": {
   "title": "Kérdések",
   "items": [
    {
     "q": "Kell API-kulcs?",
     "a": "Nem. Gomag és MerchantPro esetén elég egy kódsor az oldalon, bármely előfizetéssel. API-kulccsal a Semafor címkét vagy megjegyzést is ír a rendelésre az áruházban."
    },
    {
     "q": "Mi történik, ha a Semafor nem válaszol?",
     "a": "A pénztár a megszokott módon működik: az utánvét elérhető marad, és a rendelés átmegy. Legfeljebb 3 másodpercet vár, egyszer. A rendeléseket automatikusan ellenőrizzük, amikor a Semafor újra elérhető."
    },
    {
     "q": "Látja a vásárló, hogy eltűnt az utánvét?",
     "a": "Nem jelenik meg semmilyen üzenet vagy vád. Egyszerűen nem kínáljuk fel az utánvétet, a kártyás fizetés megmarad. Javasoljuk, hogy a rendelések ellenőrzését említsd meg az áruház adatkezelési tájékoztatójában."
    },
    {
     "q": "Mit osztunk meg más áruházakkal?",
     "a": "Csak az e-mail, a telefonszám, valamint a név és cím visszafejthetetlen ujjlenyomatát (hash) és az okot. Soha nem olvasható személyes adatot."
    },
    {
     "q": "Letiltható tévedésből egy jó vásárló?",
     "a": "A név önmagában nem számít, a név és cím legfeljebb sárgát ad. A pirosához e-mail- vagy telefonegyezés, vagy annyi áruház jelzése kell, ahányat te beállítasz."
    },
    {
     "q": "Mi történik a 14 nap után?",
     "a": "Választasz Start vagy Pro csomagot, és kártyával fizetsz. Csomag nélkül a Semafor nem ellenőrzi az új rendeléseket; a listád megmarad."
    }
   ]
  },
  "end": {
   "title": "Kevesebb visszautasított csomag, már az első ellenőrzött rendeléstől.",
   "sub": "Az áruházat pár perc alatt összekötöd. Az első 14 nap ingyenes."
  },
  "foot": {
   "geo": "IP-alapú helymeghatározás: DB-IP"
  },
  "viz": {
   "net": "3 áruház jelezte",
   "list": [
    "E-mail",
    "Telefon",
    "Név és cím"
   ],
   "added": "A listán",
   "alert": "Piros rendelés #1044",
   "path": [
    "Termékoldal",
    "Kosárba tette",
    "Elhagyta a pénztárat"
   ]
  },
  "fp": {
   "title": "Mi kerül a hálózatba",
   "sub": "Írj be egy e-mailt vagy telefonszámot. A Semafor egységes formára hozza, és olyan ujjlenyomattá alakítja, amelyből nem állítható vissza. Minden itt, a böngészőben számolódik; semmit nem küldünk el.",
   "label": "E-mail vagy telefon",
   "ph": "Kovacs.Anna+promo@Gmail.com",
   "s1": "Egységes forma",
   "s2": "A hálózatba kerülő ujjlenyomat",
   "same": "Próbáld ki ugyanazt a címet másképp írva: az ujjlenyomat ugyanaz marad.",
   "key": "Itt bemutató kulcsot használunk; a szerveren titkos kulcsot.",
   "bad": "Írj be érvényes e-mailt vagy telefonszámot."
  },
  "calc": {
   "title": "Mennyibe kerülnek az át nem vett csomagok",
   "sub": "Add meg az áruházad számait. A számítás az oldalon marad.",
   "orders": "Rendelés havonta",
   "cod": "Utánvéttel fizetett (%)",
   "ref": "Át nem vett az utánvétesekből (%)",
   "ship": "Szállítás oda-vissza egy csomagra",
   "cur": "€",
   "res": "Az át nem vett csomagok költsége",
   "per": "havonta",
   "pay": "A Semafor Start megtérül, ha megállít",
   "payU": "át nem vett csomagot havonta",
   "pro": "Havi 1000 rendelés felett a Pro csomag kell.",
   "fill": "Töltsd ki mind a négy mezőt.",
   "ex": "pl."
  }
 },
 "cs": {
  "title": "Semafor — konec nevyzvednutých zásilek na dobírku",
  "desc": "Semafor kontroluje každou novou objednávku podle vaší černé listiny a sítě e-shopů a skryje dobírku zákazníkům, kteří si zásilky nevyzvedávají. Pro Gomag, MerchantPro, WooCommerce a Shopify.",
  "nav": {
   "how": "Jak to funguje",
   "features": "Funkce",
   "pricing": "Ceník",
   "faq": "Otázky",
   "login": "Přihlásit",
   "start": "Začít zdarma",
   "short": "Začít",
   "menu": "Menu"
  },
  "hero": {
   "h1": "Posílejte zásilky jen těm, kdo si je vyzvednou.",
   "sub": "Semafor pozná zákazníky, kteří si zásilky nevyzvedávají, a skryje jim dobírku. Vy posíláte v klidu.",
   "cta": "Vyzkoušejte 14 dní zdarma",
   "note": "Bez karty. Hotovo za pár minut."
  },
  "demo": {
   "label": "Vyzkoušejte: vyberte zákazníka",
   "good": "jana.novakova@example.com",
   "bad": "nevyzvednuto@example.com",
   "email": "E-mail",
   "pay": "Platba",
   "cod": "Dobírka",
   "card": "Kartou",
   "place": "Odeslat objednávku",
   "green": "Žádná hlášení. Dobírka zůstává.",
   "red": "Nevyzvednuté zásilky ve 3 e-shopech. Dobírka je skrytá, platba kartou zůstává.",
   "quiet": "Bez veřejného obviňování: zákazník vidí jen platbu kartou.",
   "title": "Podívejte se, jak to funguje",
   "sub": "Vyberte zákazníka. Semafor hned rozhodne, co uvidí u platby.",
   "badge": "Příklad",
   "note": "Smyšlené adresy, jen pro ukázku.",
   "hidden": "skryto pro tohoto zákazníka"
  },
  "how": {
   "title": "Začnete ve třech krocích",
   "steps": [
    {
     "t": "Propojíte e-shop",
     "d": "Gomag, MerchantPro, WooCommerce nebo Shopify. Bez programátora."
    },
    {
     "t": "Semafor zkontroluje každou objednávku",
     "d": "Podle vaší listiny a sítě e-shopů."
    },
    {
     "t": "Rozhodnete vy",
     "d": "Zelená: odešlete. Červená: požádáte o platbu kartou, nebo neodešlete."
    }
   ]
  },
  "feat": {
   "title": "Vše, co vás chrání před nevyzvednutými zásilkami",
   "items": [
    {
     "t": "Dobírka zmizí rizikovým zákazníkům",
     "d": "Červený zákazník vidí jen platbu kartou. Bez zpráv a bez dohadování."
    },
    {
     "t": "Síť e-shopů",
     "d": "Když měl jiný e-shop potíže se stejným zákazníkem, víte to i vy."
    },
    {
     "t": "Vlastní černá listina",
     "d": "Zákazníka přidáte jednou. Semafor ho pozná podle e-mailu, telefonu nebo adresy."
    },
    {
     "t": "Upozornění e-mailem",
     "d": "Každá červená objednávka vám hned přijde do schránky."
    },
    {
     "t": "Cesta každého návštěvníka",
     "d": "Vidíte, co si prohlížel, co dal do košíku a kde to vzdal."
    }
   ]
  },
  "orders": {
   "title": "Vaše objednávky na první pohled",
   "sub": "Každá nová objednávka je zkontrolována během několika minut. U červené a žluté vidíte i důvod.",
   "head": [
    "Objednávka",
    "Zákazník",
    "Částka",
    "Semafor"
   ],
   "lv": {
    "green": "Zelená",
    "yellow": "Žlutá",
    "red": "Červená"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Jana Nováková",
     "total": "1 190 Kč",
     "level": "green",
     "why": "Žádná hlášení"
    },
    {
     "no": "#1043",
     "name": "Petr Svoboda",
     "total": "2 150 Kč",
     "level": "yellow",
     "why": "Nahlásil 1 e-shop"
    },
    {
     "no": "#1044",
     "name": "Tomáš Dvořák",
     "total": "3 290 Kč",
     "level": "red",
     "why": "Nevyzvednutá zásilka, 3 e-shopy"
    },
    {
     "no": "#1045",
     "name": "Lucie Černá",
     "total": "690 Kč",
     "level": "green",
     "why": "Žádná hlášení"
    }
   ]
  },
  "trust": {
   "title": "Síť nevidí údaje vašich zákazníků",
   "items": [
    "E-shopy sdílejí jen nevratné otisky (hash), nikdy jména, adresy ani čísla.",
    "Každý e-shop má u zákazníka jeden hlas.",
    "Samotné jméno nikoho nezablokuje.",
    "Ze sítě můžete kdykoli odejít."
   ]
  },
  "plat": {
   "title": "Funguje s vaší platformou",
   "text": "U Gomag a MerchantPro bez API klíče, s jakýmkoli předplatným."
  },
  "price": {
   "title": "Jednoduchý ceník",
   "sub": "14 dní zdarma se vším. Potom si vyberete tarif.",
   "month": "/ měsíc",
   "start": [
    "Až 1 000 zkontrolovaných objednávek měsíčně",
    "1 e-shop"
   ],
   "pro": [
    "Neomezeně objednávek",
    "Až 5 e-shopů"
   ],
   "both": "Oba tarify: černá listina, síť e-shopů, skrytí dobírky, upozornění e-mailem, statistika návštěvníků.",
   "cta": "Začít zdarma",
   "eur": true,
   "billing": "Účtuje se v rumunských leích; částka v eurech je orientační."
  },
  "faq": {
   "title": "Otázky",
   "items": [
    {
     "q": "Potřebuji API klíč?",
     "a": "Ne. U Gomag a MerchantPro stačí jeden řádek kódu na webu, s jakýmkoli předplatným. S API klíčem Semafor navíc zapíše štítek nebo poznámku k objednávce v e-shopu."
    },
    {
     "q": "Co když Semafor neodpovídá?",
     "a": "Pokladna funguje normálně: dobírka zůstává dostupná a objednávka projde. Nanejvýš počká 3 sekundy, jednou. Objednávky se zkontrolují automaticky, až bude Semafor zase dostupný."
    },
    {
     "q": "Vidí zákazník, že mu dobírka zmizela?",
     "a": "Nezobrazí se žádná zpráva ani obvinění. Dobírka mu prostě není nabídnuta a platba kartou zůstává. Doporučujeme zmínit kontrolu objednávek v zásadách ochrany osobních údajů e-shopu."
    },
    {
     "q": "Co se sdílí s ostatními e-shopy?",
     "a": "Jen nevratné otisky (hash) e-mailu, telefonu a jména s adresou a důvod. Nikdy čitelné osobní údaje."
    },
    {
     "q": "Může být omylem zablokován dobrý zákazník?",
     "a": "Samotné jméno se nepočítá a jméno s adresou dá nejvýše žlutou. Červená vyžaduje shodu e-mailu nebo telefonu, nebo hlášení od tolika e-shopů, kolik nastavíte."
    },
    {
     "q": "Co se stane po 14 dnech?",
     "a": "Vyberete si Start nebo Pro a zaplatíte kartou. Bez tarifu Semafor přestane kontrolovat nové objednávky; vaše listina zůstane."
    }
   ]
  },
  "end": {
   "title": "Méně nevyzvednutých zásilek od první zkontrolované objednávky.",
   "sub": "E-shop propojíte za pár minut. Prvních 14 dní je zdarma."
  },
  "foot": {
   "geo": "Geolokace IP od DB-IP"
  },
  "viz": {
   "net": "Nahlásily 3 e-shopy",
   "list": [
    "E-mail",
    "Telefon",
    "Jméno a adresa"
   ],
   "added": "Na listině",
   "alert": "Červená objednávka #1044",
   "path": [
    "Stránka produktu",
    "Vložil do košíku",
    "Odešel z pokladny"
   ]
  },
  "fp": {
   "title": "Co odchází do sítě",
   "sub": "Napište e-mail nebo telefon. Semafor ho převede do jednotné podoby a udělá z něj otisk, ze kterého ho nelze zpětně získat. Vše se počítá tady v prohlížeči; nic neodesíláme.",
   "label": "E-mail nebo telefon",
   "ph": "Jana.Novakova+promo@Gmail.com",
   "s1": "Jednotná podoba",
   "s2": "Otisk, který odchází do sítě",
   "same": "Zkuste jiný zápis stejné adresy: otisk zůstane stejný.",
   "key": "Tady používáme ukázkový klíč; na serveru tajný klíč.",
   "bad": "Napište platný e-mail nebo telefon."
  },
  "calc": {
   "title": "Kolik vás stojí nevyzvednuté zásilky",
   "sub": "Zadejte čísla svého e-shopu. Výpočet zůstává na stránce.",
   "orders": "Objednávek měsíčně",
   "cod": "Placeno na dobírku (%)",
   "ref": "Nevyzvednuto z dobírek (%)",
   "ship": "Doprava tam a zpět za jednu zásilku",
   "cur": "€",
   "res": "Nevyzvednuté zásilky vás stojí",
   "per": "měsíčně",
   "pay": "Semafor Start se zaplatí sám, když zastaví",
   "payU": "nevyzvednutých zásilek měsíčně",
   "pro": "Nad 1 000 objednávek měsíčně potřebujete tarif Pro.",
   "fill": "Vyplňte všechna čtyři pole.",
   "ex": "např."
  }
 },
 "sk": {
  "title": "Semafor — koniec nevyzdvihnutých zásielok na dobierku",
  "desc": "Semafor kontroluje každú novú objednávku podľa vašej čiernej listiny a siete e-shopov a skryje dobierku zákazníkom, ktorí si zásielky nevyzdvihujú. Pre Gomag, MerchantPro, WooCommerce a Shopify.",
  "nav": {
   "how": "Ako to funguje",
   "features": "Funkcie",
   "pricing": "Cenník",
   "faq": "Otázky",
   "login": "Prihlásiť",
   "start": "Začať zadarmo",
   "short": "Začať",
   "menu": "Menu"
  },
  "hero": {
   "h1": "Posielajte zásielky len tým, ktorí si ich vyzdvihnú.",
   "sub": "Semafor spozná zákazníkov, ktorí si zásielky nevyzdvihujú, a skryje im dobierku. Vy posielate pokojne.",
   "cta": "Vyskúšajte 14 dní zadarmo",
   "note": "Bez karty. Hotové za pár minút."
  },
  "demo": {
   "label": "Vyskúšajte: vyberte zákazníka",
   "good": "zuzana.kovacova@example.com",
   "bad": "nevyzdvihnute@example.com",
   "email": "E-mail",
   "pay": "Platba",
   "cod": "Dobierka",
   "card": "Kartou",
   "place": "Odoslať objednávku",
   "green": "Žiadne hlásenia. Dobierka zostáva.",
   "red": "Nevyzdvihnuté zásielky v 3 e-shopoch. Dobierka je skrytá, platba kartou zostáva.",
   "quiet": "Bez verejného obviňovania: zákazník vidí len platbu kartou.",
   "title": "Pozrite sa, ako to funguje",
   "sub": "Vyberte zákazníka. Semafor hneď rozhodne, čo uvidí pri platbe.",
   "badge": "Príklad",
   "note": "Vymyslené adresy, len na ukážku.",
   "hidden": "skryté pre tohto zákazníka"
  },
  "stat": {
   "value": "80,1 %",
   "text": "e-shopov na Slovensku ponúka dobierku. Každá nevyzdvihnutá zásielka znamená dvakrát zaplatenú dopravu.",
   "src": "ECDB, 2025",
   "href": "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096"
  },
  "how": {
   "title": "Začnete v troch krokoch",
   "steps": [
    {
     "t": "Prepojíte e-shop",
     "d": "Gomag, MerchantPro, WooCommerce alebo Shopify. Bez programátora."
    },
    {
     "t": "Semafor skontroluje každú objednávku",
     "d": "Podľa vašej listiny a siete e-shopov."
    },
    {
     "t": "Rozhodnete vy",
     "d": "Zelená: odošlete. Červená: požiadate o platbu kartou alebo neodošlete."
    }
   ]
  },
  "feat": {
   "title": "Všetko, čo vás chráni pred nevyzdvihnutými zásielkami",
   "items": [
    {
     "t": "Dobierka zmizne rizikovým zákazníkom",
     "d": "Červený zákazník vidí len platbu kartou. Bez správ a bez dohadovania."
    },
    {
     "t": "Sieť e-shopov",
     "d": "Keď mal iný e-shop problém s tým istým zákazníkom, viete to aj vy."
    },
    {
     "t": "Vlastná čierna listina",
     "d": "Zákazníka pridáte raz. Semafor ho spozná podľa e-mailu, telefónu alebo adresy."
    },
    {
     "t": "Upozornenia e-mailom",
     "d": "Každá červená objednávka vám hneď príde do schránky."
    },
    {
     "t": "Cesta každého návštevníka",
     "d": "Vidíte, čo si prezeral, čo vložil do košíka a kde to vzdal."
    }
   ]
  },
  "orders": {
   "title": "Vaše objednávky na prvý pohľad",
   "sub": "Každá nová objednávka je skontrolovaná v priebehu niekoľkých minút. Pri červenej a žltej vidíte aj dôvod.",
   "head": [
    "Objednávka",
    "Zákazník",
    "Suma",
    "Semafor"
   ],
   "lv": {
    "green": "Zelená",
    "yellow": "Žltá",
    "red": "Červená"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Zuzana Kováčová",
     "total": "49,00 €",
     "level": "green",
     "why": "Žiadne hlásenia"
    },
    {
     "no": "#1043",
     "name": "Martin Horváth",
     "total": "86,50 €",
     "level": "yellow",
     "why": "Nahlásil 1 e-shop"
    },
    {
     "no": "#1044",
     "name": "Peter Varga",
     "total": "132,00 €",
     "level": "red",
     "why": "Nevyzdvihnutá zásielka, 3 e-shopy"
    },
    {
     "no": "#1045",
     "name": "Lucia Tóthová",
     "total": "27,90 €",
     "level": "green",
     "why": "Žiadne hlásenia"
    }
   ]
  },
  "trust": {
   "title": "Sieť nevidí údaje vašich zákazníkov",
   "items": [
    "E-shopy zdieľajú len nezvratné odtlačky (hash), nikdy mená, adresy ani čísla.",
    "Každý e-shop má pri zákazníkovi jeden hlas.",
    "Samotné meno nikoho nezablokuje.",
    "Zo siete môžete kedykoľvek odísť."
   ]
  },
  "plat": {
   "title": "Funguje s vašou platformou",
   "text": "Pri Gomag a MerchantPro bez API kľúča, s akýmkoľvek predplatným."
  },
  "price": {
   "title": "Jednoduchý cenník",
   "sub": "14 dní zadarmo so všetkým. Potom si vyberiete tarif.",
   "month": "/ mesiac",
   "start": [
    "Až 1 000 skontrolovaných objednávok mesačne",
    "1 e-shop"
   ],
   "pro": [
    "Neobmedzene objednávok",
    "Až 5 e-shopov"
   ],
   "both": "Oba tarify: čierna listina, sieť e-shopov, skrytie dobierky, upozornenia e-mailom, štatistika návštevníkov.",
   "cta": "Začať zadarmo",
   "eur": true,
   "billing": "Fakturuje sa v rumunských lei; suma v eurách je orientačná."
  },
  "faq": {
   "title": "Otázky",
   "items": [
    {
     "q": "Potrebujem API kľúč?",
     "a": "Nie. Pri Gomag a MerchantPro stačí jeden riadok kódu na webe, s akýmkoľvek predplatným. S API kľúčom Semafor navyše zapíše štítok alebo poznámku k objednávke v e-shope."
    },
    {
     "q": "Čo ak Semafor neodpovedá?",
     "a": "Pokladňa funguje normálne: dobierka zostáva dostupná a objednávka prejde. Najviac počká 3 sekundy, raz. Objednávky sa skontrolujú automaticky, keď bude Semafor opäť dostupný."
    },
    {
     "q": "Vidí zákazník, že mu dobierka zmizla?",
     "a": "Nezobrazí sa žiadna správa ani obvinenie. Dobierka mu jednoducho nie je ponúknutá a platba kartou zostáva. Odporúčame spomenúť kontrolu objednávok v zásadách ochrany osobných údajov e-shopu."
    },
    {
     "q": "Čo sa zdieľa s ostatnými e-shopmi?",
     "a": "Len nezvratné odtlačky (hash) e-mailu, telefónu a mena s adresou a dôvod. Nikdy čitateľné osobné údaje."
    },
    {
     "q": "Môže byť omylom zablokovaný dobrý zákazník?",
     "a": "Samotné meno sa nepočíta a meno s adresou dá najviac žltú. Červená vyžaduje zhodu e-mailu alebo telefónu, alebo hlásenia od toľkých e-shopov, koľko nastavíte."
    },
    {
     "q": "Čo sa stane po 14 dňoch?",
     "a": "Vyberiete si Start alebo Pro a zaplatíte kartou. Bez tarifu Semafor prestane kontrolovať nové objednávky; vaša listina zostane."
    }
   ]
  },
  "end": {
   "title": "Menej nevyzdvihnutých zásielok od prvej skontrolovanej objednávky.",
   "sub": "E-shop prepojíte za pár minút. Prvých 14 dní je zadarmo."
  },
  "foot": {
   "geo": "Geolokácia IP od DB-IP"
  },
  "viz": {
   "net": "Nahlásili 3 e-shopy",
   "list": [
    "E-mail",
    "Telefón",
    "Meno a adresa"
   ],
   "added": "Na listine",
   "alert": "Červená objednávka #1044",
   "path": [
    "Stránka produktu",
    "Vložil do košíka",
    "Odišiel z pokladne"
   ]
  },
  "fp": {
   "title": "Čo odchádza do siete",
   "sub": "Napíšte e-mail alebo telefón. Semafor ho prevedie do jednotnej podoby a urobí z neho odtlačok, z ktorého ho nemožno spätne získať. Všetko sa počíta tu v prehliadači; nič neposielame.",
   "label": "E-mail alebo telefón",
   "ph": "Zuzana.Kovacova+promo@Gmail.com",
   "s1": "Jednotná podoba",
   "s2": "Odtlačok, ktorý odchádza do siete",
   "same": "Skúste iný zápis tej istej adresy: odtlačok zostane rovnaký.",
   "key": "Tu používame ukážkový kľúč; na serveri tajný kľúč.",
   "bad": "Napíšte platný e-mail alebo telefón."
  },
  "calc": {
   "title": "Koľko vás stoja nevyzdvihnuté zásielky",
   "sub": "Zadajte čísla svojho e-shopu. Výpočet zostáva na stránke.",
   "orders": "Objednávok mesačne",
   "cod": "Platené na dobierku (%)",
   "ref": "Nevyzdvihnuté z dobierok (%)",
   "ship": "Doprava tam a späť za jednu zásielku",
   "cur": "€",
   "res": "Nevyzdvihnuté zásielky vás stoja",
   "per": "mesačne",
   "pay": "Semafor Start sa zaplatí sám, ak zastaví",
   "payU": "nevyzdvihnutých zásielok mesačne",
   "pro": "Nad 1 000 objednávok mesačne potrebujete tarif Pro.",
   "fill": "Vyplňte všetky štyri polia.",
   "ex": "napr."
  }
 },
 "pl": {
  "title": "Semafor — koniec z nieodebranymi paczkami za pobraniem",
  "desc": "Semafor sprawdza każde nowe zamówienie według Twojej czarnej listy i sieci sklepów internetowych oraz ukrywa płatność za pobraniem przed klientami, którzy nie odbierają paczek. Dla Gomag, MerchantPro, WooCommerce i Shopify.",
  "nav": {
   "how": "Jak to działa",
   "features": "Funkcje",
   "pricing": "Cennik",
   "faq": "Pytania",
   "login": "Zaloguj się",
   "start": "Zacznij za darmo",
   "short": "Zacznij",
   "menu": "Menu"
  },
  "hero": {
   "h1": "Wysyłaj paczki tylko tym, którzy je odbiorą.",
   "sub": "Semafor rozpoznaje klientów, którzy nie odbierają paczek, i ukrywa przed nimi płatność za pobraniem. Ty wysyłasz spokojnie.",
   "cta": "Wypróbuj 14 dni za darmo",
   "note": "Bez karty. Gotowe w kilka minut."
  },
  "demo": {
   "label": "Wypróbuj: wybierz klienta",
   "good": "anna.kowalska@example.com",
   "bad": "nieodebrana.paczka@example.com",
   "email": "E-mail",
   "pay": "Płatność",
   "cod": "Za pobraniem",
   "card": "Karta",
   "place": "Zamawiam",
   "green": "Brak zgłoszeń. Pobranie zostaje.",
   "red": "Nieodebrane paczki w 3 sklepach. Pobranie ukryte, płatność kartą zostaje.",
   "quiet": "Bez publicznych oskarżeń: klient widzi tylko płatność kartą.",
   "title": "Zobacz, jak to działa",
   "sub": "Wybierz klienta. Semafor od razu decyduje, co zobaczy przy płatności.",
   "badge": "Przykład",
   "note": "Wymyślone adresy, tylko do pokazu.",
   "hidden": "ukryte dla tego klienta"
  },
  "stat": {
   "value": "60,7%",
   "text": "sklepów internetowych w Polsce oferuje płatność za pobraniem. Każda nieodebrana paczka to podwójnie opłacona wysyłka.",
   "src": "ECDB, 2025",
   "href": "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096"
  },
  "how": {
   "title": "Zaczynasz w trzech krokach",
   "steps": [
    {
     "t": "Podłączasz sklep",
     "d": "Gomag, MerchantPro, WooCommerce albo Shopify. Bez programisty."
    },
    {
     "t": "Semafor sprawdza każde zamówienie",
     "d": "Według Twojej listy i sieci sklepów."
    },
    {
     "t": "Ty decydujesz",
     "d": "Zielony: wysyłasz. Czerwony: prosisz o płatność kartą albo nie wysyłasz."
    }
   ]
  },
  "feat": {
   "title": "Wszystko, co chroni Cię przed nieodebranymi paczkami",
   "items": [
    {
     "t": "Pobranie znika dla ryzykownych klientów",
     "d": "Czerwony klient widzi tylko płatność kartą. Bez komunikatów i bez kłótni."
    },
    {
     "t": "Sieć sklepów",
     "d": "Gdy inny sklep miał kłopot z tym samym klientem, wiesz o tym i Ty."
    },
    {
     "t": "Własna czarna lista",
     "d": "Dodajesz klienta raz. Semafor rozpozna go po e-mailu, telefonie lub adresie."
    },
    {
     "t": "Powiadomienia e-mailem",
     "d": "Każde czerwone zamówienie od razu trafia do Twojej skrzynki."
    },
    {
     "t": "Ścieżka każdego odwiedzającego",
     "d": "Widzisz, co oglądał, co dodał do koszyka i gdzie zrezygnował."
    }
   ]
  },
  "orders": {
   "title": "Twoje zamówienia w jednym spojrzeniu",
   "sub": "Każde nowe zamówienie jest sprawdzane w ciągu kilku minut. Przy czerwonym i żółtym widzisz też powód.",
   "head": [
    "Zamówienie",
    "Klient",
    "Kwota",
    "Semafor"
   ],
   "lv": {
    "green": "Zielony",
    "yellow": "Żółty",
    "red": "Czerwony"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Anna Kowalska",
     "total": "189,00 zł",
     "level": "green",
     "why": "Brak zgłoszeń"
    },
    {
     "no": "#1043",
     "name": "Piotr Nowak",
     "total": "245,50 zł",
     "level": "yellow",
     "why": "Zgłoszony przez 1 sklep"
    },
    {
     "no": "#1044",
     "name": "Marek Wiśniewski",
     "total": "412,00 zł",
     "level": "red",
     "why": "Nieodebrana paczka, 3 sklepy"
    },
    {
     "no": "#1045",
     "name": "Magda Wójcik",
     "total": "99,90 zł",
     "level": "green",
     "why": "Brak zgłoszeń"
    }
   ]
  },
  "trust": {
   "title": "Sieć nie widzi danych Twoich klientów",
   "items": [
    "Sklepy dzielą się tylko nieodwracalnymi odciskami (hash), nigdy nazwiskami, adresami ani numerami.",
    "Każdy sklep ma jeden głos na klienta.",
    "Samo imię i nazwisko nikogo nie blokuje.",
    "Z sieci możesz wyjść w każdej chwili."
   ]
  },
  "plat": {
   "title": "Działa z Twoją platformą",
   "text": "W Gomag i MerchantPro bez klucza API, w każdym abonamencie."
  },
  "price": {
   "title": "Prosty cennik",
   "sub": "14 dni za darmo, wszystko w cenie. Potem wybierasz plan.",
   "month": "/ miesiąc",
   "start": [
    "Do 1000 sprawdzonych zamówień miesięcznie",
    "1 sklep"
   ],
   "pro": [
    "Bez limitu zamówień",
    "Do 5 sklepów"
   ],
   "both": "Oba plany: czarna lista, sieć sklepów, ukrywanie pobrania, powiadomienia e-mailem, statystyki odwiedzających.",
   "cta": "Zacznij za darmo",
   "eur": true,
   "billing": "Rozliczenie w lejach rumuńskich; kwota w euro jest orientacyjna."
  },
  "faq": {
   "title": "Pytania",
   "items": [
    {
     "q": "Czy potrzebuję klucza API?",
     "a": "Nie. W Gomag i MerchantPro wystarczy jedna linijka kodu na stronie, w każdym abonamencie. Z kluczem API Semafor dopisuje też etykietę lub notatkę do zamówienia w sklepie."
    },
    {
     "q": "Co się stanie, jeśli Semafor nie odpowiada?",
     "a": "Koszyk działa normalnie: pobranie pozostaje dostępne, a zamówienie przechodzi. Czeka najwyżej 3 sekundy, jeden raz. Zamówienia zostaną sprawdzone automatycznie, gdy Semafor wróci."
    },
    {
     "q": "Czy klient widzi, że zniknęło pobranie?",
     "a": "Nie pojawia się żaden komunikat ani oskarżenie. Pobranie po prostu nie jest mu oferowane, a płatność kartą zostaje. Zalecamy wspomnieć o sprawdzaniu zamówień w polityce prywatności sklepu."
    },
    {
     "q": "Co jest udostępniane innym sklepom?",
     "a": "Tylko nieodwracalne odciski (hash) e-maila, telefonu oraz imienia i nazwiska z adresem, razem z powodem. Nigdy czytelne dane osobowe."
    },
    {
     "q": "Czy dobry klient może zostać zablokowany przez pomyłkę?",
     "a": "Samo imię i nazwisko się nie liczy, a imię i nazwisko z adresem daje najwyżej żółty. Czerwony wymaga zgodności e-maila lub telefonu albo zgłoszeń od tylu sklepów, ile ustawisz."
    },
    {
     "q": "Co się dzieje po 14 dniach?",
     "a": "Wybierasz Start lub Pro i płacisz kartą. Bez planu Semafor przestaje sprawdzać nowe zamówienia; Twoja lista zostaje."
    }
   ]
  },
  "end": {
   "title": "Mniej nieodebranych paczek od pierwszego sprawdzonego zamówienia.",
   "sub": "Podłączysz sklep w kilka minut. Pierwsze 14 dni jest za darmo."
  },
  "foot": {
   "geo": "Geolokalizacja IP: DB-IP"
  },
  "viz": {
   "net": "Zgłoszony przez 3 sklepy",
   "list": [
    "E-mail",
    "Telefon",
    "Imię, nazwisko i adres"
   ],
   "added": "Na liście",
   "alert": "Czerwone zamówienie #1044",
   "path": [
    "Strona produktu",
    "Dodał do koszyka",
    "Opuścił płatność"
   ]
  },
  "fp": {
   "title": "Co trafia do sieci",
   "sub": "Wpisz e-mail albo telefon. Semafor sprowadza go do jednej postaci i zamienia w odcisk, z którego nie da się go odtworzyć. Wszystko liczy się tutaj, w przeglądarce; niczego nie wysyłamy.",
   "label": "E-mail lub telefon",
   "ph": "Anna.Kowalska+promo@Gmail.com",
   "s1": "Jedna postać",
   "s2": "Odcisk, który trafia do sieci",
   "same": "Wpisz ten sam adres inaczej: odcisk zostaje ten sam.",
   "key": "Tutaj używamy klucza pokazowego; na serwerze klucza tajnego.",
   "bad": "Wpisz poprawny e-mail lub numer telefonu."
  },
  "calc": {
   "title": "Ile kosztują Cię nieodebrane paczki",
   "sub": "Wpisz liczby swojego sklepu. Obliczenie zostaje na stronie.",
   "orders": "Zamówienia miesięcznie",
   "cod": "Płacone za pobraniem (%)",
   "ref": "Nieodebrane spośród pobraniowych (%)",
   "ship": "Wysyłka w obie strony za jedną paczkę",
   "cur": "€",
   "res": "Nieodebrane paczki kosztują Cię",
   "per": "miesięcznie",
   "pay": "Semafor Start zwraca się, jeśli zatrzyma",
   "payU": "nieodebranych paczek miesięcznie",
   "pro": "Powyżej 1000 zamówień miesięcznie potrzebujesz planu Pro.",
   "fill": "Wypełnij wszystkie cztery pola.",
   "ex": "np."
  }
 },
 "hr": {
  "title": "Semafor — kraj nepreuzetim paketima s plaćanjem pouzećem",
  "desc": "Semafor provjerava svaku novu narudžbu prema vašoj crnoj listi i mreži web trgovina te skriva plaćanje pouzećem kupcima koji ne preuzimaju pakete. Za Gomag, MerchantPro, WooCommerce i Shopify.",
  "nav": {
   "how": "Kako radi",
   "features": "Mogućnosti",
   "pricing": "Cijene",
   "faq": "Pitanja",
   "login": "Prijava",
   "start": "Počnite besplatno",
   "short": "Počni",
   "menu": "Izbornik"
  },
  "hero": {
   "h1": "Šaljite pakete samo onima koji ih preuzimaju.",
   "sub": "Semafor prepoznaje kupce koji ne preuzimaju pakete i skriva im plaćanje pouzećem. Vi šaljete mirno.",
   "cta": "Isprobajte 14 dana besplatno",
   "note": "Bez kartice. Spremno za nekoliko minuta."
  },
  "demo": {
   "label": "Isprobajte: odaberite kupca",
   "good": "ana.horvat@example.com",
   "bad": "nepreuzet.paket@example.com",
   "email": "E-pošta",
   "pay": "Plaćanje",
   "cod": "Pouzećem",
   "card": "Kartica",
   "place": "Naruči",
   "green": "Nema prijava. Pouzeće ostaje.",
   "red": "Nepreuzeti paketi u 3 trgovine. Pouzeće je skriveno, plaćanje karticom ostaje.",
   "quiet": "Bez javnih optužbi: kupac vidi samo plaćanje karticom.",
   "title": "Pogledajte kako radi",
   "sub": "Odaberite kupca. Semafor odmah odlučuje što vidi pri plaćanju.",
   "badge": "Primjer",
   "note": "Izmišljene adrese, samo za prikaz.",
   "hidden": "skriveno za ovog kupca"
  },
  "how": {
   "title": "Počinjete u tri koraka",
   "steps": [
    {
     "t": "Povežete trgovinu",
     "d": "Gomag, MerchantPro, WooCommerce ili Shopify. Bez programera."
    },
    {
     "t": "Semafor provjerava svaku narudžbu",
     "d": "Prema vašoj listi i mreži trgovina."
    },
    {
     "t": "Vi odlučujete",
     "d": "Zeleno: šaljete. Crveno: tražite plaćanje karticom ili ne šaljete."
    }
   ]
  },
  "feat": {
   "title": "Sve što vas štiti od nepreuzetih paketa",
   "items": [
    {
     "t": "Pouzeće nestaje za rizične kupce",
     "d": "Crveni kupac vidi samo plaćanje karticom. Bez poruka, bez rasprava."
    },
    {
     "t": "Mreža trgovina",
     "d": "Kad je druga trgovina imala problem s istim kupcem, saznate i vi."
    },
    {
     "t": "Vaša crna lista",
     "d": "Kupca dodate jednom. Semafor ga prepoznaje po e-pošti, telefonu ili adresi."
    },
    {
     "t": "Upozorenja e-poštom",
     "d": "Svaka crvena narudžba odmah stiže u vaš sandučić."
    },
    {
     "t": "Put svakog posjetitelja",
     "d": "Vidite što je gledao, što je stavio u košaricu i gdje je odustao."
    }
   ]
  },
  "orders": {
   "title": "Vaše narudžbe na prvi pogled",
   "sub": "Svaka nova narudžba provjerava se u nekoliko minuta. Kod crvene i žute vidite i razlog.",
   "head": [
    "Narudžba",
    "Kupac",
    "Iznos",
    "Semafor"
   ],
   "lv": {
    "green": "Zeleno",
    "yellow": "Žuto",
    "red": "Crveno"
   },
   "rows": [
    {
     "no": "#1042",
     "name": "Ana Horvat",
     "total": "49,00 €",
     "level": "green",
     "why": "Nema prijava"
    },
    {
     "no": "#1043",
     "name": "Ivan Kovačević",
     "total": "86,50 €",
     "level": "yellow",
     "why": "Prijavila 1 trgovina"
    },
    {
     "no": "#1044",
     "name": "Marko Babić",
     "total": "132,00 €",
     "level": "red",
     "why": "Nepreuzet paket, 3 trgovine"
    },
    {
     "no": "#1045",
     "name": "Petra Novak",
     "total": "27,90 €",
     "level": "green",
     "why": "Nema prijava"
    }
   ]
  },
  "trust": {
   "title": "Mreža ne vidi podatke vaših kupaca",
   "items": [
    "Trgovine dijele samo nepovratne otiske (hash), nikad imena, adrese ni brojeve.",
    "Svaka trgovina ima jedan glas po kupcu.",
    "Samo ime nikoga ne blokira.",
    "Iz mreže izlazite kad god želite."
   ]
  },
  "plat": {
   "title": "Radi s vašom platformom",
   "text": "Kod Gomaga i MerchantPra bez API ključa, uz bilo koju pretplatu."
  },
  "price": {
   "title": "Jednostavne cijene",
   "sub": "14 dana besplatno, sve uključeno. Zatim birate paket.",
   "month": "/ mjesečno",
   "start": [
    "Do 1.000 provjerenih narudžbi mjesečno",
    "1 trgovina"
   ],
   "pro": [
    "Neograničeno narudžbi",
    "Do 5 trgovina"
   ],
   "both": "Oba paketa: crna lista, mreža trgovina, skrivanje pouzeća, upozorenja e-poštom, statistika posjetitelja.",
   "cta": "Počnite besplatno",
   "eur": true,
   "billing": "Naplata je u rumunjskim lejima; iznos u eurima je okviran."
  },
  "faq": {
   "title": "Pitanja",
   "items": [
    {
     "q": "Trebam li API ključ?",
     "a": "Ne. Kod Gomaga i MerchantPra dovoljan je jedan redak koda na stranici, uz bilo koju pretplatu. S API ključem Semafor upisuje i oznaku ili bilješku na narudžbu u trgovini."
    },
    {
     "q": "Što ako Semafor ne odgovara?",
     "a": "Blagajna radi normalno: pouzeće ostaje dostupno i narudžba prolazi. Čeka najviše 3 sekunde, jednom. Narudžbe se provjeravaju automatski kad se Semafor vrati."
    },
    {
     "q": "Vidi li kupac da je pouzeće uklonjeno?",
     "a": "Ne prikazuje se nikakva poruka ni optužba. Pouzeće mu se jednostavno ne nudi, a plaćanje karticom ostaje. Preporučujemo da provjeru narudžbi spomenete u politici privatnosti trgovine."
    },
    {
     "q": "Što se dijeli s drugim trgovinama?",
     "a": "Samo nepovratni otisci (hash) e-pošte, telefona te imena s adresom, zajedno s razlogom. Nikad čitljivi osobni podaci."
    },
    {
     "q": "Može li dobar kupac biti blokiran greškom?",
     "a": "Samo ime se ne računa, a ime s adresom daje najviše žuto. Za crveno treba podudaranje e-pošte ili telefona, ili prijave od onoliko trgovina koliko odaberete."
    },
    {
     "q": "Što se događa nakon 14 dana?",
     "a": "Birate Start ili Pro i plaćate karticom. Bez paketa Semafor prestaje provjeravati nove narudžbe; vaša lista ostaje."
    }
   ]
  },
  "end": {
   "title": "Manje nepreuzetih paketa od prve provjerene narudžbe.",
   "sub": "Trgovinu povežete u nekoliko minuta. Prvih 14 dana je besplatno."
  },
  "foot": {
   "geo": "IP geolokacija: DB-IP"
  },
  "viz": {
   "net": "Prijavile 3 trgovine",
   "list": [
    "E-pošta",
    "Telefon",
    "Ime i adresa"
   ],
   "added": "Na listi",
   "alert": "Crvena narudžba #1044",
   "path": [
    "Stranica proizvoda",
    "Stavio u košaricu",
    "Napustio plaćanje"
   ]
  },
  "fp": {
   "title": "Što ide u mrežu",
   "sub": "Upišite e-poštu ili telefon. Semafor ga svodi na isti oblik i pretvara u otisak iz kojeg se ne može vratiti. Sve se računa ovdje, u pregledniku; ništa ne šaljemo.",
   "label": "E-pošta ili telefon",
   "ph": "Ana.Horvat+promo@Gmail.com",
   "s1": "Isti oblik",
   "s2": "Otisak koji ide u mrežu",
   "same": "Upišite istu adresu drukčije: otisak ostaje isti.",
   "key": "Ovdje koristimo demonstracijski ključ; na poslužitelju tajni ključ.",
   "bad": "Upišite ispravnu e-poštu ili broj telefona."
  },
  "calc": {
   "title": "Koliko vas koštaju nepreuzeti paketi",
   "sub": "Upišite brojke svoje trgovine. Izračun ostaje na stranici.",
   "orders": "Narudžbi mjesečno",
   "cod": "Plaćeno pouzećem (%)",
   "ref": "Nepreuzeto od onih pouzećem (%)",
   "ship": "Dostava u oba smjera za jedan paket",
   "cur": "€",
   "res": "Nepreuzeti paketi koštaju vas",
   "per": "mjesečno",
   "pay": "Semafor Start se isplati sam ako zaustavi",
   "payU": "nepreuzetih paketa mjesečno",
   "pro": "Iznad 1.000 narudžbi mjesečno trebate paket Pro.",
   "fill": "Ispunite sva četiri polja.",
   "ex": "npr."
  }
 }
} as Record<Lang, T>;
