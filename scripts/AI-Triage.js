const { execSync, execFileSync} = require('child_process');
const fs = require('fs');

let folder = "C:\\AI-Triage";
let AnalysisStoreLocation='C:\\Projects\\VVSAIRegressionTesting\\evidence\\AI-Triage\\';

const cases=['A','B','C','D'];

const prompt=`U trenutnom folderu su tri slike iste stranice web aplikacije:
- slika čiji naziv završava na _expected.png je referentni prikaz,
- slika čiji naziv završava na _actual.png je trenutni prikaz,
- slika čiji naziv završava na _diff.png označava piksele koji se razlikuju.

Otvori i pregledaj sve tri slike. Zaključuj samo na osnovu vizuelnog pregleda. Ne pokreći kod, skripte ni komande za poređenje ili mjerenje slika i ne čitaj druge fajlove. Ako neku sliku ne možeš otvoriti, napiši to i nemoj nagađati.

Klasifikuj promjenu u tačno jednu kategoriju:

1. KRITIČNA/FUNKCIONALNA REGRESIJA: promjena otežava ili onemogućava korisniku da pročita sadržaj ili koristi aplikaciju.
2. KOZMETIČKA PROMJENA: izgled stranice je promijenjen, ali su sadržaj i sve funkcije i dalje čitljivi i dostupni.
3. LAŽNO POZITIVAN REZULTAT: slike se razlikuju, ali razlika ne predstavlja grešku u izgledu ni u radu aplikacije, pa je test treba ignorisati ili maskirati.

Odgovori na bosanskom jeziku, tačno u ovom obliku:

UOČENE RAZLIKE: šta se promijenilo i na kojem dijelu stranice
KLASIFIKACIJA: naziv jedne od tri kategorije
OBRAZLOŽENJE: zašto promjena pripada toj kategoriji, a ne drugim dvjema
UTICAJ NA KORISNIKA: šta korisnik zbog promjene može ili ne može uraditi
PREPORUKA: ispraviti, provjeriti ili ignorisati/maskirati, uz razlog
SIGURNOST: visoka, srednja ili niska
OGRANIČENJA: šta se iz ovih slika ne može pouzdano zaključiti`;

for(const sCase of cases){
    const odgovorClaude = execSync('claude -p --model opus', {
    cwd: folder+'\\Slucaj_' + sCase,
    input: prompt,
    encoding: 'utf8'
    });
    fs.writeFileSync(AnalysisStoreLocation + sCase +'-claude.txt', odgovorClaude);
    console.log(odgovorClaude);

    const odgovorGemini = execFileSync('agy', ['--model' ,'gemini-helium-high' ,'--print', prompt], {
    cwd: folder+'\\Slucaj_' + sCase,
    encoding: 'utf8'
    });
    fs.writeFileSync(AnalysisStoreLocation + sCase + '-Gemini.txt', odgovorGemini);
    console.log(odgovorGemini);

}


