# Planner

Firmowy planer zadań — każdy w zespole ma swój panel "Mój dzień" z taskami,
statusami (do zrobienia / w trakcie / zrobione) i updatami, plus wspólny kalendarz.

## Uruchomienie lokalne

```
npm install
npm run dev
```

Bez konfiguracji Supabase apka działa w trybie lokalnym (dane tylko na tym komputerze).

## Wspólna baza — Supabase (żeby zespół widział to samo)

1. Załóż darmowe konto na https://supabase.com i utwórz nowy projekt.
2. W projekcie wejdź w **SQL Editor**, wklej zawartość pliku `supabase.sql` i kliknij **Run**.
3. Wejdź w **Project Settings -> API** i skopiuj **Project URL** oraz **anon public key**.
4. Skopiuj plik `.env.example` jako `.env` i wklej tam oba klucze.
5. Restart `npm run dev` — od teraz dane są wspólne.

## Deploy na Vercel

1. Wrzuć projekt na GitHub (Vercel importuje repo).
2. Na https://vercel.com -> **Add New -> Project** -> wybierz repo. Vercel sam wykryje Vite.
3. W kroku konfiguracji dodaj **Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. **Deploy**. Każdy w firmie otwiera adres z Vercela, raz wybiera siebie z listy
   i przeglądarka go zapamiętuje.

## Jak to działa

- **Wybór użytkownika** — bez logowania; wybór zapamiętany w przeglądarce (localStorage).
- **Mój dzień** — zaległe, dzisiejsze i nadchodzące taski przypisane do Ciebie;
  zmiana statusu jednym kliknięciem, updaty/komentarze pod każdym taskiem.
- **Kalendarz** — widok całego zespołu, filtrowanie po osobie, klik w dzień = nowe zadanie.
- **Synchronizacja** — zmiany pojawiają się na innych komputerach na żywo (Supabase Realtime).
