// Sign-up and log-in in the landing's languages (23.12.2026, after the usability audit: a Greek visitor pressed
// "Start" and landed on a Romanian form with only 4 countries).
import type { Lang } from "./i18n";

export interface AuthT {
  reg: string; login: string; company: string; optional: string; email: string; password: string; show: string; hide: string;
  country: string; create: string; enter: string; have: string; noAcc: string; createOne: string; trial: string; plan: string; back: string;
  e: { email: string; pw: string; closed: string; exists: string; wrong: string };
}

export const AUTH: Record<Lang, AuthT> = {
  ro: { reg: "Cont nou", login: "Intră în cont", company: "Firma sau magazinul", optional: "opțional", email: "E-mail", password: "Parolă", show: "Arată", hide: "Ascunde",
    country: "Țara magazinului", create: "Creează cont", enter: "Intră", have: "Ai deja cont?", noAcc: "Nu ai cont?", createOne: "Creează unul",
    trial: "14 zile gratuite, fără card.", plan: "Plan ales", back: "Înapoi la Semafor",
    e: { email: "E-mail invalid.", pw: "Parola trebuie să aibă cel puțin 8 caractere.", closed: "Înregistrarea este deocamdată închisă.", exists: "Există deja un cont cu acest e-mail.", wrong: "E-mail sau parolă greșită." } },
  en: { reg: "Create your account", login: "Log in", company: "Company or store", optional: "optional", email: "E-mail", password: "Password", show: "Show", hide: "Hide",
    country: "Store country", create: "Create account", enter: "Log in", have: "Already have an account?", noAcc: "No account yet?", createOne: "Create one",
    trial: "14 days free, no card needed.", plan: "Chosen plan", back: "Back to Semafor",
    e: { email: "Invalid e-mail.", pw: "The password needs at least 8 characters.", closed: "Sign-up is closed for now.", exists: "An account with this e-mail already exists.", wrong: "Wrong e-mail or password." } },
  bg: { reg: "Нов акаунт", login: "Вход", company: "Фирма или магазин", optional: "по желание", email: "Имейл", password: "Парола", show: "Покажи", hide: "Скрий",
    country: "Държава на магазина", create: "Създай акаунт", enter: "Вход", have: "Вече имате акаунт?", noAcc: "Нямате акаунт?", createOne: "Създайте",
    trial: "14 дни безплатно, без карта.", plan: "Избран план", back: "Обратно към Semafor",
    e: { email: "Невалиден имейл.", pw: "Паролата трябва да е поне 8 знака.", closed: "Регистрацията засега е затворена.", exists: "Вече има акаунт с този имейл.", wrong: "Грешен имейл или парола." } },
  el: { reg: "Νέος λογαριασμός", login: "Σύνδεση", company: "Εταιρεία ή κατάστημα", optional: "προαιρετικό", email: "Email", password: "Κωδικός", show: "Εμφάνιση", hide: "Απόκρυψη",
    country: "Χώρα καταστήματος", create: "Δημιουργία λογαριασμού", enter: "Σύνδεση", have: "Έχετε ήδη λογαριασμό;", noAcc: "Δεν έχετε λογαριασμό;", createOne: "Δημιουργήστε",
    trial: "14 ημέρες δωρεάν, χωρίς κάρτα.", plan: "Πακέτο", back: "Πίσω στο Semafor",
    e: { email: "Μη έγκυρο email.", pw: "Ο κωδικός χρειάζεται τουλάχιστον 8 χαρακτήρες.", closed: "Οι εγγραφές είναι προς το παρόν κλειστές.", exists: "Υπάρχει ήδη λογαριασμός με αυτό το email.", wrong: "Λάθος email ή κωδικός." } },
  hu: { reg: "Új fiók", login: "Belépés", company: "Cég vagy áruház", optional: "nem kötelező", email: "E-mail", password: "Jelszó", show: "Mutat", hide: "Elrejt",
    country: "Az áruház országa", create: "Fiók létrehozása", enter: "Belépés", have: "Van már fiókod?", noAcc: "Nincs még fiókod?", createOne: "Hozz létre egyet",
    trial: "14 nap ingyen, bankkártya nélkül.", plan: "Választott csomag", back: "Vissza a Semaforhoz",
    e: { email: "Érvénytelen e-mail.", pw: "A jelszó legalább 8 karakter legyen.", closed: "A regisztráció egyelőre zárva van.", exists: "Ezzel az e-maillel már van fiók.", wrong: "Hibás e-mail vagy jelszó." } },
  cs: { reg: "Nový účet", login: "Přihlášení", company: "Firma nebo e-shop", optional: "nepovinné", email: "E-mail", password: "Heslo", show: "Zobrazit", hide: "Skrýt",
    country: "Země e-shopu", create: "Vytvořit účet", enter: "Přihlásit", have: "Už máte účet?", noAcc: "Nemáte účet?", createOne: "Vytvořte si ho",
    trial: "14 dní zdarma, bez karty.", plan: "Zvolený tarif", back: "Zpět na Semafor",
    e: { email: "Neplatný e-mail.", pw: "Heslo musí mít alespoň 8 znaků.", closed: "Registrace je zatím uzavřená.", exists: "Účet s tímto e-mailem už existuje.", wrong: "Špatný e-mail nebo heslo." } },
  sk: { reg: "Nový účet", login: "Prihlásenie", company: "Firma alebo e-shop", optional: "nepovinné", email: "E-mail", password: "Heslo", show: "Zobraziť", hide: "Skryť",
    country: "Krajina e-shopu", create: "Vytvoriť účet", enter: "Prihlásiť", have: "Už máte účet?", noAcc: "Nemáte účet?", createOne: "Vytvorte si ho",
    trial: "14 dní zadarmo, bez karty.", plan: "Zvolený tarif", back: "Späť na Semafor",
    e: { email: "Neplatný e-mail.", pw: "Heslo musí mať aspoň 8 znakov.", closed: "Registrácia je zatiaľ zatvorená.", exists: "Účet s týmto e-mailom už existuje.", wrong: "Nesprávny e-mail alebo heslo." } },
  pl: { reg: "Nowe konto", login: "Logowanie", company: "Firma lub sklep", optional: "opcjonalnie", email: "E-mail", password: "Hasło", show: "Pokaż", hide: "Ukryj",
    country: "Kraj sklepu", create: "Załóż konto", enter: "Zaloguj się", have: "Masz już konto?", noAcc: "Nie masz konta?", createOne: "Załóż je",
    trial: "14 dni za darmo, bez karty.", plan: "Wybrany plan", back: "Wróć do Semafor",
    e: { email: "Nieprawidłowy e-mail.", pw: "Hasło musi mieć co najmniej 8 znaków.", closed: "Rejestracja jest na razie zamknięta.", exists: "Konto z tym e-mailem już istnieje.", wrong: "Błędny e-mail lub hasło." } },
  hr: { reg: "Novi račun", login: "Prijava", company: "Tvrtka ili trgovina", optional: "neobavezno", email: "E-pošta", password: "Lozinka", show: "Prikaži", hide: "Sakrij",
    country: "Država trgovine", create: "Izradi račun", enter: "Prijavi se", have: "Već imate račun?", noAcc: "Nemate račun?", createOne: "Izradite ga",
    trial: "14 dana besplatno, bez kartice.", plan: "Odabrani paket", back: "Natrag na Semafor",
    e: { email: "Neispravna e-pošta.", pw: "Lozinka mora imati barem 8 znakova.", closed: "Registracija je zasad zatvorena.", exists: "Račun s ovom e-poštom već postoji.", wrong: "Pogrešna e-pošta ili lozinka." } },
};

/** The store countries Semafor knows phone codes for (core/normalize.ts), the visitor's own first. */
export const STORE_COUNTRIES = ["RO", "MD", "BG", "GR", "CY", "HU", "CZ", "SK", "PL", "HR", "RS", "SI", "AT", "DE", "IT", "ES", "FR", "GB"] as const;
