# Formularz kontaktowy: Cloudflare Worker + Resend

Strona jest statyczna na Firebase, więc formularz wysyła dane na `amstrongus.com/api/contact`,
a to zapytanie przejmuje Cloudflare Worker (`contact-worker.js`) i wysyła maila przez Resend,
tak jak na hiredar.app. Klucze trzymamy tylko w Cloudflare, nigdy w repo.

## 1. Resend
1. Na resend.com → API Keys → Create API Key (uprawnienie „Sending access”). Możesz użyć konta z Hiredar.
2. Najlepiej: Domains → Add Domain → `amstrongus.com` i dodaj pokazane rekordy DNS w Cloudflare
   (Resend potrafi je dodać sam przez „Sign in to Cloudflare”). Nie ruszają obecnej poczty
   (Email Routing zostaje na `amstrongus.com`, Resend używa `send.amstrongus.com` i `resend._domainkey`).
   Bez tego kroku wysyłka działa tylko na adres, na który założone jest konto Resend.

## 2. Worker w Cloudflare
1. Cloudflare → Workers & Pages → Create → Create Worker, nazwa np. `amstrongus-contact` → Deploy.
2. Edit code → wklej całą zawartość `contact-worker.js` → Deploy.
3. Settings → Variables and Secrets:
   - `RESEND_API_KEY` (typ Secret): klucz z Resend
   - `LEADS_TO` (Text): adres, na który mają przychodzić wiadomości
   - `LEADS_FROM` (Text, opcjonalnie, po weryfikacji domeny): `AmStrongus <kontakt@amstrongus.com>`
4. Settings → Domains & Routes → Add → Route: `amstrongus.com/api/contact`, strefa `amstrongus.com`.

## 3. Test
Wyślij formularz na amstrongus.com (odczekaj kilka sekund po załadowaniu strony, szybsze wysyłki są
traktowane jak bot). Mail ma przyjść na `LEADS_TO`, a „Odpowiedz” trafi do nadawcy (reply_to).

## Ochrona przed spamem
- ukryte pole `website` (honeypot): wypełnione → 200 OK, nic nie wysyłamy
- czas: formularz wysłany szybciej niż 2,5 s po załadowaniu strony → 200 OK, nic nie wysyłamy
- tylko zapytania z `https://amstrongus.com` i `https://www.amstrongus.com`
- pola przycinane do limitu, bez znaków sterujących; treści nie logujemy
