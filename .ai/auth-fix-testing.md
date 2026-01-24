# Instrukcja testowania naprawy synchronizacji sesji

## 🚀 Uruchomienie aplikacji

```bash
npm run dev
```

Aplikacja powinna uruchomić się na porcie 3000.

## ✅ Scenariusze testowe

### Test 1: Logowanie użytkownika

**Kroki:**
1. Otwórz aplikację w przeglądarce: `http://localhost:3000`
2. Kliknij "Zaloguj" w nawigacji
3. Wprowadź poprawne dane logowania:
   - Email: [twój testowy email]
   - Hasło: [twoje testowe hasło]
4. Kliknij "Zaloguj się"

**Oczekiwany rezultat:**
- ✅ Toast z komunikatem "Zalogowano pomyślnie"
- ✅ Przekierowanie na stronę główną
- ✅ W nawigacji widoczne: "Ulubione", "Zgłoś skład", "Moje zgłoszenia", "Wyloguj"
- ✅ BRAK opcji "Zaloguj" i "Zarejestruj"

**Typowe błędy do sprawdzenia:**
- ❌ Jeśli nadal widoczne "Zaloguj" i "Zarejestruj" - problem z synchronizacją sesji
- ❌ Jeśli błąd w konsoli - sprawdź logi przeglądarki (F12)

---

### Test 2: Odświeżenie strony po zalogowaniu

**Kroki:**
1. Będąc zalogowanym, naciśnij F5 (odśwież stronę)

**Oczekiwany rezultat:**
- ✅ Nadal jesteś zalogowany
- ✅ W nawigacji widoczne opcje zalogowanego użytkownika
- ✅ Brak migotania/zmiany stanu nawigacji

**Typowe błędy:**
- ❌ Po odświeżeniu wygląda jakbyś był wylogowany - problem z cookies

---

### Test 3: Wylogowanie użytkownika

**Kroki:**
1. Będąc zalogowanym, kliknij "Wyloguj" w nawigacji

**Oczekiwany rezultat:**
- ✅ Przekierowanie na stronę główną
- ✅ W nawigacji widoczne: "Zaloguj", "Zarejestruj"
- ✅ BRAK opcji "Ulubione", "Zgłoś skład", "Moje zgłoszenia", "Wyloguj"

---

### Test 4: Rejestracja nowego użytkownika

**Kroki:**
1. Otwórz aplikację w trybie incognito/prywatnym
2. Kliknij "Zarejestruj"
3. Wprowadź dane:
   - Email: [nowy email]
   - Hasło: [min. 6 znaków]
   - Potwierdź hasło: [takie same hasło]
4. Kliknij "Zarejestruj się"

**Oczekiwany rezultat:**
- ✅ Toast z komunikatem "Konto zostało utworzone i zalogowano pomyślnie"
- ✅ Przekierowanie na stronę główną
- ✅ Jesteś automatycznie zalogowany
- ✅ W nawigacji widoczne opcje zalogowanego użytkownika

---

### Test 5: Nawigacja między stronami (zalogowany)

**Kroki:**
1. Zaloguj się
2. Przejdź do różnych stron: Strona główna → Ulubione → Strona główna

**Oczekiwany rezultat:**
- ✅ Stan zalogowania jest zachowany na wszystkich stronach
- ✅ Brak ponownego ładowania stanu użytkownika
- ✅ Płynna nawigacja

---

### Test 6: DevTools - sprawdzenie cookies

**Kroki:**
1. Zaloguj się
2. Otwórz DevTools (F12)
3. Zakładka "Application" → "Cookies" → localhost:3000

**Oczekiwany rezultat:**
- ✅ Widoczne cookies Supabase (np. `sb-...-auth-token`)
- ✅ Cookies mają flagę `HttpOnly` i `Secure` (w production)
- ✅ Po wylogowaniu cookies są usuwane

---

### Test 7: Konsola przeglądarki - brak błędów

**Kroki:**
1. Otwórz DevTools (F12) → zakładka Console
2. Wykonaj wszystkie powyższe testy

**Oczekiwany rezultat:**
- ✅ Brak błędów w konsoli (czerwone logi)
- ✅ Ewentualne warningi są spodziewane (np. DevTools extensions)

---

## 🐛 Troubleshooting

### Problem: "Zaloguj" i "Zarejestruj" nadal widoczne po zalogowaniu

**Diagnoza:**
```bash
# Sprawdź logi serwera (terminal z npm run dev)
# Sprawdź console.log w przeglądarce
```

**Możliwe przyczyny:**
1. Cookies nie są zapisywane - sprawdź czy nie masz zablokowanych cookies
2. Problem z middleware - sprawdź logi serwera
3. Problem z hydration - sprawdź `window.__INITIAL_USER__` w konsoli:
   ```javascript
   console.log(window.__INITIAL_USER__)
   ```

### Problem: Błąd TypeScript po zmianach

**Rozwiązanie:**
```bash
# Zrestartuj dev server
npm run dev
```

### Problem: Błąd 500 lub crash serwera

**Diagnoza:**
```bash
# Sprawdź logi terminala
# Sprawdź czy zmienne środowiskowe są ustawione
```

**Sprawdź .env:**
```
SUPABASE_URL=...
SUPABASE_KEY=...
PUBLIC_SUPABASE_URL=...
PUBLIC_SUPABASE_KEY=...
```

---

## 📊 Raport z testów

Po wykonaniu wszystkich testów, wypełnij:

- [ ] Test 1: Logowanie - ✅/❌
- [ ] Test 2: Odświeżenie strony - ✅/❌
- [ ] Test 3: Wylogowanie - ✅/❌
- [ ] Test 4: Rejestracja - ✅/❌
- [ ] Test 5: Nawigacja - ✅/❌
- [ ] Test 6: Cookies - ✅/❌
- [ ] Test 7: Brak błędów - ✅/❌

**Notatki:**
[Miejsce na dodatkowe uwagi]

---

## 🔄 Rollback (jeśli testy nie przechodzą)

Zobacz: `.ai/auth-fix-backup.md`
