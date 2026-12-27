# Carly — kontekst projektu i ustalenia zespołu

**Stan na 27 grudnia 2026 r.**

Dokument jest roboczym źródłem wspólnych ustaleń dla trzyosobowego zespołu Carly. Można go czytać samodzielnie, dołączyć jako plik do czata lub wkleić od początku do końca jako kontekst nowej rozmowy. Będziemy go uzupełniać po kolejnych decyzjach.

## 1. Instrukcja dla asystenta AI

Pomagasz członkowi zespołu realizującego studencki projekt Carly. Przeczytaj cały dokument przed rozpoczęciem zadania. Traktuj wymagania prowadzącego i potwierdzone ustalenia jako obowiązujące. Propozycje i pytania otwarte traktuj jako niezatwierdzone. Nie wymyślaj adresów ani kontraktów API innych grup, danych dostępowych, wymagań prowadzącego czy zawartości nieudostępnionego kodu. Jeżeli czegoś potrzebujesz, zapytaj użytkownika. Jeśli brakuje informacji z Flatly lub Parkly, wskaż dokładnie, o co trzeba zapytać daną grupę. Nie zmieniaj wspólnych kontraktów, struktury projektu ani pracy innych osób bez uzgodnienia z zespołem. Pomagaj budować działające funkcje, wyjaśniaj kod prostym językiem i uwzględniaj, że jest to projekt studencki. Rezerwacje mają działać w systemie projektowym na danych demonstracyjnych; nie rezerwujemy rzeczywistych pojazdów ani mieszkań i nie pobieramy płatności.

## 2. Cel i aktualny stan

Carly jest częścią ekosystemu czterech projektów usługowych dla cyfrowych nomadów: Carly (samochody), Flatly (mieszkania), Parkly (parkingi) i Officely (biura). Każdy zespół realizuje własny backend REST, aplikację mobilną dla klienta oraz webowy panel administratora.

