# Carly — kontekst projektu i ustalenia zespołu

**Stan na 30 grudnia 2026 r.**

Dokument jest źródłem zatwierdzonych wspólnych ustaleń dla zespołu Carly. Można go czytać samodzielnie, dołączyć jako plik do czata lub wkleić od początku do końca jako kontekst nowej rozmowy. Ustalenia wewnętrzne Carly są zatwierdzone. Zmiany wspólnych kontraktów aktualizujemy tutaj po uzgodnieniu z zespołem.

## 1. Instrukcja dla asystenta AI

Pomagasz członkowi zespołu realizującego studencki projekt Carly. Przeczytaj cały dokument przed rozpoczęciem zadania. Traktuj wymagania prowadzącego i potwierdzone ustalenia jako obowiązujące. Rozróżniaj zatwierdzone decyzje Carly od niepotwierdzonych szczegółów i zależności zewnętrznych opisanych w sekcjach 5 i 8. Nie wymyślaj adresów ani kontraktów API innych grup, danych dostępowych, wymagań prowadzącego czy zawartości nieudostępnionego kodu. Jeżeli czegoś potrzebujesz, zapytaj użytkownika. Jeśli brakuje informacji z Flatly lub Parkly, wskaż dokładnie, o co trzeba zapytać daną grupę. Nie zmieniaj wspólnych kontraktów, struktury projektu ani pracy innych osób bez uzgodnienia z zespołem. Pomagaj budować działające funkcje, wyjaśniaj kod prostym językiem i uwzględniaj, że jest to projekt studencki. Rezerwacje mają działać w systemie projektowym na danych demonstracyjnych; nie rezerwujemy rzeczywistych pojazdów ani mieszkań i nie pobieramy płatności.

## 2. Cel i aktualny stan

Carly jest częścią ekosystemu czterech projektów usługowych dla cyfrowych nomadów: Carly (samochody), Flatly (mieszkania), Parkly (parkingi) i Officely (biura). Każdy zespół realizuje własny backend REST, aplikację mobilną dla klienta oraz webowy panel administratora.

