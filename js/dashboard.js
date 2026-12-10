
const mjerenja = ucitajPodatke();

// Faktori emisije za pojedine energente
const faktoriEmisije = {
    struja: 0.5,
    plin: 2.0,
    voda: 0.001
};

// Azuriranje kartica na kontrolnoj ploci
function azurirajKartice() {

    const emisija = mjerenja.reduce((suma, mjerenje) => {
        return suma +
            mjerenje.kolicina * faktoriEmisije[mjerenje.energent];
    }, 0);

    const imaIncident = mjerenja.some(
        mjerenje => mjerenje.incident === true
    );

    document.querySelector(
        '[data-testid="kartica-emisija"] p'
    ).textContent = `${emisija.toFixed(2)} kg`;

    document.querySelector(
        '[data-testid="kartica-usteda"] p'
    ).textContent = "18%";

    document.querySelector(
        '[data-testid="kartica-status"] p'
    ).textContent = imaIncident ? "Kritično" : "Normalno";
}

azurirajKartice();

// Vrijeme posljednjeg azuriranja
const vrijemeAzuriranja = document.getElementById(
    "vrijeme-azuriranja"
);

vrijemeAzuriranja.textContent = new Date().toLocaleString("bs-BA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Sarajevo"
});

// Analiza sezonalnosti
const dugmeSezonalnost = document.getElementById(
    "prikazi-sezonalnost"
);

const izborEnergenta = document.getElementById(
    "sezonalnost-energent"
);

const rezultatSezonalnosti = document.getElementById(
    "rezultat-sezonalnosti"
);

dugmeSezonalnost.addEventListener("click", function () {

    const energent = izborEnergenta.value;

    const filtriranaMjerenja = mjerenja.filter(
        mjerenje => mjerenje.energent === energent
    );

    if (filtriranaMjerenja.length === 0) {
        rezultatSezonalnosti.textContent =
            "Nema dostupnih mjerenja za odabrani energent.";
        return;
    }

    const mjeseci = {};

    filtriranaMjerenja.forEach(mjerenje => {

        const mjesec = Number(mjerenje.datum.split("-")[1]);

        if (!mjeseci[mjesec]) {
            mjeseci[mjesec] = {
                ukupno: 0,
                broj: 0
            };
        }

        mjeseci[mjesec].ukupno += mjerenje.kolicina;
        mjeseci[mjesec].broj++;
    });

    let najboljiMjesec = null;
    let najveciProsjek = -Infinity;

    Object.keys(mjeseci).forEach(mjesec => {

        const podaci = mjeseci[mjesec];
        const prosjek = podaci.ukupno / podaci.broj;

        if (prosjek > najveciProsjek) {
            najveciProsjek = prosjek;
            najboljiMjesec = Number(mjesec);
        }
    });

    const naziviMjeseci = [
        "januar", "februar", "mart", "april",
        "maj", "juni", "juli", "august",
        "septembar", "oktobar", "novembar", "decembar"
    ];

    rezultatSezonalnosti.textContent =
        `Mjesec s najvećom prosječnom potrošnjom: ` +
        `${naziviMjeseci[najboljiMjesec - 1]}. ` +
        `Prosječna potrošnja: ${najveciProsjek.toFixed(2)}.`;
});