- Zespół Carly liczy trzy osoby;
- Zakończyliśmy etap makiet UX w Figmie. Do tej pory nie rozpoczęliśmy implementacji. Utworzyliśmy [wspólne repozytorium GitHub](https://github.com/MaciejGit6/React).
- Mamy dostęp do Azure.
- Wysłaliśmy już wiadomości do grup Flatly z pytaniami o ich API. Oczekujemy na odpowiedzi.
- Prowadzący dopuszcza uproszczone uwierzytelnianie; nie ustaliliśmy jeszcze konkretnego mechanizmu.

### Materiały źródłowe

1. [`2026-Project-Brief.pdf`](2026-Project-Brief.pdf) — ogólne wymagania projektu.
2. [`backend-spec-2026.pdf`](backend-spec-2026.pdf) — wymagania techniczne backendu.
3. [Carly — Stage 1 w Figmie](https://www.figma.com/design/bGhq5ykJHP63tI7NfbqfbT/Carly-%E2%80%94-Stage-1) — istniejące makiety. Strona 03 to panel administratora; strona 04 to połączony prototyp Carly + Flatly. W razie potrzeby otwórz właściwy Flow 1.
4. [`Carly-Stage-1.pdf`](Carly-Stage-1.pdf) — eksport panelu administratora i połączonego prototypu mobilnego.

Jeżeli pracujesz w nowej rozmowie, poproś o oryginalne PDF-y, aktualne repozytorium i dostęp do Figmy, gdy potrzebujesz zweryfikować szczegóły. Ten dokument podsumowuje wymagania, ale nie zastępuje źródeł.

## 3. Wymagania prowadzącego

### Backend

- Java 25, Spring Boot i MySQL; backend oraz serwer MySQL muszą być hostowane w Azure.
- REST API obsługujące własne operacje i integrację partnerską; publicznie dostępna dokumentacja Swagger z sensownym opisem endpointów.
- Encje użytkowników i przedmiotów najmu z identyfikatorami generowanymi przez backend; nie przechowywać wszystkich danych w jednej tabeli.
- Użytkownik: co najmniej imię i nazwisko. Samochód: co najmniej nazwa, początek i koniec okresu dostępności (dokładność do sekund) oraz stan aktywności, zgodnie ze specyfikacją. Pozostałe dane i model rezerwacji są do zaprojektowania.
- Każda integracja ma mieć osobnego użytkownika w odpowiednim systemie. Można rozróżniać role.
- Dane wrażliwe, dane dostępowe i adresy integrowanych systemów muszą być przekazywane przez zmienne środowiskowe, a nie wpisane na stałe do kodu.
- Specyfikacja backendu zawiera `Security: NONE`, ale brief wymaga rozpoznawania użytkowników i widoczności własnych rezerwacji. Potwierdzono, że wystarczy uproszczone uwierzytelnianie; sposób realizacji jest jeszcze otwarty. Nie udostępniać danych innych klientów w zwykłym widoku użytkownika.

### Panel administratora (React + TypeScript)

- Logowanie administratora i ekran główny.
- Przeglądanie, dodawanie, edytowanie i usuwanie samochodów, ich zdjęć, lokalizacji i parametrów.
- Przeglądanie rezerwacji: okres, system źródłowy, dane użytkownika; administracyjne anulowanie jest wymogiem opcjonalnym w ogólnym briefie i trzeba ustalić jego zakres.
- Widoki z wieloma rekordami: wyszukiwanie, sortowanie i stronicowanie po stronie serwera (nie tylko filtrowanie pobranej listy w przeglądarce).
- Makiety zawierają także listy i szczegóły użytkowników oraz widok rezerwacji mieszkań wykonanych przez Carly. Zachować te przepływy w implementacji.

### Aplikacja mobilna klienta (React Native)

- Wyszukiwanie samochodów według nazwy/modelu, lokalizacji, odległości od określonej lokalizacji i parametrów biznesowych (np. marka, liczba miejsc).
- Wybór okresu najmu i wyświetlanie wyłącznie dostępnych pojazdów oraz ceny wyliczonej dla tego okresu.
- Szczegóły samochodu, podsumowanie, utworzenie rezerwacji i ekran potwierdzenia.
- Wyszukiwanie, szczegóły i rezerwacja mieszkań Flatly w aplikacji Carly. Dostępność i całkowita cena mieszkania muszą pochodzić z Flatly.
- Logowanie, konto użytkownika, przegląd własnych rezerwacji aut i mieszkań, możliwość anulowania każdej z nich z poziomu Carly.
- Czytelna obsługa braku wyników, ładowania, błędów oraz niedostępności produktu/usługi.
- UI powinien odpowiadać istniejącym makietom, ale korzystać z rzeczywistych danych i funkcji naszego backendu.

## 4. Proponowany zestaw technologii

Technologie wymagane przez prowadzącego: Java 25, Spring Boot, MySQL, React + TypeScript (web), React Native (mobile), REST API, Swagger oraz Azure dla backendu i bazy.

| Obszar | Propozycja robocza |
|---|---|
| Backend | Java 25 + Spring Boot, Spring Data JPA / Hibernate, Maven |
| Dokumentacja API | OpenAPI / Swagger (springdoc w wersji zgodnej ze Spring Boot) |
| Baza | MySQL lokalnie podczas pracy i MySQL na Azure po wdrożeniu |
| Web Admin | React + TypeScript + Vite, CSS |
| Mobile | React Native + TypeScript + Expo, Expo Router, StyleSheet |
| Komunikacja | HTTP REST, JSON |
| Hosting | Azure App Service dla backendu, Azure Database for MySQL dla bazy |
| Praca zespołowa | Git + GitHub, jedno repozytorium, trzy katalogi |
| Narzędzia | IntelliJ IDEA, VS Code, JDK 25, Node.js LTS, Git, Expo Go (Android), Swagger UI/Postman |

Dokładne wersje bibliotek i konfigurację przypniemy w repozytorium przy jego tworzeniu. Powyższe rozszerzenia technologii są propozycją, a nie dodatkowym wymaganiem prowadzącego.

## 5. Architektura i integracje — propozycja robocza

```text
Panel Admin (React) ──┐
                     ├── Carly REST API ── MySQL Carly
Mobile (React Native) ┘        │
                              ├── Flatly REST API (rezerwacje mieszkań)
                              └── API dla Parkly (rezerwacje samochodów)
```

Preferujemy komunikację backend–backend: mobile i panel łączą się z API Carly. Carly korzysta z Flatly i udostępnia własne operacje Parkly. Nie współdzielimy jednej bazy pomiędzy zespołami. To propozycja architektury; uzgodnienie szczegółów komunikacji partnerskiej jeszcze przed nami.

- Carly jest właścicielem swoich samochodów i rezerwacji samochodowych, także zamówionych z Parkly.
- Flatly jest właścicielem mieszkań oraz ich rezerwacji. Carly potrzebuje powiązania rezerwacji partnera z lokalnym użytkownikiem, aby móc ją wyświetlać i anulować.
- Parkly potrzebuje naszego API wyszukiwania samochodów, ceny, dostępności, rezerwowania i anulowania. Nie implementujemy samej aplikacji Parkly ani Officely.

### Flatly — brakuje danych i ustaleń

Czekamy na dokumentację Swagger / kontrakt API, format wyszukiwania (lokalizacja, odległość, daty), dane mieszkań i cenę całkowitą, tworzenie/odczyt/anulowanie rezerwacji, identyfikatory, sposób rozpoznania klienta i partnera Carly oraz adres backendu. Uzgodnić obsługę błędów i sposób aktualizowania statusu rezerwacji, gdy Flatly ją anuluje. Nie zgadujemy tych informacji.

### Parkly — brakuje uzgodnienia naszego interfejsu partnerskiego

Czekamy na oczekiwania dotyczące wyszukiwania aut, danych i cen, tworzenia/odczytu/anulowania rezerwacji, formatu identyfikatorów oraz przekazywania użytkownika i źródła rezerwacji. Potrzebny będzie też uzgodniony sposób informowania Parkly o anulowaniu przez Carly, jeśli ma to należeć do realizowanego zakresu.

Dopóki nie mamy uzgodnionych kontraktów partnerskich, możemy tworzyć lokalną logikę Carly i interfejsy zastępcze do pracy nad UI. Dane zastępcze muszą zostać zastąpione rzeczywistą integracją przed uznaniem projektu za ukończony.

## 6. Wstępny model bazy i reguły biznesowe — do zatwierdzenia

| Tabela / encja | Przeznaczenie |
|---|---|
| `users` | Klienci, administratorzy i konta integracyjne |
| `cars` | Dane samochodów: nazwa, marka, model, miejsca, cena, lokalizacja (w tym współrzędne), dostępność i aktywność |
| `car_images` | Zdjęcia samochodów |
| `car_bookings` | Rezerwacje samochodów, okres, cena, status, klient, system źródłowy |
| `partner_bookings` | Powiązanie lokalnego użytkownika z rezerwacją w Flatly |

To punkt wyjścia, a nie gotowy schemat SQL. Do ustalenia są m.in. dokładne pola i typy, relacje, identyfikatory zewnętrzne, waluta, sposób przechowywania zdjęć, strefy czasowe, reguła naliczania okresu/ceny, statusy oraz znaczenie `Active` w odniesieniu do dostępności w przyszłości.

Najważniejsze zachowanie systemu:

- Dostępność wynika z dat dostępności samochodu, jego statusu oraz nakładających się aktywnych rezerwacji (nie tylko z pola `Active`).
- Backend waliduje zakres dat, ponownie sprawdza dostępność w chwili rezerwacji i zapobiega podwójnej rezerwacji również w razie równoczesnych żądań.
- Cena własnego wynajmu jest liczona przez Carly; cena partnera pochodzi od Flatly. Uzgodnić zasady naliczania i zapis ceny z chwili rezerwacji.
- Użytkownik widzi tylko swoje rezerwacje. Administrator widzi dane zgodne z zakresem panelu, w tym źródło rezerwacji.
- Anulowanie zmienia status zapisanej rezerwacji i zwalnia termin zgodnie z regułami; rezerwacja partnera wymaga obsługi anulowania po jego stronie.
- Wszystkie samochody, konta i operacje demonstracyjne wykorzystują fikcyjne dane. Dane użytkownika wymagane do integracji powinny zostać uzgodnione; żadnych prawdziwych płatności i rezerwacji komercyjnych.

Nie tworzymy jeszcze docelowych endpointów ani schematu bazy na podstawie domysłów. Uzgodnimy je w kolejnym kroku i dopiszemy tutaj ich konkretne definicje.

## 7. Organizacja pracy i plan

Proponowana struktura wspólnego repozytorium:

```text
carly/
  backend/   # Java / Spring Boot
  admin/     # React / TypeScript
  mobile/    # React Native / Expo
  docs/      # kontrakt API, aktualne ustalenia, instrukcje i dokumentacja
  README.md  # uruchomienie systemu i konfiguracja
```

Po zatwierdzeniu modelu i kontraktu API możemy równolegle przydzielić trzy zakresy: backend, admin oraz mobile. Nie przydzieliliśmy jeszcze konkretnych osób. Każdy frontend może początkowo korzystać z danych demonstracyjnych zgodnych z uzgodnionymi typami API; wszystkie funkcje końcowo muszą działać z faktycznym backendem.

Proponowana kolejność:

1. Uzgodnić model danych, kontrakt API Carly i odpowiedzi partnerów, skonfigurować wspólne repozytorium i środowiska.
2. Równolegle budować backend, panel admina i mobile; zacząć od pełnego przepływu wyszukania auta, rezerwacji i widoczności rezerwacji w panelu.
3. Zintegrować Flatly i Parkly, połączyć wszystkie ekrany z backendem, sprawdzić scenariusze błędów i anulowania.
4. Wdrożyć backend i bazę na Azure, udostępnić Swagger, przygotować instrukcję uruchamiania i przetestować demo od początku do końca.
5. Zweryfikować kompletność względem obu specyfikacji i przygotować oddanie najpóźniej 25 stycznia 2027 r.

## 8. Pytania otwarte i następny krok

- [ ] Zaprojektować i zatwierdzić model bazy oraz reguły dat, ceny, aktywności i anulowania.
- [ ] Ustalić mechanizm uproszczonego uwierzytelniania, role i identyfikację użytkowników integracyjnych.
- [ ] Uzgodnić kontrakt REST API Carly, w tym typy, kody odpowiedzi, błędy oraz stronicowanie.
- [ ] Zebrać odpowiedzi Flatly i Parkly; zatwierdzić kontrakty partnerskie.
- [ ] Zdecydować o przechowywaniu zdjęć oraz potrzebnych danych demonstracyjnych.
- [ ] Potwierdzić zasoby Azure (subskrypcja, konfiguracja i odpowiedzialność); nie zakładać, że zostały już utworzone.
- [ ] Skonfigurować repozytorium, przypiąć wersje narzędzi i podzielić zadania pomiędzy konkretne osoby.
- [ ] Ustalić, czy wymagane są dodatkowe artefakty końcowe (np. instrukcja uruchomienia, plik instalacyjny mobile lub publiczny hosting web admin); dostępne specyfikacje nie podają szczegółowej formy końcowego oddania.

**Następny krok:** zaprojektować model bazy danych i logikę biznesową Carly. Równolegle czekamy na informacje z pozostałych grup.
