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
  nav: { how: string; features: string; pricing: string; faq: string; login: string; start: string };
  hero: { h1: string; sub: string; cta: string; note: string };
  demo: { label: string; good: string; bad: string; email: string; pay: string; cod: string; card: string; place: string; green: string; red: string; quiet: string };
  stat?: { value: string; text: string; src: string; href: string };
  how: { title: string; steps: { t: string; d: string }[] };
  feat: { title: string; items: { t: string; d: string }[] };
  orders: { title: string; sub: string; head: [string, string, string, string]; rows: Row[]; lv: { green: string; yellow: string; red: string } };
  trust: { title: string; items: string[] };
  plat: { title: string; text: string };
  price: { title: string; sub: string; month: string; start: string[]; pro: string[]; both: string; cta: string; eur: boolean; billing: string };
  faq: { title: string; items: { q: string; a: string }[] };
  end: { title: string; sub: string };
  foot: { geo: string };
}


export const T: Record<Lang, T> = {
  en: {
    title: "Semafor — stop refused cash-on-delivery parcels",
    desc: "Semafor checks every new order against your blacklist and a network of online stores, and hides cash on delivery from buyers who refuse parcels. For Gomag, MerchantPro, WooCommerce and Shopify.",
    nav: { how: "How it works", features: "Features", pricing: "Pricing", faq: "Questions", login: "Log in", start: "Start free" },
    hero: { h1: "Know who refuses the parcel before you ship it.", sub: "Semafor checks every new order against your blacklist and a network of online stores. Risky buyers get a red light, and cash on delivery disappears from their checkout.", cta: "Start free for 14 days", note: "No card needed. Works with Gomag, MerchantPro, WooCommerce and Shopify." },
    demo: { label: "Try it: pick a buyer", good: "anna.smith@example.com", bad: "returned.parcels@example.com", email: "E-mail", pay: "Payment", cod: "Cash on delivery", card: "Card", place: "Place order", green: "No reports. Cash on delivery stays.", red: "Refused parcels in 3 stores. Cash on delivery is hidden; card payment stays.", quiet: "The buyer sees no warning." },
    stat: { value: "85.6%", text: "of online stores in Greece offer cash on delivery, 80.3% in Bulgaria, and in Romania about half of all online orders are paid on delivery.", src: "ECDB, 2025", href: "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096" },
    how: { title: "Three steps, then it runs by itself", steps: [
      { t: "Connect your store", d: "With an API key, or on Gomag and MerchantPro with one line of code on your site. No developer needed." },
      { t: "Every order gets a light", d: "Semafor checks the e-mail, phone, and name with address against your list and the store network, at checkout and on every new order." },
      { t: "You decide before shipping", d: "Red orders get a tag in your store and an e-mail alert. Call the buyer, ask for card payment, or don't ship." },
    ] },
    feat: { title: "Everything you need against refused parcels", items: [
      { t: "Your own blacklist", d: "Add buyers who refused a parcel, returned without a reason or disputed a card payment. Matching by e-mail, phone, and name with address. A name alone never counts." },
      { t: "A network of stores", d: "When other stores report the same buyer, you see it too. You set from how many stores an order turns yellow or red, and which reasons count." },
      { t: "Cash on delivery hidden for red buyers", d: "The checkout keeps card payment and quietly removes cash on delivery. If your store has no other payment method, nothing is hidden." },
      { t: "Tags and e-mail alerts", d: "With an API key, red and yellow orders get a tag or a note right in your store. Every red order also reaches you by e-mail." },
      { t: "Every visitor's path", d: "See what each visitor looked at, what went into the cart and where they left the checkout." },
    ] },
    orders: { title: "Your orders, at a glance", sub: "Each new order is checked within minutes. Red and yellow come with the reason.", head: ["Order", "Buyer", "Total", "Semafor"], lv: { green: "Green", yellow: "Yellow", red: "Red" }, rows: [
      { no: "#1042", name: "Anna Smith", total: "€49.00", level: "green", why: "No reports" },
      { no: "#1043", name: "Mark Taylor", total: "€86.50", level: "yellow", why: "Reported by 1 store" },
      { no: "#1044", name: "Paul Jones", total: "€132.00", level: "red", why: "Refused parcel, 3 stores" },
      { no: "#1045", name: "Laura Brown", total: "€27.90", level: "green", why: "No reports" },
    ] },
    trust: { title: "Built so personal data stays private", items: [
      "The network shares encrypted fingerprints of e-mails and phones, never readable names, addresses or numbers.",
      "Each store has one vote per buyer, so nobody can push a customer to red alone.",
      "A name alone never blocks anyone. Red needs an e-mail or phone match, or several stores.",
      "You can stop sharing with the network at any time from your settings.",
    ] },
    plat: { title: "Works with your platform", text: `On Gomag and MerchantPro without an API key, on any subscription.` },
    price: { title: "Simple pricing", sub: "14 days free with everything included. Then pick a plan.", month: "/ month", start: ["Up to 1,000 checked orders a month", "1 store"], pro: ["Unlimited orders", "Up to 5 stores"], both: "Both plans: blacklist, store network, cash on delivery hiding, e-mail alerts, visitor statistics.", cta: "Start free", eur: true, billing: "Billed in Romanian lei; the euro amount is approximate." },
    faq: { title: "Questions", items: [
      { q: "Do I need an API key?", a: "No. On Gomag and MerchantPro one line of code on your site is enough, on any subscription. With an API key, Semafor also writes a tag or note on the order in your store." },
      { q: "Does the buyer see that cash on delivery was removed?", a: "No warning is shown. Cash on delivery simply isn't offered to them, and card payment stays." },
      { q: "What is shared with other stores?", a: "Only encrypted fingerprints of the e-mail, phone, and name with address, plus the reason. Never readable personal data." },
      { q: "Can a good customer be blocked by mistake?", a: "A name alone never counts, and name with address is at most yellow. Red needs an e-mail or phone match, or reports from as many stores as you choose." },
      { q: "What happens after the 14 days?", a: "You choose Start or Pro and pay by card. Without a plan, Semafor stops checking new orders; your list stays." },
    ] },
    end: { title: "Ship to people who pay.", sub: "Connect your store in a few minutes. The first 14 days are free." },
    foot: { geo: "IP geolocation by DB-IP" },
  },
  ro: {
    title: "Semafor — oprește coletele refuzate la ramburs",
    desc: "Semafor verifică fiecare comandă nouă după lista ta neagră și după rețeaua de magazine online și ascunde plata ramburs clienților care refuză coletele. Pentru Gomag, MerchantPro, WooCommerce și Shopify.",
    nav: { how: "Cum funcționează", features: "Funcții", pricing: "Prețuri", faq: "Întrebări", login: "Intră în cont", start: "Începe gratuit" },
    hero: { h1: "Afli cine refuză coletul înainte să-l trimiți.", sub: "Semafor verifică fiecare comandă nouă după lista ta neagră și după rețeaua de magazine online. Clienții riscanți primesc lumină roșie, iar plata ramburs dispare din formularul lor de comandă.", cta: "Începe gratuit 14 zile", note: "Fără card. Merge cu Gomag, MerchantPro, WooCommerce și Shopify." },
    demo: { label: "Încearcă: alege un client", good: "maria.ionescu@example.com", bad: "colet.refuzat@example.com", email: "E-mail", pay: "Plată", cod: "Ramburs la curier", card: "Card", place: "Trimite comanda", green: "Fără semnalări. Rambursul rămâne.", red: "Colete refuzate în 3 magazine. Rambursul e ascuns, plata cu cardul rămâne.", quiet: "Clientul nu vede niciun avertisment." },
    stat: { value: "≈ 51%", text: "din comenzile online din România se plătesc ramburs, în sezonul de vârf 2025. Fiecare colet refuzat înseamnă transport plătit de două ori.", src: "Elogy, 2025", href: "https://elogy.io/en/cash-on-delivery-in-eastern-europe/" },
    how: { title: "Trei pași, apoi merge singur", steps: [
      { t: "Conectezi magazinul", d: "Cu o cheie API sau, pe Gomag și MerchantPro, cu un singur rând de cod pe site. Nu ai nevoie de programator." },
      { t: "Fiecare comandă primește o culoare", d: "Semafor verifică e-mailul, telefonul și numele cu adresa după lista ta și după rețeaua de magazine, în formularul de comandă și la fiecare comandă nouă." },
      { t: "Tu decizi înainte de expediere", d: "Comenzile roșii primesc o etichetă în magazin și o alertă pe e-mail. Suni clientul, ceri plata cu cardul sau nu trimiți coletul." },
    ] },
    feat: { title: "Tot ce îți trebuie împotriva coletelor refuzate", items: [
      { t: "Lista ta neagră", d: "Adaugi clienții care au refuzat coletul, au returnat fără motiv sau au contestat plata cu cardul. Potrivire după e-mail, telefon și nume cu adresă. Numele singur nu contează niciodată." },
      { t: "Rețeaua de magazine", d: "Când alte magazine semnalează același client, îl vezi și tu. Alegi de la câte magazine o comandă devine galbenă sau roșie și ce motive contează." },
      { t: "Rambursul ascuns clienților roșii", d: "Formularul de comandă păstrează plata cu cardul și scoate discret rambursul. Dacă magazinul nu are altă metodă de plată, nu se ascunde nimic." },
      { t: "Etichete și alerte pe e-mail", d: "Cu cheie API, comenzile roșii și galbene primesc o etichetă sau o notă direct în magazin. Fiecare comandă roșie îți vine și pe e-mail." },
      { t: "Drumul fiecărui vizitator", d: "Vezi ce a privit fiecare vizitator, ce a pus în coș și unde a plecat din formularul de comandă." },
    ] },
    orders: { title: "Comenzile tale, dintr-o privire", sub: "Fiecare comandă nouă e verificată în câteva minute. La roșu și galben vezi și motivul.", head: ["Comanda", "Client", "Total", "Semafor"], lv: { green: "Verde", yellow: "Galben", red: "Roșu" }, rows: [
      { no: "#1042", name: "Maria Ionescu", total: "189,00 lei", level: "green", why: "Fără semnalări" },
      { no: "#1043", name: "Andrei Popa", total: "245,50 lei", level: "yellow", why: "Semnalat de 1 magazin" },
      { no: "#1044", name: "Cristian Dima", total: "412,00 lei", level: "red", why: "Colet refuzat, 3 magazine" },
      { no: "#1045", name: "Elena Stan", total: "99,90 lei", level: "green", why: "Fără semnalări" },
    ] },
    trust: { title: "Construit ca datele personale să rămână private", items: [
      "Rețeaua împarte amprente criptate ale e-mailurilor și telefoanelor, niciodată nume, adrese sau numere lizibile.",
      "Fiecare magazin are un singur vot pe client, așa că nimeni nu poate trece singur un client la roșu.",
      "Numele singur nu blochează pe nimeni. Roșu cere potrivire de e-mail sau telefon ori mai multe magazine.",
      "Poți opri oricând trimiterea în rețea din setări.",
    ] },
    plat: { title: "Merge cu platforma ta", text: `Pe Gomag și MerchantPro fără cheie API, pe orice abonament.` },
    price: { title: "Prețuri simple", sub: "14 zile gratuite, cu tot inclus. Apoi alegi un plan.", month: "/ lună", start: ["Până la 1.000 de comenzi verificate pe lună", "1 magazin"], pro: ["Comenzi nelimitate", "Până la 5 magazine"], both: "Ambele planuri: listă neagră, rețeaua magazinelor, rambursul ascuns, alerte pe e-mail, statistica vizitatorilor.", cta: "Începe gratuit", eur: false, billing: "" },
    faq: { title: "Întrebări", items: [
      { q: "Am nevoie de cheie API?", a: "Nu. Pe Gomag și MerchantPro ajunge un rând de cod pe site, pe orice abonament. Cu cheie API, Semafor scrie și o etichetă sau o notă pe comandă în magazin." },
      { q: "Vede clientul că i s-a scos rambursul?", a: "Nu apare niciun avertisment. Pur și simplu nu i se oferă rambursul, iar plata cu cardul rămâne." },
      { q: "Ce se trimite către alte magazine?", a: "Doar amprente criptate ale e-mailului, telefonului și numelui cu adresa, plus motivul. Niciodată date personale lizibile." },
      { q: "Poate fi blocat din greșeală un client bun?", a: "Numele singur nu contează, iar numele cu adresa dă cel mult galben. Roșu cere potrivire de e-mail sau telefon ori semnalări de la câte magazine alegi tu." },
      { q: "Ce se întâmplă după cele 14 zile?", a: "Alegi Start sau Pro și plătești cu cardul. Fără plan, Semafor nu mai verifică comenzile noi; lista ta rămâne." },
    ] },
    end: { title: "Trimite colete celor care plătesc.", sub: "Conectezi magazinul în câteva minute. Primele 14 zile sunt gratuite." },
    foot: { geo: "Geolocație IP de la DB-IP" },
  },
  bg: {
    title: "Semafor — край на отказаните пратки с наложен платеж",
    desc: "Semafor проверява всяка нова поръчка по вашия черен списък и мрежа от онлайн магазини и скрива наложения платеж от клиенти, които отказват пратки. За Gomag, MerchantPro, WooCommerce и Shopify.",
    nav: { how: "Как работи", features: "Функции", pricing: "Цени", faq: "Въпроси", login: "Вход", start: "Започнете безплатно" },
    hero: { h1: "Разберете кой ще откаже пратката, преди да я изпратите.", sub: "Semafor проверява всяка нова поръчка по вашия черен списък и по мрежа от онлайн магазини. Рисковите клиенти получават червена светлина, а наложеният платеж изчезва от тяхната поръчка.", cta: "14 дни безплатно", note: "Без карта. Работи с Gomag, MerchantPro, WooCommerce и Shopify." },
    demo: { label: "Опитайте: изберете клиент", good: "ivana.petrova@example.com", bad: "otkazana.pratka@example.com", email: "Имейл", pay: "Плащане", cod: "Наложен платеж", card: "Карта", place: "Поръчай", green: "Няма сигнали. Наложеният платеж остава.", red: "Отказани пратки в 3 магазина. Наложеният платеж е скрит, плащането с карта остава.", quiet: "Клиентът не вижда никакво предупреждение." },
    stat: { value: "80,3%", text: "от онлайн магазините в България предлагат наложен платеж. Всяка отказана пратка означава двойно платена доставка.", src: "ECDB, 2025", href: "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096" },
    how: { title: "Три стъпки и след това работи само", steps: [
      { t: "Свързвате магазина", d: "С API ключ или, при Gomag и MerchantPro, с един ред код на сайта. Не ви трябва програмист." },
      { t: "Всяка поръчка получава цвят", d: "Semafor проверява имейла, телефона и името с адреса по вашия списък и по мрежата от магазини, при поръчката и при всяка нова поръчка." },
      { t: "Вие решавате преди изпращане", d: "Червените поръчки получават етикет в магазина и сигнал по имейл. Обаждате се на клиента, искате плащане с карта или не изпращате." },
    ] },
    feat: { title: "Всичко необходимо срещу отказаните пратки", items: [
      { t: "Вашият черен списък", d: "Добавяте клиенти, които са отказали пратка, върнали са стока без причина или са оспорили плащане с карта. Съвпадение по имейл, телефон и име с адрес. Само името никога не се брои." },
      { t: "Мрежа от магазини", d: "Когато други магазини отбележат същия клиент, го виждате и вие. Вие избирате от колко магазина поръчката става жълта или червена и кои причини се броят." },
      { t: "Наложеният платеж се скрива за червените клиенти", d: "Поръчката запазва плащането с карта и тихо премахва наложения платеж. Ако магазинът няма друг начин на плащане, нищо не се скрива." },
      { t: "Етикети и сигнали по имейл", d: "С API ключ червените и жълтите поръчки получават етикет или бележка направо в магазина. Всяка червена поръчка ви идва и по имейл." },
      { t: "Пътят на всеки посетител", d: "Виждате какво е разгледал всеки посетител, какво е сложил в количката и къде е напуснал поръчката." },
    ] },
    orders: { title: "Поръчките ви с един поглед", sub: "Всяка нова поръчка се проверява за минути. При червено и жълто виждате и причината.", head: ["Поръчка", "Клиент", "Сума", "Semafor"], lv: { green: "Зелено", yellow: "Жълто", red: "Червено" }, rows: [
      { no: "#1042", name: "Ивана Петрова", total: "€49,00", level: "green", why: "Няма сигнали" },
      { no: "#1043", name: "Георги Иванов", total: "€86,50", level: "yellow", why: "Отбелязан от 1 магазин" },
      { no: "#1044", name: "Николай Димитров", total: "€132,00", level: "red", why: "Отказана пратка, 3 магазина" },
      { no: "#1045", name: "Мария Стоянова", total: "€27,90", level: "green", why: "Няма сигнали" },
    ] },
    trust: { title: "Създаден така, че личните данни да остават лични", items: [
      "Мрежата споделя криптирани отпечатъци на имейли и телефони, никога четими имена, адреси или номера.",
      "Всеки магазин има един глас за клиент, така че никой не може сам да направи клиента червен.",
      "Само името никога не блокира никого. За червено трябва съвпадение на имейл или телефон или няколко магазина.",
      "Можете да спрете споделянето с мрежата по всяко време от настройките.",
    ] },
    plat: { title: "Работи с вашата платформа", text: `При Gomag и MerchantPro без API ключ, с всеки абонамент.` },
    price: { title: "Ясни цени", sub: "14 дни безплатно, всичко включено. След това избирате план.", month: "/ месец", start: ["До 1000 проверени поръчки на месец", "1 магазин"], pro: ["Неограничени поръчки", "До 5 магазина"], both: "И двата плана: черен списък, мрежа от магазини, скриване на наложения платеж, сигнали по имейл, статистика на посетителите.", cta: "Започнете безплатно", eur: true, billing: "Плащането е в румънски леи; сумата в евро е приблизителна." },
    faq: { title: "Въпроси", items: [
      { q: "Трябва ли ми API ключ?", a: "Не. При Gomag и MerchantPro е достатъчен един ред код на сайта, с всеки абонамент. С API ключ Semafor записва и етикет или бележка върху поръчката в магазина." },
      { q: "Вижда ли клиентът, че наложеният платеж е премахнат?", a: "Не се показва никакво предупреждение. Наложеният платеж просто не му се предлага, а плащането с карта остава." },
      { q: "Какво се споделя с другите магазини?", a: "Само криптирани отпечатъци на имейла, телефона и името с адреса, заедно с причината. Никога четими лични данни." },
      { q: "Може ли добър клиент да бъде блокиран по грешка?", a: "Само името не се брои, а името с адреса дава най-много жълто. За червено трябва съвпадение на имейл или телефон или сигнали от толкова магазина, колкото изберете." },
      { q: "Какво става след 14-те дни?", a: "Избирате Start или Pro и плащате с карта. Без план Semafor спира да проверява новите поръчки; списъкът ви остава." },
    ] },
    end: { title: "Изпращайте на хора, които плащат.", sub: "Свързвате магазина за няколко минути. Първите 14 дни са безплатни." },
    foot: { geo: "IP геолокация от DB-IP" },
  },
  el: {
    title: "Semafor — τέλος στα δέματα αντικαταβολής που επιστρέφουν",
    desc: "Το Semafor ελέγχει κάθε νέα παραγγελία με τη μαύρη λίστα σας και ένα δίκτυο ηλεκτρονικών καταστημάτων και κρύβει την αντικαταβολή από πελάτες που αρνούνται τα δέματα. Για Gomag, MerchantPro, WooCommerce και Shopify.",
    nav: { how: "Πώς λειτουργεί", features: "Λειτουργίες", pricing: "Τιμές", faq: "Ερωτήσεις", login: "Σύνδεση", start: "Δωρεάν δοκιμή" },
    hero: { h1: "Μάθετε ποιος θα αρνηθεί το δέμα πριν το στείλετε.", sub: "Το Semafor ελέγχει κάθε νέα παραγγελία με τη μαύρη λίστα σας και με ένα δίκτυο ηλεκτρονικών καταστημάτων. Οι επικίνδυνοι πελάτες παίρνουν κόκκινο φως και η αντικαταβολή εξαφανίζεται από την παραγγελία τους.", cta: "14 ημέρες δωρεάν", note: "Χωρίς κάρτα. Λειτουργεί με Gomag, MerchantPro, WooCommerce και Shopify." },
    demo: { label: "Δοκιμάστε: διαλέξτε πελάτη", good: "eleni.papadopoulou@example.com", bad: "epistrofi.dematos@example.com", email: "Email", pay: "Πληρωμή", cod: "Αντικαταβολή", card: "Κάρτα", place: "Ολοκλήρωση παραγγελίας", green: "Καμία αναφορά. Η αντικαταβολή μένει.", red: "Αρνήθηκε δέματα σε 3 καταστήματα. Η αντικαταβολή κρύβεται, η πληρωμή με κάρτα μένει.", quiet: "Ο πελάτης δεν βλέπει καμία προειδοποίηση." },
    stat: { value: "85,6%", text: "των ηλεκτρονικών καταστημάτων στην Ελλάδα προσφέρουν αντικαταβολή, το υψηλότερο ποσοστό στην Ευρώπη. Κάθε δέμα που επιστρέφει σημαίνει διπλά μεταφορικά.", src: "ECDB, 2025", href: "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096" },
    how: { title: "Τρία βήματα και μετά λειτουργεί μόνο του", steps: [
      { t: "Συνδέετε το κατάστημα", d: "Με κλειδί API ή, σε Gomag και MerchantPro, με μία γραμμή κώδικα στο site. Δεν χρειάζεστε προγραμματιστή." },
      { t: "Κάθε παραγγελία παίρνει χρώμα", d: "Το Semafor ελέγχει email, τηλέφωνο και όνομα με διεύθυνση με τη λίστα σας και το δίκτυο καταστημάτων, στην ολοκλήρωση παραγγελίας και σε κάθε νέα παραγγελία." },
      { t: "Εσείς αποφασίζετε πριν την αποστολή", d: "Οι κόκκινες παραγγελίες παίρνουν ετικέτα στο κατάστημα και ειδοποίηση με email. Τηλεφωνείτε στον πελάτη, ζητάτε πληρωμή με κάρτα ή δεν στέλνετε." },
    ] },
    feat: { title: "Όλα όσα χρειάζεστε απέναντι στα δέματα που επιστρέφουν", items: [
      { t: "Η δική σας μαύρη λίστα", d: "Προσθέτετε πελάτες που αρνήθηκαν δέμα, επέστρεψαν χωρίς λόγο ή αμφισβήτησαν πληρωμή με κάρτα. Αντιστοίχιση με email, τηλέφωνο και όνομα με διεύθυνση. Το όνομα μόνο του δεν μετράει ποτέ." },
      { t: "Δίκτυο καταστημάτων", d: "Όταν άλλα καταστήματα αναφέρουν τον ίδιο πελάτη, το βλέπετε κι εσείς. Ορίζετε από πόσα καταστήματα μια παραγγελία γίνεται κίτρινη ή κόκκινη και ποιοι λόγοι μετράνε." },
      { t: "Κρυμμένη αντικαταβολή για κόκκινους πελάτες", d: "Η παραγγελία κρατά την πληρωμή με κάρτα και αφαιρεί αθόρυβα την αντικαταβολή. Αν το κατάστημα δεν έχει άλλο τρόπο πληρωμής, δεν κρύβεται τίποτα." },
      { t: "Ετικέτες και ειδοποιήσεις με email", d: "Με κλειδί API, οι κόκκινες και κίτρινες παραγγελίες παίρνουν ετικέτα ή σημείωση μέσα στο κατάστημα. Κάθε κόκκινη παραγγελία σας έρχεται και με email." },
      { t: "Η διαδρομή κάθε επισκέπτη", d: "Βλέπετε τι κοίταξε κάθε επισκέπτης, τι έβαλε στο καλάθι και πού έφυγε από την ολοκλήρωση παραγγελίας." },
    ] },
    orders: { title: "Οι παραγγελίες σας με μια ματιά", sub: "Κάθε νέα παραγγελία ελέγχεται μέσα σε λίγα λεπτά. Στο κόκκινο και το κίτρινο βλέπετε και τον λόγο.", head: ["Παραγγελία", "Πελάτης", "Σύνολο", "Semafor"], lv: { green: "Πράσινο", yellow: "Κίτρινο", red: "Κόκκινο" }, rows: [
      { no: "#1042", name: "Ελένη Παπαδοπούλου", total: "49,00 €", level: "green", why: "Καμία αναφορά" },
      { no: "#1043", name: "Γιώργος Νικολάου", total: "86,50 €", level: "yellow", why: "Αναφορά από 1 κατάστημα" },
      { no: "#1044", name: "Κώστας Αντωνίου", total: "132,00 €", level: "red", why: "Αρνήθηκε δέμα, 3 καταστήματα" },
      { no: "#1045", name: "Μαρία Γεωργίου", total: "27,90 €", level: "green", why: "Καμία αναφορά" },
    ] },
    trust: { title: "Φτιαγμένο ώστε τα προσωπικά δεδομένα να μένουν ιδιωτικά", items: [
      "Το δίκτυο μοιράζεται κρυπτογραφημένα αποτυπώματα των email και των τηλεφώνων, ποτέ αναγνώσιμα ονόματα, διευθύνσεις ή αριθμούς.",
      "Κάθε κατάστημα έχει μία ψήφο ανά πελάτη, οπότε κανείς δεν μπορεί μόνος του να κάνει έναν πελάτη κόκκινο.",
      "Το όνομα μόνο του δεν μπλοκάρει κανέναν. Το κόκκινο απαιτεί αντιστοίχιση email ή τηλεφώνου ή αρκετά καταστήματα.",
      "Μπορείτε να σταματήσετε την κοινοποίηση στο δίκτυο οποιαδήποτε στιγμή από τις ρυθμίσεις.",
    ] },
    plat: { title: "Λειτουργεί με την πλατφόρμα σας", text: `Σε Gomag και MerchantPro χωρίς κλειδί API, με οποιαδήποτε συνδρομή.` },
    price: { title: "Απλές τιμές", sub: "14 ημέρες δωρεάν, με όλα μέσα. Μετά διαλέγετε πακέτο.", month: "/ μήνα", start: ["Έως 1.000 ελεγμένες παραγγελίες τον μήνα", "1 κατάστημα"], pro: ["Απεριόριστες παραγγελίες", "Έως 5 καταστήματα"], both: "Και τα δύο πακέτα: μαύρη λίστα, δίκτυο καταστημάτων, απόκρυψη αντικαταβολής, ειδοποιήσεις με email, στατιστικά επισκεπτών.", cta: "Δωρεάν δοκιμή", eur: true, billing: "Η χρέωση γίνεται σε ρουμανικά λέι· το ποσό σε ευρώ είναι κατά προσέγγιση." },
    faq: { title: "Ερωτήσεις", items: [
      { q: "Χρειάζομαι κλειδί API;", a: "Όχι. Σε Gomag και MerchantPro αρκεί μία γραμμή κώδικα στο site, με οποιαδήποτε συνδρομή. Με κλειδί API, το Semafor γράφει επίσης ετικέτα ή σημείωση στην παραγγελία μέσα στο κατάστημα." },
      { q: "Βλέπει ο πελάτης ότι αφαιρέθηκε η αντικαταβολή;", a: "Δεν εμφανίζεται καμία προειδοποίηση. Απλώς δεν του προσφέρεται η αντικαταβολή και η πληρωμή με κάρτα μένει." },
      { q: "Τι μοιράζεται με άλλα καταστήματα;", a: "Μόνο κρυπτογραφημένα αποτυπώματα του email, του τηλεφώνου και του ονόματος με διεύθυνση, μαζί με τον λόγο. Ποτέ αναγνώσιμα προσωπικά δεδομένα." },
      { q: "Μπορεί ένας καλός πελάτης να μπλοκαριστεί κατά λάθος;", a: "Το όνομα μόνο του δεν μετράει και το όνομα με διεύθυνση δίνει το πολύ κίτρινο. Το κόκκινο απαιτεί αντιστοίχιση email ή τηλεφώνου ή αναφορές από όσα καταστήματα ορίσετε." },
      { q: "Τι γίνεται μετά τις 14 ημέρες;", a: "Διαλέγετε Start ή Pro και πληρώνετε με κάρτα. Χωρίς πακέτο, το Semafor σταματά να ελέγχει νέες παραγγελίες· η λίστα σας μένει." },
    ] },
    end: { title: "Στέλνετε σε όσους πληρώνουν.", sub: "Συνδέετε το κατάστημα σε λίγα λεπτά. Οι πρώτες 14 ημέρες είναι δωρεάν." },
    foot: { geo: "Γεωεντοπισμός IP από DB-IP" },
  },
  hu: {
    title: "Semafor — vége a visszautasított utánvétes csomagoknak",
    desc: "A Semafor minden új rendelést ellenőriz a saját feketelistád és webáruházak hálózata alapján, és elrejti az utánvétet azok elől, akik nem veszik át a csomagot. Gomag, MerchantPro, WooCommerce és Shopify áruházakhoz.",
    nav: { how: "Hogyan működik", features: "Funkciók", pricing: "Árak", faq: "Kérdések", login: "Belépés", start: "Ingyenes kezdés" },
    hero: { h1: "Tudd meg, ki nem veszi át a csomagot, mielőtt elküldöd.", sub: "A Semafor minden új rendelést ellenőriz a feketelistád és webáruházak hálózata alapján. A kockázatos vásárlók piros jelzést kapnak, és az utánvét eltűnik a rendelésükből.", cta: "14 nap ingyen", note: "Bankkártya nélkül. Gomag, MerchantPro, WooCommerce és Shopify áruházakkal működik." },
    demo: { label: "Próbáld ki: válassz vásárlót", good: "kovacs.anna@example.com", bad: "nem.vette.at@example.com", email: "E-mail", pay: "Fizetés", cod: "Utánvét", card: "Bankkártya", place: "Megrendelem", green: "Nincs jelzés. Az utánvét marad.", red: "3 áruházban nem vette át a csomagot. Az utánvét rejtve, a kártyás fizetés marad.", quiet: "A vásárló nem lát semmilyen figyelmeztetést." },
    how: { title: "Három lépés, utána magától működik", steps: [
      { t: "Összekötöd az áruházat", d: "API-kulccsal, vagy Gomag és MerchantPro esetén egyetlen kódsorral az oldalon. Nem kell programozó." },
      { t: "Minden rendelés színt kap", d: "A Semafor az e-mailt, a telefonszámot és a nevet a címmel együtt ellenőrzi a listád és az áruházhálózat alapján, a pénztárban és minden új rendelésnél." },
      { t: "Te döntesz a feladás előtt", d: "A piros rendelések címkét kapnak az áruházban és e-mailes riasztást. Felhívod a vásárlót, kártyás fizetést kérsz, vagy nem adod fel a csomagot." },
    ] },
    feat: { title: "Minden, ami kell az át nem vett csomagok ellen", items: [
      { t: "Saját feketelista", d: "Felveheted azokat, akik nem vették át a csomagot, ok nélkül küldték vissza, vagy vitatták a kártyás fizetést. Egyezés e-mail, telefonszám, valamint név és cím alapján. A név önmagában soha nem számít." },
      { t: "Áruházak hálózata", d: "Ha más áruházak is jelzik ugyanazt a vásárlót, te is látod. Te állítod be, hány áruháztól lesz egy rendelés sárga vagy piros, és mely okok számítanak." },
      { t: "Rejtett utánvét a piros vásárlóknak", d: "A pénztár megtartja a kártyás fizetést, és csendben eltávolítja az utánvétet. Ha az áruháznak nincs más fizetési módja, semmi nem tűnik el." },
      { t: "Címkék és e-mailes riasztások", d: "API-kulccsal a piros és sárga rendelések címkét vagy megjegyzést kapnak közvetlenül az áruházban. Minden piros rendelésről e-mailt is kapsz." },
      { t: "Minden látogató útja", d: "Látod, mit nézett meg egy látogató, mit tett a kosárba, és hol hagyta el a pénztárat." },
    ] },
    orders: { title: "A rendeléseid egy pillantással", sub: "Minden új rendelést perceken belül ellenőrzünk. Pirosnál és sárgánál az okot is látod.", head: ["Rendelés", "Vásárló", "Összeg", "Semafor"], lv: { green: "Zöld", yellow: "Sárga", red: "Piros" }, rows: [
      { no: "#1042", name: "Kovács Anna", total: "18 900 Ft", level: "green", why: "Nincs jelzés" },
      { no: "#1043", name: "Nagy Péter", total: "32 500 Ft", level: "yellow", why: "1 áruház jelezte" },
      { no: "#1044", name: "Szabó Gábor", total: "51 000 Ft", level: "red", why: "Át nem vett csomag, 3 áruház" },
      { no: "#1045", name: "Tóth Eszter", total: "10 900 Ft", level: "green", why: "Nincs jelzés" },
    ] },
    trust: { title: "Úgy készült, hogy a személyes adatok privátak maradjanak", items: [
      "A hálózat az e-mailek és telefonszámok titkosított ujjlenyomatait osztja meg, soha nem olvasható neveket, címeket vagy számokat.",
      "Minden áruháznak egy szavazata van vásárlónként, így senki sem tehet egyedül pirossá egy vásárlót.",
      "A név önmagában senkit sem tilt le. A piroshoz e-mail- vagy telefonegyezés, vagy több áruház kell.",
      "A hálózattal való megosztást bármikor kikapcsolhatod a beállításokban.",
    ] },
    plat: { title: "Működik a platformoddal", text: `Gomag és MerchantPro esetén API-kulcs nélkül, bármely előfizetéssel.` },
    price: { title: "Egyszerű árak", sub: "14 nap ingyen, mindennel együtt. Utána választasz csomagot.", month: "/ hó", start: ["Havonta legfeljebb 1000 ellenőrzött rendelés", "1 áruház"], pro: ["Korlátlan rendelés", "Legfeljebb 5 áruház"], both: "Mindkét csomagban: feketelista, áruházhálózat, utánvét elrejtése, e-mailes riasztások, látogatói statisztika.", cta: "Ingyenes kezdés", eur: true, billing: "A számlázás román lejben történik; az euróösszeg tájékoztató jellegű." },
    faq: { title: "Kérdések", items: [
      { q: "Kell API-kulcs?", a: "Nem. Gomag és MerchantPro esetén elég egy kódsor az oldalon, bármely előfizetéssel. API-kulccsal a Semafor címkét vagy megjegyzést is ír a rendelésre az áruházban." },
      { q: "Látja a vásárló, hogy eltűnt az utánvét?", a: "Nem jelenik meg figyelmeztetés. Egyszerűen nem kínáljuk fel neki az utánvétet, a kártyás fizetés megmarad." },
      { q: "Mit osztunk meg más áruházakkal?", a: "Csak az e-mail, a telefonszám, valamint a név és cím titkosított ujjlenyomatát és az okot. Soha nem olvasható személyes adatot." },
      { q: "Letiltható tévedésből egy jó vásárló?", a: "A név önmagában nem számít, a név és cím legfeljebb sárgát ad. A pirosához e-mail- vagy telefonegyezés, vagy annyi áruház jelzése kell, ahányat te beállítasz." },
      { q: "Mi történik a 14 nap után?", a: "Választasz Start vagy Pro csomagot, és kártyával fizetsz. Csomag nélkül a Semafor nem ellenőrzi az új rendeléseket; a listád megmarad." },
    ] },
    end: { title: "Azoknak küldj, akik fizetnek.", sub: "Az áruházat pár perc alatt összekötöd. Az első 14 nap ingyenes." },
    foot: { geo: "IP-alapú helymeghatározás: DB-IP" },
  },
  cs: {
    title: "Semafor — konec nevyzvednutých zásilek na dobírku",
    desc: "Semafor kontroluje každou novou objednávku podle vaší černé listiny a sítě e-shopů a skryje dobírku zákazníkům, kteří si zásilky nevyzvedávají. Pro Gomag, MerchantPro, WooCommerce a Shopify.",
    nav: { how: "Jak to funguje", features: "Funkce", pricing: "Ceník", faq: "Otázky", login: "Přihlásit", start: "Začít zdarma" },
    hero: { h1: "Zjistěte, kdo si zásilku nevyzvedne, ještě než ji odešlete.", sub: "Semafor kontroluje každou novou objednávku podle vaší černé listiny a sítě e-shopů. Rizikoví zákazníci dostanou červenou a dobírka z jejich objednávky zmizí.", cta: "14 dní zdarma", note: "Bez platební karty. Funguje s Gomag, MerchantPro, WooCommerce a Shopify." },
    demo: { label: "Vyzkoušejte: vyberte zákazníka", good: "jana.novakova@example.com", bad: "nevyzvednuto@example.com", email: "E-mail", pay: "Platba", cod: "Dobírka", card: "Kartou", place: "Odeslat objednávku", green: "Žádná hlášení. Dobírka zůstává.", red: "Nevyzvednuté zásilky ve 3 e-shopech. Dobírka je skrytá, platba kartou zůstává.", quiet: "Zákazník nevidí žádné upozornění." },
    how: { title: "Tři kroky a pak to běží samo", steps: [
      { t: "Propojíte e-shop", d: "Pomocí API klíče, nebo u Gomag a MerchantPro jedním řádkem kódu na webu. Programátora nepotřebujete." },
      { t: "Každá objednávka dostane barvu", d: "Semafor kontroluje e-mail, telefon a jméno s adresou podle vaší listiny a sítě e-shopů, v košíku i u každé nové objednávky." },
      { t: "Rozhodnete před odesláním", d: "Červené objednávky dostanou štítek v e-shopu a upozornění e-mailem. Zavoláte zákazníkovi, požádáte o platbu kartou, nebo zásilku neodešlete." },
    ] },
    feat: { title: "Vše, co potřebujete proti nevyzvednutým zásilkám", items: [
      { t: "Vlastní černá listina", d: "Přidáte zákazníky, kteří si nevyzvedli zásilku, vrátili zboží bez důvodu nebo rozporovali platbu kartou. Shoda podle e-mailu, telefonu a jména s adresou. Samotné jméno se nikdy nepočítá." },
      { t: "Síť e-shopů", d: "Když stejného zákazníka nahlásí jiné e-shopy, uvidíte to i vy. Sami nastavíte, od kolika e-shopů je objednávka žlutá nebo červená a které důvody se počítají." },
      { t: "Skrytá dobírka pro červené zákazníky", d: "Pokladna ponechá platbu kartou a nenápadně odstraní dobírku. Pokud e-shop nemá jinou platební metodu, nic se neskryje." },
      { t: "Štítky a upozornění e-mailem", d: "S API klíčem dostanou červené a žluté objednávky štítek nebo poznámku přímo v e-shopu. Každá červená objednávka vám přijde i e-mailem." },
      { t: "Cesta každého návštěvníka", d: "Vidíte, co si návštěvník prohlížel, co vložil do košíku a kde opustil pokladnu." },
    ] },
    orders: { title: "Vaše objednávky na první pohled", sub: "Každá nová objednávka je zkontrolována během několika minut. U červené a žluté vidíte i důvod.", head: ["Objednávka", "Zákazník", "Částka", "Semafor"], lv: { green: "Zelená", yellow: "Žlutá", red: "Červená" }, rows: [
      { no: "#1042", name: "Jana Nováková", total: "1 190 Kč", level: "green", why: "Žádná hlášení" },
      { no: "#1043", name: "Petr Svoboda", total: "2 150 Kč", level: "yellow", why: "Nahlásil 1 e-shop" },
      { no: "#1044", name: "Tomáš Dvořák", total: "3 290 Kč", level: "red", why: "Nevyzvednutá zásilka, 3 e-shopy" },
      { no: "#1045", name: "Lucie Černá", total: "690 Kč", level: "green", why: "Žádná hlášení" },
    ] },
    trust: { title: "Navrženo tak, aby osobní údaje zůstaly soukromé", items: [
      "Síť sdílí šifrované otisky e-mailů a telefonů, nikdy čitelná jména, adresy ani čísla.",
      "Každý e-shop má u zákazníka jeden hlas, takže nikdo sám zákazníka červeným neoznačí.",
      "Samotné jméno nikoho nezablokuje. Červená vyžaduje shodu e-mailu nebo telefonu, nebo více e-shopů.",
      "Sdílení se sítí můžete kdykoli vypnout v nastavení.",
    ] },
    plat: { title: "Funguje s vaší platformou", text: `U Gomag a MerchantPro bez API klíče, s jakýmkoli předplatným.` },
    price: { title: "Jednoduchý ceník", sub: "14 dní zdarma se vším. Potom si vyberete tarif.", month: "/ měsíc", start: ["Až 1 000 zkontrolovaných objednávek měsíčně", "1 e-shop"], pro: ["Neomezeně objednávek", "Až 5 e-shopů"], both: "Oba tarify: černá listina, síť e-shopů, skrytí dobírky, upozornění e-mailem, statistika návštěvníků.", cta: "Začít zdarma", eur: true, billing: "Účtuje se v rumunských leích; částka v eurech je orientační." },
    faq: { title: "Otázky", items: [
      { q: "Potřebuji API klíč?", a: "Ne. U Gomag a MerchantPro stačí jeden řádek kódu na webu, s jakýmkoli předplatným. S API klíčem Semafor navíc zapíše štítek nebo poznámku k objednávce v e-shopu." },
      { q: "Vidí zákazník, že mu dobírka zmizela?", a: "Nezobrazí se žádné upozornění. Dobírka mu prostě není nabídnuta a platba kartou zůstává." },
      { q: "Co se sdílí s ostatními e-shopy?", a: "Jen šifrované otisky e-mailu, telefonu a jména s adresou a důvod. Nikdy čitelné osobní údaje." },
      { q: "Může být omylem zablokován dobrý zákazník?", a: "Samotné jméno se nepočítá a jméno s adresou dá nejvýše žlutou. Červená vyžaduje shodu e-mailu nebo telefonu, nebo hlášení od tolika e-shopů, kolik nastavíte." },
      { q: "Co se stane po 14 dnech?", a: "Vyberete si Start nebo Pro a zaplatíte kartou. Bez tarifu Semafor přestane kontrolovat nové objednávky; vaše listina zůstane." },
    ] },
    end: { title: "Posílejte těm, kdo zaplatí.", sub: "E-shop propojíte za pár minut. Prvních 14 dní je zdarma." },
    foot: { geo: "Geolokace IP od DB-IP" },
  },
  sk: {
    title: "Semafor — koniec nevyzdvihnutých zásielok na dobierku",
    desc: "Semafor kontroluje každú novú objednávku podľa vašej čiernej listiny a siete e-shopov a skryje dobierku zákazníkom, ktorí si zásielky nevyzdvihujú. Pre Gomag, MerchantPro, WooCommerce a Shopify.",
    nav: { how: "Ako to funguje", features: "Funkcie", pricing: "Cenník", faq: "Otázky", login: "Prihlásiť", start: "Začať zadarmo" },
    hero: { h1: "Zistite, kto si zásielku nevyzdvihne, ešte kým ju odošlete.", sub: "Semafor kontroluje každú novú objednávku podľa vašej čiernej listiny a siete e-shopov. Rizikoví zákazníci dostanú červenú a dobierka z ich objednávky zmizne.", cta: "14 dní zadarmo", note: "Bez platobnej karty. Funguje s Gomag, MerchantPro, WooCommerce a Shopify." },
    demo: { label: "Vyskúšajte: vyberte zákazníka", good: "zuzana.kovacova@example.com", bad: "nevyzdvihnute@example.com", email: "E-mail", pay: "Platba", cod: "Dobierka", card: "Kartou", place: "Odoslať objednávku", green: "Žiadne hlásenia. Dobierka zostáva.", red: "Nevyzdvihnuté zásielky v 3 e-shopoch. Dobierka je skrytá, platba kartou zostáva.", quiet: "Zákazník nevidí žiadne upozornenie." },
    stat: { value: "80,1 %", text: "e-shopov na Slovensku ponúka dobierku. Každá nevyzdvihnutá zásielka znamená dvakrát zaplatenú dopravu.", src: "ECDB, 2025", href: "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096" },
    how: { title: "Tri kroky a potom to beží samo", steps: [
      { t: "Prepojíte e-shop", d: "Pomocou API kľúča, alebo pri Gomag a MerchantPro jedným riadkom kódu na webe. Programátora nepotrebujete." },
      { t: "Každá objednávka dostane farbu", d: "Semafor kontroluje e-mail, telefón a meno s adresou podľa vašej listiny a siete e-shopov, v pokladni aj pri každej novej objednávke." },
      { t: "Rozhodnete pred odoslaním", d: "Červené objednávky dostanú štítok v e-shope a upozornenie e-mailom. Zavoláte zákazníkovi, požiadate o platbu kartou, alebo zásielku neodošlete." },
    ] },
    feat: { title: "Všetko, čo potrebujete proti nevyzdvihnutým zásielkam", items: [
      { t: "Vlastná čierna listina", d: "Pridáte zákazníkov, ktorí si nevyzdvihli zásielku, vrátili tovar bez dôvodu alebo spochybnili platbu kartou. Zhoda podľa e-mailu, telefónu a mena s adresou. Samotné meno sa nikdy nepočíta." },
      { t: "Sieť e-shopov", d: "Keď toho istého zákazníka nahlásia iné e-shopy, uvidíte to aj vy. Sami nastavíte, od koľkých e-shopov je objednávka žltá alebo červená a ktoré dôvody sa počítajú." },
      { t: "Skrytá dobierka pre červených zákazníkov", d: "Pokladňa ponechá platbu kartou a nenápadne odstráni dobierku. Ak e-shop nemá inú platobnú metódu, nič sa neskryje." },
      { t: "Štítky a upozornenia e-mailom", d: "S API kľúčom dostanú červené a žlté objednávky štítok alebo poznámku priamo v e-shope. Každá červená objednávka vám príde aj e-mailom." },
      { t: "Cesta každého návštevníka", d: "Vidíte, čo si návštevník prezeral, čo vložil do košíka a kde opustil pokladňu." },
    ] },
    orders: { title: "Vaše objednávky na prvý pohľad", sub: "Každá nová objednávka je skontrolovaná v priebehu niekoľkých minút. Pri červenej a žltej vidíte aj dôvod.", head: ["Objednávka", "Zákazník", "Suma", "Semafor"], lv: { green: "Zelená", yellow: "Žltá", red: "Červená" }, rows: [
      { no: "#1042", name: "Zuzana Kováčová", total: "49,00 €", level: "green", why: "Žiadne hlásenia" },
      { no: "#1043", name: "Martin Horváth", total: "86,50 €", level: "yellow", why: "Nahlásil 1 e-shop" },
      { no: "#1044", name: "Peter Varga", total: "132,00 €", level: "red", why: "Nevyzdvihnutá zásielka, 3 e-shopy" },
      { no: "#1045", name: "Lucia Tóthová", total: "27,90 €", level: "green", why: "Žiadne hlásenia" },
    ] },
    trust: { title: "Navrhnuté tak, aby osobné údaje zostali súkromné", items: [
      "Sieť zdieľa šifrované odtlačky e-mailov a telefónov, nikdy čitateľné mená, adresy ani čísla.",
      "Každý e-shop má pri zákazníkovi jeden hlas, takže nikto sám zákazníka červenou neoznačí.",
      "Samotné meno nikoho nezablokuje. Červená vyžaduje zhodu e-mailu alebo telefónu, alebo viac e-shopov.",
      "Zdieľanie so sieťou môžete kedykoľvek vypnúť v nastaveniach.",
    ] },
    plat: { title: "Funguje s vašou platformou", text: `Pri Gomag a MerchantPro bez API kľúča, s akýmkoľvek predplatným.` },
    price: { title: "Jednoduchý cenník", sub: "14 dní zadarmo so všetkým. Potom si vyberiete tarif.", month: "/ mesiac", start: ["Až 1 000 skontrolovaných objednávok mesačne", "1 e-shop"], pro: ["Neobmedzene objednávok", "Až 5 e-shopov"], both: "Oba tarify: čierna listina, sieť e-shopov, skrytie dobierky, upozornenia e-mailom, štatistika návštevníkov.", cta: "Začať zadarmo", eur: true, billing: "Fakturuje sa v rumunských lei; suma v eurách je orientačná." },
    faq: { title: "Otázky", items: [
      { q: "Potrebujem API kľúč?", a: "Nie. Pri Gomag a MerchantPro stačí jeden riadok kódu na webe, s akýmkoľvek predplatným. S API kľúčom Semafor navyše zapíše štítok alebo poznámku k objednávke v e-shope." },
      { q: "Vidí zákazník, že mu dobierka zmizla?", a: "Nezobrazí sa žiadne upozornenie. Dobierka mu jednoducho nie je ponúknutá a platba kartou zostáva." },
      { q: "Čo sa zdieľa s ostatnými e-shopmi?", a: "Len šifrované odtlačky e-mailu, telefónu a mena s adresou a dôvod. Nikdy čitateľné osobné údaje." },
      { q: "Môže byť omylom zablokovaný dobrý zákazník?", a: "Samotné meno sa nepočíta a meno s adresou dá najviac žltú. Červená vyžaduje zhodu e-mailu alebo telefónu, alebo hlásenia od toľkých e-shopov, koľko nastavíte." },
      { q: "Čo sa stane po 14 dňoch?", a: "Vyberiete si Start alebo Pro a zaplatíte kartou. Bez tarifu Semafor prestane kontrolovať nové objednávky; vaša listina zostane." },
    ] },
    end: { title: "Posielajte tým, ktorí zaplatia.", sub: "E-shop prepojíte za pár minút. Prvých 14 dní je zadarmo." },
    foot: { geo: "Geolokácia IP od DB-IP" },
  },
  pl: {
    title: "Semafor — koniec z nieodebranymi paczkami za pobraniem",
    desc: "Semafor sprawdza każde nowe zamówienie według Twojej czarnej listy i sieci sklepów internetowych oraz ukrywa płatność za pobraniem przed klientami, którzy nie odbierają paczek. Dla Gomag, MerchantPro, WooCommerce i Shopify.",
    nav: { how: "Jak to działa", features: "Funkcje", pricing: "Cennik", faq: "Pytania", login: "Zaloguj się", start: "Zacznij za darmo" },
    hero: { h1: "Dowiedz się, kto nie odbierze paczki, zanim ją wyślesz.", sub: "Semafor sprawdza każde nowe zamówienie według Twojej czarnej listy i sieci sklepów internetowych. Ryzykowni klienci dostają czerwone światło, a płatność za pobraniem znika z ich zamówienia.", cta: "14 dni za darmo", note: "Bez karty. Działa z Gomag, MerchantPro, WooCommerce i Shopify." },
    demo: { label: "Wypróbuj: wybierz klienta", good: "anna.kowalska@example.com", bad: "nieodebrana.paczka@example.com", email: "E-mail", pay: "Płatność", cod: "Za pobraniem", card: "Karta", place: "Zamawiam", green: "Brak zgłoszeń. Pobranie zostaje.", red: "Nieodebrane paczki w 3 sklepach. Pobranie ukryte, płatność kartą zostaje.", quiet: "Klient nie widzi żadnego ostrzeżenia." },
    stat: { value: "60,7%", text: "sklepów internetowych w Polsce oferuje płatność za pobraniem. Każda nieodebrana paczka to podwójnie opłacona wysyłka.", src: "ECDB, 2025", href: "https://ecdb.com/blog/cash-on-delivery-is-most-used-in-middle-and-central-europe/5096" },
    how: { title: "Trzy kroki, potem działa samo", steps: [
      { t: "Podłączasz sklep", d: "Kluczem API albo, w Gomag i MerchantPro, jedną linijką kodu na stronie. Nie potrzebujesz programisty." },
      { t: "Każde zamówienie dostaje kolor", d: "Semafor sprawdza e-mail, telefon oraz imię i nazwisko z adresem według Twojej listy i sieci sklepów, w koszyku i przy każdym nowym zamówieniu." },
      { t: "Decydujesz przed wysyłką", d: "Czerwone zamówienia dostają etykietę w sklepie i powiadomienie e-mailem. Dzwonisz do klienta, prosisz o płatność kartą albo nie wysyłasz." },
    ] },
    feat: { title: "Wszystko, czego potrzebujesz przeciw nieodebranym paczkom", items: [
      { t: "Własna czarna lista", d: "Dodajesz klientów, którzy nie odebrali paczki, zwrócili towar bez powodu albo zakwestionowali płatność kartą. Dopasowanie po e-mailu, telefonie oraz imieniu i nazwisku z adresem. Samo imię i nazwisko nigdy się nie liczy." },
      { t: "Sieć sklepów", d: "Gdy inne sklepy zgłoszą tego samego klienta, widzisz to także Ty. Ustawiasz, od ilu sklepów zamówienie staje się żółte lub czerwone i które powody się liczą." },
      { t: "Ukryte pobranie dla czerwonych klientów", d: "Koszyk zostawia płatność kartą i dyskretnie usuwa płatność za pobraniem. Jeśli sklep nie ma innej metody płatności, nic nie jest ukrywane." },
      { t: "Etykiety i powiadomienia e-mailem", d: "Z kluczem API czerwone i żółte zamówienia dostają etykietę lub notatkę bezpośrednio w sklepie. O każdym czerwonym zamówieniu dowiesz się też z e-maila." },
      { t: "Ścieżka każdego odwiedzającego", d: "Widzisz, co oglądał każdy odwiedzający, co dodał do koszyka i gdzie porzucił zamówienie." },
    ] },
    orders: { title: "Twoje zamówienia w jednym spojrzeniu", sub: "Każde nowe zamówienie jest sprawdzane w ciągu kilku minut. Przy czerwonym i żółtym widzisz też powód.", head: ["Zamówienie", "Klient", "Kwota", "Semafor"], lv: { green: "Zielony", yellow: "Żółty", red: "Czerwony" }, rows: [
      { no: "#1042", name: "Anna Kowalska", total: "189,00 zł", level: "green", why: "Brak zgłoszeń" },
      { no: "#1043", name: "Piotr Nowak", total: "245,50 zł", level: "yellow", why: "Zgłoszony przez 1 sklep" },
      { no: "#1044", name: "Marek Wiśniewski", total: "412,00 zł", level: "red", why: "Nieodebrana paczka, 3 sklepy" },
      { no: "#1045", name: "Magda Wójcik", total: "99,90 zł", level: "green", why: "Brak zgłoszeń" },
    ] },
    trust: { title: "Zbudowany tak, by dane osobowe pozostały prywatne", items: [
      "Sieć udostępnia zaszyfrowane odciski e-maili i telefonów, nigdy czytelne nazwiska, adresy ani numery.",
      "Każdy sklep ma jeden głos na klienta, więc nikt sam nie oznaczy klienta na czerwono.",
      "Samo imię i nazwisko nikogo nie blokuje. Czerwony wymaga zgodności e-maila lub telefonu albo kilku sklepów.",
      "Udostępnianie w sieci możesz w każdej chwili wyłączyć w ustawieniach.",
    ] },
    plat: { title: "Działa z Twoją platformą", text: `W Gomag i MerchantPro bez klucza API, w każdym abonamencie.` },
    price: { title: "Prosty cennik", sub: "14 dni za darmo, wszystko w cenie. Potem wybierasz plan.", month: "/ miesiąc", start: ["Do 1000 sprawdzonych zamówień miesięcznie", "1 sklep"], pro: ["Bez limitu zamówień", "Do 5 sklepów"], both: "Oba plany: czarna lista, sieć sklepów, ukrywanie pobrania, powiadomienia e-mailem, statystyki odwiedzających.", cta: "Zacznij za darmo", eur: true, billing: "Rozliczenie w lejach rumuńskich; kwota w euro jest orientacyjna." },
    faq: { title: "Pytania", items: [
      { q: "Czy potrzebuję klucza API?", a: "Nie. W Gomag i MerchantPro wystarczy jedna linijka kodu na stronie, w każdym abonamencie. Z kluczem API Semafor dopisuje też etykietę lub notatkę do zamówienia w sklepie." },
      { q: "Czy klient widzi, że zniknęło pobranie?", a: "Nie pojawia się żadne ostrzeżenie. Pobranie po prostu nie jest mu oferowane, a płatność kartą zostaje." },
      { q: "Co jest udostępniane innym sklepom?", a: "Tylko zaszyfrowane odciski e-maila, telefonu oraz imienia i nazwiska z adresem, razem z powodem. Nigdy czytelne dane osobowe." },
      { q: "Czy dobry klient może zostać zablokowany przez pomyłkę?", a: "Samo imię i nazwisko się nie liczy, a imię i nazwisko z adresem daje najwyżej żółty. Czerwony wymaga zgodności e-maila lub telefonu albo zgłoszeń od tylu sklepów, ile ustawisz." },
      { q: "Co się dzieje po 14 dniach?", a: "Wybierasz Start lub Pro i płacisz kartą. Bez planu Semafor przestaje sprawdzać nowe zamówienia; Twoja lista zostaje." },
    ] },
    end: { title: "Wysyłaj tym, którzy płacą.", sub: "Podłączysz sklep w kilka minut. Pierwsze 14 dni jest za darmo." },
    foot: { geo: "Geolokalizacja IP: DB-IP" },
  },
  hr: {
    title: "Semafor — kraj nepreuzetim paketima s plaćanjem pouzećem",
    desc: "Semafor provjerava svaku novu narudžbu prema vašoj crnoj listi i mreži web trgovina te skriva plaćanje pouzećem kupcima koji ne preuzimaju pakete. Za Gomag, MerchantPro, WooCommerce i Shopify.",
    nav: { how: "Kako radi", features: "Mogućnosti", pricing: "Cijene", faq: "Pitanja", login: "Prijava", start: "Počnite besplatno" },
    hero: { h1: "Saznajte tko neće preuzeti paket prije nego što ga pošaljete.", sub: "Semafor provjerava svaku novu narudžbu prema vašoj crnoj listi i mreži web trgovina. Rizični kupci dobivaju crveno svjetlo, a plaćanje pouzećem nestaje iz njihove narudžbe.", cta: "14 dana besplatno", note: "Bez kartice. Radi s Gomag, MerchantPro, WooCommerce i Shopify." },
    demo: { label: "Isprobajte: odaberite kupca", good: "ana.horvat@example.com", bad: "nepreuzet.paket@example.com", email: "E-pošta", pay: "Plaćanje", cod: "Pouzećem", card: "Kartica", place: "Naruči", green: "Nema prijava. Pouzeće ostaje.", red: "Nepreuzeti paketi u 3 trgovine. Pouzeće je skriveno, plaćanje karticom ostaje.", quiet: "Kupac ne vidi nikakvo upozorenje." },
    how: { title: "Tri koraka, a onda radi samo", steps: [
      { t: "Povežete trgovinu", d: "API ključem ili, kod Gomaga i MerchantPra, jednim retkom koda na stranici. Ne treba vam programer." },
      { t: "Svaka narudžba dobiva boju", d: "Semafor provjerava e-poštu, telefon te ime s adresom prema vašoj listi i mreži trgovina, na blagajni i kod svake nove narudžbe." },
      { t: "Vi odlučujete prije slanja", d: "Crvene narudžbe dobivaju oznaku u trgovini i upozorenje e-poštom. Nazovete kupca, zatražite plaćanje karticom ili ne pošaljete paket." },
    ] },
    feat: { title: "Sve što vam treba protiv nepreuzetih paketa", items: [
      { t: "Vaša crna lista", d: "Dodajete kupce koji nisu preuzeli paket, vratili su robu bez razloga ili osporili plaćanje karticom. Podudaranje po e-pošti, telefonu te imenu s adresom. Samo ime nikad se ne računa." },
      { t: "Mreža trgovina", d: "Kad druge trgovine prijave istog kupca, vidite to i vi. Sami birate od koliko trgovina narudžba postaje žuta ili crvena i koji se razlozi računaju." },
      { t: "Skriveno pouzeće za crvene kupce", d: "Blagajna zadržava plaćanje karticom i diskretno uklanja pouzeće. Ako trgovina nema drugi način plaćanja, ništa se ne skriva." },
      { t: "Oznake i upozorenja e-poštom", d: "S API ključem crvene i žute narudžbe dobivaju oznaku ili bilješku izravno u trgovini. Svaka crvena narudžba stiže vam i e-poštom." },
      { t: "Put svakog posjetitelja", d: "Vidite što je posjetitelj gledao, što je stavio u košaricu i gdje je napustio blagajnu." },
    ] },
    orders: { title: "Vaše narudžbe na prvi pogled", sub: "Svaka nova narudžba provjerava se u nekoliko minuta. Kod crvene i žute vidite i razlog.", head: ["Narudžba", "Kupac", "Iznos", "Semafor"], lv: { green: "Zeleno", yellow: "Žuto", red: "Crveno" }, rows: [
      { no: "#1042", name: "Ana Horvat", total: "49,00 €", level: "green", why: "Nema prijava" },
      { no: "#1043", name: "Ivan Kovačević", total: "86,50 €", level: "yellow", why: "Prijavila 1 trgovina" },
      { no: "#1044", name: "Marko Babić", total: "132,00 €", level: "red", why: "Nepreuzet paket, 3 trgovine" },
      { no: "#1045", name: "Petra Novak", total: "27,90 €", level: "green", why: "Nema prijava" },
    ] },
    trust: { title: "Izgrađeno tako da osobni podaci ostanu privatni", items: [
      "Mreža dijeli šifrirane otiske e-adresa i telefona, nikad čitljiva imena, adrese ni brojeve.",
      "Svaka trgovina ima jedan glas po kupcu, pa nitko sam ne može kupca označiti crveno.",
      "Samo ime nikoga ne blokira. Za crveno treba podudaranje e-pošte ili telefona, ili više trgovina.",
      "Dijeljenje s mrežom možete isključiti u bilo kojem trenutku u postavkama.",
    ] },
    plat: { title: "Radi s vašom platformom", text: `Kod Gomaga i MerchantPra bez API ključa, uz bilo koju pretplatu.` },
    price: { title: "Jednostavne cijene", sub: "14 dana besplatno, sve uključeno. Zatim birate paket.", month: "/ mjesečno", start: ["Do 1.000 provjerenih narudžbi mjesečno", "1 trgovina"], pro: ["Neograničeno narudžbi", "Do 5 trgovina"], both: "Oba paketa: crna lista, mreža trgovina, skrivanje pouzeća, upozorenja e-poštom, statistika posjetitelja.", cta: "Počnite besplatno", eur: true, billing: "Naplata je u rumunjskim lejima; iznos u eurima je okviran." },
    faq: { title: "Pitanja", items: [
      { q: "Trebam li API ključ?", a: "Ne. Kod Gomaga i MerchantPra dovoljan je jedan redak koda na stranici, uz bilo koju pretplatu. S API ključem Semafor upisuje i oznaku ili bilješku na narudžbu u trgovini." },
      { q: "Vidi li kupac da je pouzeće uklonjeno?", a: "Ne prikazuje se nikakvo upozorenje. Pouzeće mu se jednostavno ne nudi, a plaćanje karticom ostaje." },
      { q: "Što se dijeli s drugim trgovinama?", a: "Samo šifrirani otisci e-pošte, telefona te imena s adresom, zajedno s razlogom. Nikad čitljivi osobni podaci." },
      { q: "Može li dobar kupac biti blokiran greškom?", a: "Samo ime se ne računa, a ime s adresom daje najviše žuto. Za crveno treba podudaranje e-pošte ili telefona, ili prijave od onoliko trgovina koliko odaberete." },
      { q: "Što se događa nakon 14 dana?", a: "Birate Start ili Pro i plaćate karticom. Bez paketa Semafor prestaje provjeravati nove narudžbe; vaša lista ostaje." },
    ] },
    end: { title: "Šaljite onima koji plaćaju.", sub: "Trgovinu povežete u nekoliko minuta. Prvih 14 dana je besplatno." },
    foot: { geo: "IP geolokacija: DB-IP" },
  },
};