- Zakończyliśmy etap makiet UX w Figmie. Do tej pory nie rozpoczęliśmy implementacji. Utworzyliśmy [wspólne repozytorium GitHub](https://github.com/MaciejGit6/React).
- Mamy dostęp do Azure.
- Przyjęliśmy kontrakt API Flatly do implementacji (szczegóły w sekcji 5).
- Uproszczone uwierzytelnianie, technologie, model bazy, reguły biznesowe, wewnętrzny kontrakt API, dane demonstracyjne i podział pracy są zatwierdzone.
- Kontrakt dla Parkly jest zatwierdzony wewnętrznie przez Carly, ale nie został jeszcze przekazany Parkly ani zaakceptowany przez tę grupę.
- Możemy rozpocząć równoległą implementację wszystkich trzech części. Stan implementacji: do wykonania.

### Podział odpowiedzialności

| Osoba | Obszar | Katalog |
|---|---|---|
| Maciej | Backend i baza MySQL, API REST, integracje Flatly i Parkly | `backend/` |
| Piotr | Webowy panel administratora | `admin/` |
| Michał | Aplikacja mobilna klienta na Androida | `mobile/` |

Szczegółowe zadania i sposób współpracy opisano w sekcji 7.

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
- Użytkownik: co najmniej imię i nazwisko. Samochód: co najmniej nazwa, początek i koniec okresu dostępności (dokładność do sekund) oraz stan aktywności, zgodnie ze specyfikacją. Zatwierdzony model danych i rezerwacji opisano w sekcji 6.
- Każda integracja ma mieć osobnego użytkownika w odpowiednim systemie. Można rozróżniać role.
- Dane wrażliwe, dane dostępowe i adresy integrowanych systemów muszą być przekazywane przez zmienne środowiskowe, a nie wpisane na stałe do kodu.
- Specyfikacja backendu zawiera `Security: NONE`, ale brief wymaga rozpoznawania użytkowników i widoczności własnych rezerwacji. Potwierdzono, że wystarczy uproszczone uwierzytelnianie; realizujemy logowanie e-mailem i hasłem oraz sesje Bearer opisane w sekcji 6. Nie udostępniać danych innych klientów w zwykłym widoku użytkownika.

### Panel administratora (React + TypeScript)

- Logowanie administratora i ekran główny.
- Przeglądanie, dodawanie, edytowanie i usuwanie samochodów, ich zdjęć, lokalizacji i parametrów.
- Przeglądanie rezerwacji: okres, system źródłowy, dane użytkownika; administracyjne anulowanie jest opcjonalne w ogólnym briefie, ale Carly je implementuje dla rezerwacji aut według reguł z sekcji 6.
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

## 4. Zatwierdzony zestaw technologii

Technologie wymagane przez prowadzącego: Java 25, Spring Boot, MySQL, React + TypeScript (web), React Native (mobile), REST API, Swagger oraz Azure dla backendu i bazy.

| Obszar | Ustalenie |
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

Dokładne wersje bibliotek i konfigurację przypniemy w repozytorium podczas inicjalizacji poszczególnych części. Powyższe rozszerzenia technologii są decyzją zespołu, a nie dodatkowymi wymaganiami prowadzącego. Interfejs panelu i aplikacji mobilnej oraz komunikaty dla użytkowników będą po angielsku. Aplikację mobilną przygotowujemy i testujemy na Androidzie.

## 5. Zatwierdzona architektura i integracje

```text
Panel Admin (React) ──┐
                     ├── Carly REST API ── MySQL Carly
Mobile (React Native) ┘        │
                              ├── Flatly REST API (rezerwacje mieszkań)
                              └── API dla Parkly (rezerwacje samochodów)
```

Stosujemy komunikację backend–backend: mobile i panel łączą się z API Carly. Carly korzysta z Flatly i udostępnia własne operacje Parkly. Nie współdzielimy jednej bazy pomiędzy zespołami. Pozostałe zależności partnerskie opisano poniżej.

- Carly jest właścicielem swoich samochodów i rezerwacji samochodowych, także zamówionych z Parkly.
- Flatly jest właścicielem mieszkań oraz ich rezerwacji. Carly potrzebuje powiązania rezerwacji partnera z lokalnym użytkownikiem, aby móc ją wyświetlać i anulować.
- Parkly potrzebuje naszego API wyszukiwania samochodów, ceny, dostępności, rezerwowania i anulowania. Nie implementujemy samej aplikacji Parkly ani Officely.

### Flatly — kontrakt API przyjęty do implementacji (30 grudnia 2026)

Flatly potwierdziło poniższy kontrakt. Komunikacja odbywa się między backendami, przez HTTPS i nagłówek `X-API-Key`. URL backendu i klucz otrzymamy od Flatly po wdrożeniu; konfigurujemy je przez zmienne środowiskowe, nigdy w aplikacji mobilnej ani repozytorium.

#### Endpointy Flatly (zewnętrzne API)

| Metoda | Endpoint | Parametry / działanie |
|---|---|---|
| GET | `/api/partner/flats/search` | `city`, `lat`, `lng`, `radiusKm`, `startDate`, `endDate`, opcjonalne `rooms`, `guests`, `page`, `size`, `sort` |
| GET | `/api/partner/flats/{id}` | `startDate`, `endDate` |
| POST | `/api/partner/bookings` | Utworzenie rezerwacji (201; 409 gdy brak dostępności) |
| GET | `/api/partner/bookings/{id}` | Aktualne szczegóły i status |
| POST | `/api/partner/bookings/{id}/cancel` | Opcjonalne ciało `{ "reason": "..." }`; 200 z aktualną rezerwacją |

Daty pobytu: `YYYY-MM-DD` (check-in / check-out); Flatly rozlicza noclegi i oblicza ostateczną cenę. Waluta EUR, odległość w km. Strony od 0, sortowanie `field,direction` (np. `pricePerNight,asc`), przy równych wartościach Flatly sortuje dodatkowo po ID.

#### Typy danych (zapis strukturalny TypeScript dla czytelności; komunikacja JSON)

```ts
type Flat = {
  id: string;
  name: string;
  description: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm?: number;
  images: string[];
  rooms: number;
  bathrooms: number;
  floor: number;
  maxGuests: number;
  pricePerNight: number;
  totalNights: number;
  totalPrice: number;
  currency: "EUR";
};

type FlatSearchResponse = {
  content: Flat[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

type FlatBookingRequest = {
  flatId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  guestsCount: number;
  partnerSystem: "CARLY";
  externalBookingRef: string;
  externalCustomerId: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
};

type FlatBookingResponse = {
  id: string;
  flatId: string;
  externalBookingRef: string;
  partnerSystem: "CARLY";
  startDate: string;
  endDate: string;
  totalNights: number;
  totalPrice: number;
  currency: "EUR";
  status: "CONFIRMED" | "CANCELLED";
  customer?: object;
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
};

type FlatlyError = {
  code: string;
  message: string;
  timestamp: string;
};
```

Przykład błędu: `{"code":"BOOKING_CONFLICT","message":"Apartment is not available for the selected dates","timestamp":"2026-12-30T16:00:00Z"}`.

`externalBookingRef` musi być unikalny w obrębie systemu partnerskiego. Carly generuje i zachowuje go przed wywołaniem Flatly; w razie ponowienia używa tej samej wartości. Po anulowaniu Flatly zwraca status `CANCELLED` oraz `cancelledAt` i `cancelledBy`. Carly przechowuje identyfikator Flatly, związek z lokalnym klientem, referencję, dane wyświetlane w aplikacji oraz aktualny status.

**Założenia robocze Carly, przyjęte do rozpoczęcia prac:** wyszukiwanie na podstawie samego miasta bez współrzędnych oraz zwrócenie istniejącej rezerwacji przy identycznym ponowieniu żądania z tym samym `externalBookingRef`. Flatly potwierdziło unikalność referencji, ale nie potwierdziło wprost tych dwóch zachowań. Sprawdzimy je podczas integracji; w razie niezgodności uzgodnimy rozwiązanie. Nie należy ponawiać rezerwacji z nową referencją po niejednoznacznym wyniku.

Do uzyskania po wdrożeniu: rzeczywisty URL, klucz API konta integracyjnego Carly i dostęp do Swaggera.

### Parkly — kontrakt zatwierdzony przez Carly, do uzgodnienia z Parkly

Carly projektuje i udostępnia własne API dla Parkly. Nie wysłano jeszcze propozycji do Parkly; poniższy kontrakt jest zatwierdzony wewnętrznie przez Carly jako podstawa implementacji i do przedstawienia Parkly. Nie oznacza to akceptacji przez Parkly. Wszystkie endpointy partnerskie wymagają HTTPS i `X-API-Key`, przypisanego do oddzielnego konta integracyjnego. Klucz konfigurowany jest na backendzie przez zmienne środowiskowe, a nie w kodzie czy aplikacji klienckiej. Tożsamość partnera wynika z klucza; `partnerSystem` w żądaniu musi być z nią zgodne.

| Metoda | Endpoint | Działanie |
|---|---|---|
| GET | `/api/partner/cars/search` | Dostępne samochody na wybrany okres, filtrowanie i stronicowanie |
| GET | `/api/partner/cars/{id}` | Szczegóły samochodu i cena za okres; 409 gdy termin niedostępny |
| POST | `/api/partner/bookings` | Utworzenie rezerwacji samochodu |
| GET | `/api/partner/bookings/{id}` | Szczegóły i aktualny status własnej rezerwacji partnera |
| POST | `/api/partner/bookings/{id}/cancel` | Anulowanie własnej rezerwacji; 200 z aktualnym obiektem |

Parametry wyszukiwania: obowiązkowe `startDateTime`, `endDateTime` w ISO 8601 UTC (np. `2027-01-12T10:00:00Z`, dokładność do sekund); opcjonalne `city`, `lat`, `lng`, `radiusKm`, `q` (nazwa/marka/model), `brand`, `seats` (minimum miejsc), `transmission`, `fuelType`, `page`, `size`, `sort`. Można wyszukiwać po samym mieście; filtr odległości wymaga podania wszystkich trzech parametrów `lat`, `lng`, `radiusKm`. Szczegóły przyjmują wymagane daty. Strony od 0, domyślnie 20 wyników, maksymalnie 100, sortowanie `field,direction` z dodatkowym sortowaniem po ID. Domyślnie `name,asc`. Dopuszczalne pola sortowania: `name`, `dailyPrice`, `totalPrice`, `distanceKm` (tylko wyszukiwanie z koordynatami). Odpowiedź wyszukiwania: `Page<CarOffer>` z sekcji 6. Cena w EUR, odległość w km; obrazy jako adresy URL. Szczegóły i wyszukiwanie zwracają `CarOffer`. Kwotę wylicza Carly, a nie Parkly.

```ts
type ParklyBookingRequest = {
  carId: string;
  startDateTime: string;
  endDateTime: string;
  partnerSystem: "PARKLY";
  externalBookingRef: string;
  externalCustomerId: string;
  customer: { firstName: string; lastName: string; email: string; phone?: string };
};
type ParklyBookingResponse = {
  id: string;
  carId: string;
  externalBookingRef: string;
  partnerSystem: "PARKLY";
  startDateTime: string;
  endDateTime: string;
  totalDays: number;
  totalPrice: number;
  currency: "EUR";
  status: "CONFIRMED" | "CANCELLED";
  customer: { firstName: string; lastName: string; email: string; phone?: string };
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
};
```

201 przy nowej rezerwacji, 200 z istniejącą rezerwacją przy ponowieniu identycznego żądania z tym samym `externalBookingRef`, 409 gdy ten sam identyfikator użyto z innymi danymi lub pojazd jest niedostępny. Referencja unikalna w obrębie konta partnera. GET i cancel są ograniczone do rezerwacji tego partnera (404 dla cudzej). Anulowanie przyjmuje opcjonalne `{ "reason": "..." }`, zwraca 200; ponowienie anulowania jest bezpieczne. Partner może anulować przed rozpoczęciem wynajmu. Parkly odczytuje aktualny status przez GET, także po anulowaniu przez administratora Carly. Nie zakładamy obowiązkowego webhooka bez uzgodnienia z Parkly. Wspólny format błędów opisano niżej.

Po zaakceptowaniu propozycji trzeba przekazać Parkly URL i odrębny klucz API poza repozytorium i uzgodnić ewentualne zmiany w kontrakcie.

## 6. Zatwierdzony model bazy danych i kontrakt wewnętrzny Carly

W tej sekcji zapisano zatwierdzone reguły biznesowe, szczegółowy model danych oraz wspólny kontrakt implementacyjny backendu, panelu i mobile. Ewentualne zmiany kontraktu uzgadniamy między odpowiedzialnymi osobami i dokumentujemy przed wdrożeniem. Nazwy tabel i kolumn: `snake_case`; nazwy JSON: `camelCase`. Identyfikatory lokalnych encji generuje backend (BIGINT auto-increment w MySQL, ciąg znaków w JSON, aby nie tracić precyzji i ujednolicić kontrakt z Flatly). Identyfikatory zewnętrzne przechowujemy jako tekst. MySQL 8.x, InnoDB, kodowanie utf8mb4; migracje schematu np. Flyway. Kwoty: DECIMAL(12,2) i BigDecimal w Javie, w JSON liczby z maksymalnie 2 miejscami po przecinku. Czas: DATETIME(0) w UTC, API ISO 8601 UTC z `Z`; dni pobytu Flatly: DATE. Wszystkie pola są obowiązkowe, chyba że opisano je jako opcjonalne.

### 6.1 Tabele

**`users`** — `id` BIGINT PK, `first_name` i `last_name` VARCHAR(100), `email` VARCHAR(254) UNIQUE (normalizacja do małych liter), `password_hash` VARCHAR(255) opcjonalne wyłącznie dla kont integracyjnych, `phone` VARCHAR(30) opcjonalne, `role` VARCHAR(20) (`CUSTOMER`, `ADMIN`, `PARTNER`), `active` BOOLEAN, `partner_system` VARCHAR(30) opcjonalne UNIQUE (np. PARKLY; tylko rola PARTNER), `created_at` DATETIME(0). Konto partnera jest oddzielne od klienta; zewnętrznych klientów Parkly nie dodajemy jako lokalnych użytkowników. Własne konta demonstracyjne tworzymy przez seed danych. Hasła i klucze integracyjne przekazujemy przez zmienne środowiskowe, a przykładowe pliki konfiguracyjne zawierają wyłącznie nazwy zmiennych i wartości zastępcze. Nie zakładamy rejestracji, resetowania hasła ani zarządzania kontami przez administratora — lista i szczegóły użytkowników wystarczą według makiet.

**`auth_sessions`** — `id` BIGINT PK, `user_id` FK do `users`, `token_hash` CHAR(64) UNIQUE, `created_at`, `expires_at` DATETIME(0), `revoked_at` DATETIME(0) opcjonalne. Losowy token Bearer, przechowujemy tylko jego skrót; wygasa po 24 h. Wylogowanie unieważnia sesję. Hasła klientów/administratora haszowane BCrypt, nie zapisujemy haseł jawnie. Konta partnerskie nie korzystają z sesji klienckiej.

**`cars`** — `id` BIGINT PK, `name` VARCHAR(150), `brand` i `model` VARCHAR(80), `seats` INT dodatni, `transmission` VARCHAR(20) (`MANUAL`, `AUTOMATIC`), `fuel_type` VARCHAR(20) (`PETROL`, `DIESEL`, `HYBRID`, `ELECTRIC`), `description` TEXT, `daily_price` DECIMAL(12,2) dodatnia, `city` VARCHAR(100), `address` VARCHAR(200), `latitude` DECIMAL(9,6), `longitude` DECIMAL(9,6), `available_from`, `available_to` DATETIME(0), `enabled` BOOLEAN (administracyjne włączenie oferty), `deleted_at` DATETIME(0) opcjonalne. Zgodnie z wymaganiem `Active`, stan `active` zwracany przez API jest wyliczany dla bieżącego momentu: oferta włączona, nieusunięta, w swoim przedziale dostępności i nienajęta w tej chwili. Wyszukiwanie przyszłych terminów uwzględnia `enabled`, daty i konflikty, a nie sam bieżący stan `active`. Data końcowa musi być po początkowej, koordynaty w dopuszczalnych zakresach.

**`car_images`** — `id` BIGINT PK, `car_id` FK do `cars`, `data` MEDIUMBLOB, `content_type` VARCHAR(50), `sort_order` INT. JPEG/PNG/WebP, maks. 2 MB na zdjęcie, 5 zdjęć na auto (zatwierdzone limity). Backend zwraca URL `/api/images/{id}`, a nie zakodowany obraz w JSON. Dodawanie/usuwanie i zmiana kolejności przez admina. Dane ofert mogą zawierać zdjęcia demonstracyjne; nie pobieramy zdjęć z płatnych serwisów bez uprawnień.

**`car_bookings`** — `id` BIGINT PK, `car_id` FK do `cars`, `user_id` FK do `users` (klient Carly albo konto integracyjne Parkly), `start_datetime`, `end_datetime` DATETIME(0), `total_days` INT, `daily_price_snapshot`, `total_price` DECIMAL(12,2), `currency` CHAR(3) = EUR, `status` VARCHAR(20) (`CONFIRMED`, `CANCELLED`), `source_system` VARCHAR(30) (`CARLY`, `PARKLY`), `request_ref` VARCHAR(100) (referencja powtórzeń klienta lub partnera), `external_customer_id` VARCHAR(100) opcjonalne tylko dla Parkly, `customer_first_name`, `customer_last_name`, `customer_email`, `customer_phone` (telefon opcjonalny; snapshot klienta Carly lub Parkly), `car_name_snapshot` VARCHAR(150), `pickup_city_snapshot` VARCHAR(100), `pickup_address_snapshot` VARCHAR(200), `created_at`, `cancelled_at` (opcjonalne), `cancelled_by_user_id` (opcjonalne FK do users), `cancel_reason` VARCHAR(500) opcjonalne. UNIQUE(`user_id`, `request_ref`); indeks dla sprawdzania konfliktów (`car_id`, `status`, `start_datetime`, `end_datetime`). Rezerwacje historyczne zachowujemy po usunięciu auta lub zmianie jego ceny.

**`partner_bookings`** — `id` BIGINT PK, `user_id` FK do `users`, `partner_system` VARCHAR(30) = FLATLY, `external_booking_ref` VARCHAR(100) UNIQUE (lokalna, stabilna referencja wygenerowana przed wywołaniem Flatly), `request_ref` VARCHAR(100) (referencja klienta; UNIQUE(user_id, request_ref)), `external_booking_id` VARCHAR(100) opcjonalny do czasu potwierdzenia Flatly, `external_flat_id` VARCHAR(100), `flat_name` VARCHAR(150), `city` VARCHAR(100), `address` VARCHAR(200), `image_url` VARCHAR(2048) opcjonalne (snapshot danych potrzebnych do widoku), `customer_first_name`, `customer_last_name`, `customer_email`, `customer_phone` (telefon opcjonalny; snapshot danych klienta), `start_date`, `end_date` DATE, `guests_count` INT, `total_nights` INT, `total_price` DECIMAL(12,2) opcjonalne do potwierdzenia, `currency` CHAR(3) = EUR, `status` VARCHAR(20) (`PENDING`, `CONFIRMED`, `CANCELLED`, `FAILED`), `created_at`, `updated_at`, `cancelled_at` (opcjonalne), `cancelled_by` VARCHAR(100) opcjonalne. UNIQUE(`partner_system`, `external_booking_id`). Flatly jest źródłem prawdy o cenie i statusie potwierdzonej rezerwacji. `PENDING` obejmuje także niejednoznaczny wynik po awarii sieci. Nie pokazujemy klientowi potwierdzenia, dopóki Flatly go nie zwróci.

### 6.2 Reguły biznesowe

- Zatwierdzone: EUR, stawka samochodu × liczba rozpoczętych 24-godzinnych dób; minimalnie 1 doba. `totalDays = ceil((endDateTime - startDateTime) w sekundach / 86400)`. Cena utrwalana przy tworzeniu rezerwacji. Przykład: 1 doba + 1 godzina, 45 EUR/dobę = 90 EUR.
- Okres wynajmu jest półotwarty: `[start, end)`. Termin jest wolny, jeśli `start >= availableFrom`, `end <= availableTo`, `start < end`, oferta włączona/nieusunięta i brak potwierdzonej rezerwacji spełniającej `existing.start < end AND existing.end > start`. Daty w przeszłości niedozwolone dla nowych rezerwacji (czas sprawdzenia po stronie backendu); koniec poprzedniego wynajmu może być początkiem następnego.
- Tworzenie rezerwacji w transakcji: zablokować rekord samochodu (`SELECT ... FOR UPDATE` lub odpowiednik JPA), ponownie sprawdzić dostępność, wyliczyć cenę z bazy i zapisać. Wszelkie zmiany oferty/rezerwacji wpływające na dostępność (w tym anulowanie) stosują spójny mechanizm blokady. Nie opierać się jedynie na wcześniejszym wyszukiwaniu w UI.
- Zatwierdzone: klient anuluje własną rezerwację przed rozpoczęciem wynajmu. Administrator może anulować rezerwacje aut. Administrator może anulować przed zakończeniem wynajmu, w tym w jego trakcie; nie anuluje zakończonych rezerwacji. Partner może anulować swoje rezerwacje przed rozpoczęciem. Powtórne anulowanie zwraca już anulowaną rezerwację.
- `CONFIRMED` zostaje statusem także po zakończeniu terminu; UI może wyświetlić `Completed` na podstawie daty końcowej. Nie usuwamy historii i nie wprowadzamy osobnego procesu zwrotów ani płatności.
- Usuwanie auta oznacza wycofanie oferty (soft delete). Odrzucamy usunięcie lub zmianę dat dostępności, która unieważni nadchodzącą/trwającą rezerwację; administrator najpierw musi ją anulować. Zmiana ceny dotyczy nowych rezerwacji, nie istniejących.
- Wyszukiwanie po mieście i nazwie bez rozróżniania wielkości liter, filtry marki/paliwa/skrzyni/miejsc; odległość po współrzędnych (Haversine). Do demo wybór miasta/lokalizacji z przygotowanej listy współrzędnych; bez zewnętrznego geocodera i bez GPS jako wymogu. Miasto może działać bez promienia. Odległość zwracamy tylko przy wyszukiwaniu z koordynatami.
- Logowanie uproszczone: `/api/auth/login` z emailem i hasłem; token Bearer do API Carly. `ADMIN` ma panel admina, `CUSTOMER` własne rezerwacje; `PARTNER` tylko zakres partnerski. Zgodnie z makietami wyszukiwanie ofert jest możliwe przed zalogowaniem; rezerwowanie, konto i wszystkie dane osobowe wymagają logowania. Publiczna dokumentacja Swagger nie oznacza publicznego dostępu do danych.
- Flatly: najpierw zarejestrować lokalną próbę (PENDING) z trwałą referencją, następnie wywołać API Flatly bez trzymania transakcji bazodanowej podczas połączenia sieciowego. W przypadku 201 (lub odpowiedzi z istniejącą, zgodną rezerwacją przy ponowieniu) zapisać odpowiedź i odpowiedni status; 409 brak dostępności → FAILED (z wyjątkiem niejednoznacznego konfliktu referencji). Timeout/awaria → zachować PENDING, ponowić identyczne żądanie z tym samym externalBookingRef, zweryfikować wynik podczas integracji. Nie tworzyć kolejnej referencji przy powtórce. Anulowanie i odczyt aktualnego statusu przekazywać do Flatly; nie potwierdzać anulowania lokalnie przed potwierdzeniem partnera. Przy niedostępności partnera poinformować użytkownika, że status nie został zweryfikowany. Data anulowania pobytu: decyzja Flatly; Carly respektuje jego reguły i nie oblicza ceny noclegów samodzielnie.

### 6.3 Zatwierdzony wewnętrzny kontrakt REST

Bazowy adres `/api`, JSON, HTTPS po wdrożeniu. Obiekty błędów: `{ "code": "BOOKING_CONFLICT", "message": "Car is not available for the selected dates", "timestamp": "2027-01-02T10:00:00Z" }` (400 walidacja parametrów, 401 brak/nieważne uwierzytelnienie, 403 niewłaściwa rola, 404 nieznany lub cudzy zasób, 409 konflikt rezerwacji/referencji lub niedozwolona zmiana, 502 nieprawidłowa odpowiedź partnera, 503 niedostępność partnera). 200 odczyt/aktualizacja/anulowanie, 201 utworzenie, 204 usunięcie/wylogowanie. Ponowienie identycznego utworzenia z tą samą referencją: 200 istniejący obiekt; przy PENDING zwrócić aktualny stan, a po niejednoznacznym błędzie zachować referencję. Dla każdej listy admina parametry `q`, `page=0`, `size=20` (max 100), `sort=field,direction`, dodatkowe filtry opisane niżej. Wszystkie listy stronicowane po stronie backendu i stabilnie sortowane po ID na końcu. Zapytania sortujące tylko po jawnie dozwolonych polach tej listy, domyślnie `id,asc`.

#### Logowanie i konto

| Metoda | Endpoint | Dane i dostęp |
|---|---|---|
| POST | `/api/auth/login` | `{email,password}` → `{token,expiresAt,user:UserSummary}` |
| POST | `/api/auth/logout` | Bearer, unieważnia sesję, 204 |
| GET | `/api/me` | Bearer → `UserSummary` |

`UserSummary = {id:string, firstName:string, lastName:string, email:string, phone?:string, role:"CUSTOMER"|"ADMIN"|"PARTNER", active:boolean}`. Nie zwracamy skrótów haseł, tokenów innych sesji ani kluczy integracyjnych. Mobile i web używają tego samego mechanizmu; token klienta nie może dostać się do endpointów admina.

#### Mobile — samochody i rezerwacje

| Metoda | Endpoint | Dane i dostęp |
|---|---|---|
| GET | `/api/cars/search` | Parametry jak wyszukiwanie partnera, odczyt publiczny → `Page<CarOffer>` |
| GET | `/api/cars/{id}` | Publiczny odczyt, wymagane `startDateTime,endDateTime` → `CarOffer`; 409 jeśli termin niedostępny |
| POST | `/api/bookings/cars` | CUSTOMER: `{carId,startDateTime,endDateTime,requestRef}` → `CarBooking`; `requestRef` generowany w mobile raz na próbę (UUID) |
| GET | `/api/me/bookings` | CUSTOMER, `type=CAR\|FLAT` opcjonalne, `status` opcjonalny, `page,size` → `Page<MyBooking>` |
| GET | `/api/me/bookings/{type}/{id}` | CUSTOMER, `type=car\|flat`, → `MyBooking` |
| POST | `/api/me/bookings/{type}/{id}/cancel` | CUSTOMER, opcjonalne `{reason}` → `MyBooking` |
| GET | `/api/images/{id}` | Publiczny obraz oferty, prawidłowy Content-Type |

#### Mobile — mieszkania Flatly (przez backend Carly)

| Metoda | Endpoint | Dane i dostęp |
|---|---|---|
| GET | `/api/flats/search` | Publiczny odczyt, parametry i odpowiedź zgodne z odbieranym kontraktem Flatly (`Flat`, `FlatSearchResponse`) |
| GET | `/api/flats/{id}` | Publiczny odczyt, `startDate,endDate` → `Flat` |
| POST | `/api/bookings/flats` | CUSTOMER: `{flatId,startDate,endDate,guestsCount,requestRef}` → `FlatBookingLocal` |

Carly dodaje `externalCustomerId`, `externalBookingRef`, `partnerSystem` oraz dane klienta z sesji i bazy. Mobile nie przesyła klucza API Flatly, własnego źródła systemu ani ceny jako wiążącej wartości. Odczyt i anulowanie mieszkań przez wspólne `/api/me/bookings/flat/{id}`. W przypadku przejścia po rezerwacji auta aplikacja może podpowiedzieć miasto, współrzędne i daty pobytu (w lokalnej strefie Europe/Warsaw dla miast demonstracyjnych w Polsce), pozwalając zmienić je przed wyszukaniem. Flatly używa dat kalendarzowych niezależnych od godzin samochodu.

#### Web Admin — wszystko wymaga roli ADMIN

| Metoda | Endpoint | Dane |
|---|---|---|
| GET | `/api/admin/cars` | `q,page,size,sort,enabled?` → `Page<CarAdmin>`; q: marka, model, nazwa, miasto |
| GET | `/api/admin/cars/{id}` | Szczegóły → `CarAdmin` |
| POST | `/api/admin/cars` | `CarWrite` → `CarAdmin`, 201 |
| PUT | `/api/admin/cars/{id}` | `CarWrite` → `CarAdmin` |
| DELETE | `/api/admin/cars/{id}` | Wycofanie oferty, 204 |
| POST | `/api/admin/cars/{id}/images` | multipart/form-data, pole `file`, opcjonalne `sortOrder` → `CarImage`, 201 |
| DELETE | `/api/admin/cars/{carId}/images/{imageId}` | Usunięcie zdjęcia, 204 |
| PUT | `/api/admin/cars/{id}/images/order` | `{imageIds:string[]}` w docelowej kolejności → `CarImage[]` |
| GET | `/api/admin/bookings/cars` | `q,page,size,sort,sourceSystem?,status?,startDateTime?,endDateTime?` → `Page<CarBooking>` |
| GET | `/api/admin/bookings/cars/{id}` | `CarBooking` |
| POST | `/api/admin/bookings/cars/{id}/cancel` | Opcjonalne `{reason}` → `CarBooking` |
| GET | `/api/admin/bookings/flats` | `q,page,size,sort,status?,startDate?,endDate?` → `Page<FlatBookingLocal>` |
| GET | `/api/admin/bookings/flats/{id}` | `FlatBookingLocal` |
| GET | `/api/admin/users` | `q,page,size,sort,role?` → `Page<UserSummary>` |
| GET | `/api/admin/users/{id}` | `UserSummary` |

Listy admina realizują serwerowe wyszukiwanie, sortowanie i stronicowanie. Wyszukiwanie rezerwacji obejmuje identyfikator, nazwę auta/mieszkania, dane klienta; użytkowników — imię, nazwisko, email. Sortowanie samochodów: `id,name,brand,model,city,dailyPrice,availableFrom,availableTo,enabled`; rezerwacji samochodów: `id,startDateTime,endDateTime,totalPrice,status,sourceSystem,createdAt`; mieszkań: `id,startDate,endDate,totalPrice,status,createdAt`; użytkowników: `id,firstName,lastName,email,role,active`. Sortowanie i filtrowanie wykorzystują repozytoria JPA, bez pobierania całej listy przez web. Admin Carly nie zarządza mieszkaniami Flatly, tylko wyświetla rezerwacje dokonane przez Carly. Jeśli dashboard potrzebuje liczników, może pobierać `totalElements` z list z małym rozmiarem strony; osobny endpoint statystyk nie jest wymagany.

#### Typy wspólne API Carly

```ts
type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};
type CarBase = {
  id: string;
  name: string;
  brand: string;
  model: string;
  seats: number;
  transmission: "MANUAL" | "AUTOMATIC";
  fuelType: "PETROL" | "DIESEL" | "HYBRID" | "ELECTRIC";
  description: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  dailyPrice: number;
  currency: "EUR";
  images: string[]; // dostępne URL obrazów
};
type CarOffer = CarBase & {
  totalDays: number;
  totalPrice: number;
  distanceKm?: number;
};
type CarImage = { id: string; url: string; sortOrder: number };
type CarAdmin = CarBase & {
  availableFrom: string;
  availableTo: string;
  enabled: boolean;
  active: boolean;
  imageDetails: CarImage[];
};
type CarWrite = Omit<CarBase, "id" | "currency" | "images"> & {
  availableFrom: string;
  availableTo: string;
  enabled: boolean;
};
type Customer = { firstName: string; lastName: string; email: string; phone?: string };
type CarBooking = {
  id: string;
  type: "CAR";
  carId: string;
  itemName: string;
  city: string;
  address: string;
  startDateTime: string;
  endDateTime: string;
  totalDays: number;
  dailyPrice: number;
  totalPrice: number;
  currency: "EUR";
  status: "CONFIRMED" | "CANCELLED";
  sourceSystem: "CARLY" | "PARKLY";
  customer: Customer;
  userId: string;
  externalCustomerId?: string;
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
};
type FlatBookingLocal = {
  id: string;
  type: "FLAT";
  flatId: string;
  externalBookingId?: string;
  itemName: string;
  city: string;
  address: string;
  startDate: string;
  endDate: string;
  guestsCount: number;
  totalNights: number;
  totalPrice?: number;
  currency: "EUR";
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "FAILED";
  statusVerified: boolean; // czy aktualny status potwierdzono w Flatly podczas odczytu
  sourceSystem: "CARLY";
  provider: "FLATLY";
  userId: string;
  customer: Customer;
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
};
type MyBooking = CarBooking | FlatBookingLocal;
```

`GET /api/me/bookings` zwraca wspólną listę chronologiczną ze stabilnym sortowaniem `createdAt,desc`, następnie typ i ID, stronicowanie obejmuje oba typy łącznie. Status rezerwacji Flatly odświeżamy przy odczycie szczegółów i listy rezerwacji partnera (gdy ma identyfikator, z ograniczoną liczbą zapytań odpowiadającą stronie wyników); w przypadku błędu nie zmieniamy zapisanego statusu, zwracamy `statusVerified: false`, a UI informuje o braku aktualizacji. `PENDING` nie może być wyświetlane jako potwierdzone. Dokładne zachowanie Flatly przy ponowieniach wymaga sprawdzenia w integracji; Carly nigdy nie potwierdza rezerwacji bez potwierdzenia po stronie Flatly. W adminie rezerwacje Parkly pokazują snapshot danych użytkownika z Parkly, nie dane konta integracyjnego jako dane klienta.

### 6.4 Kryteria działającego demo

- Administrator dodaje samochód, zdjęcia, edytuje cenę i lokalizację; dane są trwałe po odświeżeniu i widoczne na mobile.
- Klient wyszukuje według miasta, terminu, nazwy, miejsc i odległości; widzi cenę całego terminu i tylko dostępne auta. Niepoprawne daty i brak wyników są obsłużone.
- Rezerwacja własna trafia do bazy i panelu administratora; równoległa druga rezerwacja na ten sam termin jest odrzucona. Inny klient nie może zobaczyć cudzej rezerwacji. Anulowanie zwalnia termin.
- Carly rezerwuje mieszkanie przez Flatly i pokazuje jego cenę/status; anulowanie w Carly zmienia rezerwację w Flatly. Anulowanie przez Flatly jest widoczne po ponownym pobraniu statusu.
- Parkly rezerwuje samochód przez partnerskie endpointy, widoczny w Carly Admin jako PARKLY; Parkly może anulować i pobrać nowy status. Próba z cudzą referencją lub niewłaściwym kluczem nie udostępnia danych.
- Wszystkie listy admina mają działające wyszukiwanie, sortowanie i stronicowanie backendowe. Swagger i backend dostępne na Azure, baza MySQL także w Azure. Mobile działa na Androidzie, panel w przeglądarce; dokumentacja uruchomienia opisuje konfigurację bez sekretów.

## 7. Organizacja pracy i plan

Ustalona struktura wspólnego repozytorium:

```text
carly/
  backend/   # Java / Spring Boot
  admin/     # React / TypeScript
  mobile/    # React Native / Expo
  docs/      # kontrakt API, aktualne ustalenia, instrukcje i dokumentacja
  README.md  # uruchomienie systemu i konfiguracja
```

### 7.1 Maciej — backend i baza MySQL

- Inicjalizacja projektu Java 25 / Spring Boot / Maven w `backend/`, konfiguracja połączenia z MySQL i migracji bazy.
- Implementacja modelu danych, relacji, walidacji, danych demonstracyjnych (samochody, zdjęcia, lokalizacje i konta) oraz logowania i ról.
- Implementacja API dla aplikacji mobilnej i panelu administratora zgodnie z sekcją 6: wyszukiwanie, dostępność, ceny, tworzenie i anulowanie rezerwacji, obsługa samochodów, zdjęć, użytkowników i list.
- Zapobieganie podwójnym rezerwacjom, kontrola dostępu do danych i spójna obsługa błędów.
- Implementacja klienta API Flatly oraz partnerskiego API Carly dla Parkly zgodnie z sekcją 5; koordynacja techniczna kontraktu i danych dostępowych z innymi grupami.
- Swagger z opisem operacji, konfiguracja środowiskowa, uruchomienie lokalne i wdrożenie backendu oraz bazy MySQL na Azure; udostępnienie Piotrowi i Michałowi adresu API i instrukcji konfiguracji.
- Sprawdzenie endpointów oraz testy kluczowych zasad rezerwacji i integracji.

### 7.2 Piotr — webowy panel administratora

- Inicjalizacja projektu React + TypeScript + Vite w `admin/`.
- Implementacja ekranów z makiet panelu administratora w Figmie, w tym nawigacji, logowania i dashboardu.
- Lista, wyszukiwanie, filtrowanie, sortowanie, stronicowanie, dodawanie, edycja i wycofywanie samochodów; obsługa zdjęć, parametrów, ceny i lokalizacji.
- Listy oraz szczegóły rezerwacji samochodów (Carly i Parkly), administracyjne anulowanie, prezentacja rezerwacji mieszkań Flatly oraz lista i szczegóły użytkowników.
- Połączenie wszystkich operacji z API Carly z sekcji 6.3; obsługa sesji, uprawnień, walidacji, ładowania, błędów i pustych wyników.
- Testy panelu w przeglądarce z rzeczywistymi danymi backendu oraz instrukcja uruchomienia panelu.

### 7.3 Michał — aplikacja mobilna

- Inicjalizacja projektu React Native + TypeScript + Expo w `mobile/`; nawigacja Expo Router i testowanie na Androidzie.
- Implementacja przepływów z połączonego prototypu mobilnego w Figmie: Carly oraz rezerwowanie mieszkań Flatly w Carly.
- Wyszukiwanie i filtrowanie samochodów według terminu, lokalizacji, odległości i parametrów; szczegóły oferty, cena za okres, podsumowanie, rezerwacja i potwierdzenie.
- Wyszukiwanie i szczegóły mieszkań, wybór dat i liczby gości, podsumowanie oraz rezerwacja i potwierdzenie przez backend Carly.
- Logowanie, konto, własne rezerwacje aut i mieszkań, ich szczegóły oraz anulowanie; obsługa stanu oczekującej rezerwacji Flatly.
- Połączenie wszystkich operacji z API Carly z sekcji 6.3 (bez bezpośredniego używania kluczy partnerów); obsługa ładowania, braku wyników, błędów i konfliktów.
- Testy na Androidzie z rzeczywistymi danymi backendu i instrukcja uruchomienia aplikacji.

### 7.4 Współpraca i kolejność prac

Każdy odpowiada za własny katalog i może zacząć niezależnie. Piotr i Michał wykorzystują zatwierdzone typy API do przygotowania ekranów i tymczasowych danych demonstracyjnych, gdy endpointy nie są jeszcze gotowe. Końcowo wszystkie funkcje muszą działać z faktycznym backendem, a nie tylko z mockami. Maciej na bieżąco udostępnia działające endpointy przez Swagger, a Piotr i Michał zgłaszają potrzeby dotyczące API. Nie zmieniamy wspólnego kontraktu jednostronnie.

- Wspólne repozytorium: [MaciejGit6/React](https://github.com/MaciejGit6/React). Pracujemy na osobnych gałęziach i integrujemy zmiany z `main` po sprawdzeniu; nie nadpisujemy pracy pozostałych osób.
- Aktualne typy i endpointy są zdefiniowane w tym dokumencie. Konfigurację adresu backendu w obu aplikacjach trzymamy poza logiką biznesową; sekrety nigdy nie trafiają do repozytorium.
- Każdy dokumentuje sposób uruchomienia swojej części, a razem sprawdzamy przebieg całego demo.

Kolejność:

1. Skonfigurować wspólne repozytorium i środowiska; przekazać Parkly nasz kontrakt do uzgodnienia.
2. Równolegle budować backend, panel admina i mobile; zacząć od pełnego przepływu wyszukania auta, rezerwacji i widoczności rezerwacji w panelu.
3. Zintegrować Flatly i Parkly, połączyć wszystkie ekrany z backendem, sprawdzić scenariusze błędów i anulowania. Do czasu dostępności Flatly rozwijać integrację na testowych odpowiedziach zgodnych z ustalonym kontraktem, bez przedstawiania ich jako rzeczywistej integracji.
4. Wdrożyć backend i bazę na Azure, udostępnić Swagger, przygotować instrukcję uruchamiania i przetestować demo od początku do końca.
5. Zweryfikować kompletność względem obu specyfikacji i przygotować oddanie najpóźniej 25 stycznia 2027 r.

## 8. Stan ustaleń i pozostałe działania

### Zatwierdzone

- [x] Technologie i architektura systemu.
- [x] Szczegółowy model bazy MySQL, przechowywanie zdjęć, reguły dostępności, ceny, rezerwacji i anulowania.
- [x] Uproszczone logowanie, sesje Bearer, role i konta integracyjne.
- [x] Wewnętrzny kontrakt API Carly dla panelu i mobile.
- [x] Kontrakt API Flatly przyjęty do implementacji.
- [x] Wewnętrzna akceptacja kontraktu Carly dla Parkly.
- [x] Dane demonstracyjne, język angielski UI, Android jako platforma mobilna.
- [x] Imienny podział odpowiedzialności: Maciej, Piotr, Michał.

### Zależności i sprawy do potwierdzenia

- [ ] Flatly: uzyskać URL, klucz API i dostęp do Swaggera po udostępnieniu backendu; zweryfikować wyszukiwanie po samym mieście i zachowanie przy ponowieniu rezerwacji z tą samą referencją.
- [ ] Parkly: przekazać nasz zatwierdzony wewnętrznie kontrakt, uzyskać akceptację grupy i uzgodnić ewentualne zmiany. Po wdrożeniu przekazać URL i klucz poza repozytorium.
- [ ] Azure: potwierdzić dostępne zasoby, konfigurację i dostęp osób odpowiedzialnych za wdrożenie; nie zakładać, że zasoby zostały utworzone.
- [ ] Potwierdzić formę końcowego oddania, jeśli prowadzący poda dodatkowe wymagania (np. instalator mobile lub publiczny hosting web admin).

### Do wykonania

- [ ] Utworzyć katalogi projektów, skonfigurować środowiska i przypiąć kompatybilne wersje narzędzi.
- [ ] Zaimplementować backend i bazę MySQL (Maciej).
- [ ] Zaimplementować panel administratora (Piotr).
- [ ] Zaimplementować aplikację mobilną (Michał).
- [ ] Zintegrować frontendy z Carly, a backend z Flatly i Parkly.
- [ ] Wdrożyć backend i bazę na Azure oraz udostępnić Swagger.
- [ ] Przeprowadzić wspólne testy zgodnie z kryteriami z sekcji 6.4 i przygotować dokumentację uruchomienia oraz oddanie.

**Następny krok:** rozpocząć równoległą implementację trzech części i uzgodnić kontrakt z Parkly. Nie trzeba czekać na uruchomienie Flatly, aby rozpocząć prace nad Carly.
