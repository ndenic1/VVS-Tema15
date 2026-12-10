
const STORAGE_KEY = "ecotrack-mjerenja";

// Pocetna mjerenja aplikacije
const pocetnaMjerenja = [
    {
        energent: "struja",
        kolicina: 1250.50,
        datum: "2026-11-05",
        incident: false
    },
    {
        energent: "plin",
        kolicina: 840.25,
        datum: "2026-11-04",
        incident: false
    },
    {
        energent: "voda",
        kolicina: 320.75,
        datum: "2026-11-03",
        incident: true
    },
    {
        energent: "struja",
        kolicina: 1180.00,
        datum: "2026-11-02",
        incident: false
    },
    {
        energent: "plin",
        kolicina: 790.40,
        datum: "2026-11-01",
        incident: false
    }
];

// Ucitavanje sacuvanih mjerenja
function ucitajPodatke() {
    const podaci = localStorage.getItem(STORAGE_KEY);

    if (podaci === null) {
        sacuvajPodatke(pocetnaMjerenja);
        return JSON.parse(JSON.stringify(pocetnaMjerenja));
    }

    return JSON.parse(podaci);
}

// Cuvanje mjerenja
function sacuvajPodatke(mjerenja) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(mjerenja)
    );
}

// Vracanje aplikacije u pocetno stanje
function resetujPodatke() {
    sacuvajPodatke(pocetnaMjerenja);
}
