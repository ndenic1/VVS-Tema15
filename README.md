# VVS-Tema15
VVS – Tema 15: Visual Regression Testing uz multimodalnu AI trijažu

# VVS – Tema 15: Visual Regression Testing uz multimodalnu AI trijažu

## 1. Opis projekta

Cilj projekta je ispitivanje vizuelnog regresijskog testiranja
web aplikacije pomoću alata Playwright i primjene multimodalne
umjetne inteligencije za klasifikaciju detektovanih vizuelnih razlika.

## 2. Sistem pod testiranjem (SUT)

EcoTrack je responzivna web aplikacija za praćenje ekološkog
efekta kompanija i potrošnje energenata.

Aplikacija sadrži dvije stranice:

- Kontrolna ploča (index.html)
- Moja mjerenja (mjerenja.html)

Funkcionalnosti aplikacije:
- Prikaz ukupne emisije CO2.
- Prikaz indikatora uštede energije.
- Prikaz statusa postrojenja.
- Analiza sezonalnosti potrošnje.
- Unos i brisanje mjerenja.
- Prikaz historije potrošnje.
- Čuvanje podataka pomoću localStorage.
- Dinamički prikaz vremena ažuriranja.

## 3. Korištene tehnologije

- HTML5
- CSS3
- JavaScript
- Node.js
- Playwright
- Chromium
- HTTP Server
- Git i GitHub

## 4. Instalacija

Nakon kloniranja repozitorija potrebno je izvršiti:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
```

## 5. Pokretanje aplikacije

```powershell
npx.cmd http-server . -p 8080 -c-1
```

Aplikacija je dostupna na adresi:

http://127.0.0.1:8080

Prije pokretanja automatskih testova potrebno je zaustaviti
ručno pokrenuti server kombinacijom Ctrl + C.

## 6. Konfiguracija vizuelnog testiranja

Testiranje se izvršava za tri rezolucije:

| Uređaj | Rezolucija |
|---|---|
| Desktop | 1920 x 1080 |
| Tablet | 768 x 1024 |
| Mobile | 375 x 812 |

Za stabilno i ponovljivo testiranje primijenjeno je:

- Isključivanje animacija i tranzicija.
- Fiksiranje datuma i vremena.
- Fiksiranje vremenske zone i jezika.
- Korištenje Chromium preglednika.
- Korištenje svijetle teme.
- Čekanje učitavanja fontova.
- Snimanje cijele stranice (fullPage).
- Strogo poređenje piksela bez tolerancije.

## 7. Golden Master snimci

Referentni snimci nalaze se u folderu:

tests/visual.spec.js-snapshots/

Generisano je ukupno šest referentnih snimaka,
odnosno dvije stranice za tri različite rezolucije.

Komanda za generisanje referentnih snimaka:

```powershell
npx.cmd playwright test --update-snapshots
```

VAŽNO: Ova komanda se ne smije koristiti tokom eksperimenata
s namjerno uvedenim vizuelnim greškama jer ažurira baseline.

## 8. Pokretanje vizuelnih testova

```powershell
npx.cmd playwright test
```

Playwright automatski pokreće lokalni server,
izvršava testove i poredi screenshotove s referentnim snimcima.

Prikaz HTML izvještaja:

```powershell
npx.cmd playwright show-report
```

## 9. Rezultati početnog testiranja

Datum testiranja: 11.12.2026.

| Metrika | Rezultat |
|---|---|
| Ukupan broj testova | 6 |
| Uspješni testovi | 6 |
| Neuspješni testovi | 0 |
| Uspješnost | 100% |
| Vrijeme izvršavanja | 7,7 s |

Ponovljenim izvršavanjem testova potvrđena je stabilnost
referentnih snimaka u korištenom testnom okruženju.

Dokaz uspješnog testiranja:

![Baseline report](evidence/baseline/baseline-report.png)

## 10. Planirani eksperimenti

- Preklapanje elemenata na mobilnoj rezoluciji.
- Skrivanje važnog korisničkog elementa.
- Promjena dinamičkog sadržaja kao lažno pozitivan rezultat.
- Minimalna kozmetička promjena razmaka od 2 px.

Za svaki eksperiment potrebno je sačuvati Expected, Actual
i Diff snimke te izvršiti multimodalnu AI trijažu.

Eksperimenti se izvršavaju izolovano, polazeći od iste
ispravne verzije aplikacije.

## 11. Ograničenja

Referentni snimci generisani su na Windows operativnom sistemu
pomoću Chromium preglednika. Različita testna okruženja mogu
uzrokovati razlike u prikazu fontova i elemenata.

Testiranje obuhvata responzivne rezolucije, a ne fizičke uređaje.

Sadržaj unutar tabele koji zahtijeva dodatno skrolanje nije
u potpunosti obuhvaćen početnim referentnim snimcima.

## 12. Struktura projekta

- css/ - stilovi aplikacije
- js/ - funkcionalnosti aplikacije
- tests/ - vizuelni testovi i Golden Master snimci
- evidence/ - dokazi i rezultati testiranja
- playwright.config.js - konfiguracija Playwrighta
- package.json - zavisnosti projekta
- package-lock.json - zaključane verzije zavisnosti
- index.html - kontrolna ploča
- mjerenja.html - unos i historija mjerenja
