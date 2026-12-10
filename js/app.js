const tabela = document.querySelector('[data-testid="tabela"]');
const evidencija = Evidencija(tabela);

const forma = document.querySelector("form");
const poruke = document.getElementById("poruke");
let posljednjeSlanje = 0;
forma.addEventListener("submit", function (event) {
    event.preventDefault();
    const trenutnoVrijeme = Date.now();

    if (trenutnoVrijeme - posljednjeSlanje < 300) {
        return;
    }

    posljednjeSlanje = trenutnoVrijeme;

    const energent = forma.elements["energent"].value;
    const kolicina = Number(forma.elements["kolicina"].value);
    const datum = new Date(forma.elements["datum"].value + "T00:00:00");
    const incident = forma.elements["incident"].checked;

    const novoMjerenje = {
        energent,
        kolicina,
        datum,
        incident
    };

    const rezultat = evidencija.dodajMjerenje(novoMjerenje);

    if (rezultat.uspjesno === true) {
        dodajDugmadZaBrisanje();
        const noviRed = tabela.tBodies[0].lastElementChild;

        if (noviRed) {
            noviRed.classList.add("--new");

            setTimeout(() => {
                noviRed.classList.remove("--new");
            }, 2000);
        }
        azurirajKartice();
        if (noviRed) {
            const dodanoMjerenje = evidencija.dajMjerenja()
                .find(mjerenje => mjerenje.id === noviRed.dataset.id);

            if (dodanoMjerenje) {
                const dogadjaj = new CustomEvent("mjerenje:dodano", {
                    detail: {
                        mjerenje: dodanoMjerenje
                    },
                    bubbles: true
                });

                tabela.dispatchEvent(dogadjaj);
            }
        }
        poruke.textContent = "Mjerenje je uspješno sačuvano.";
        forma.reset();
    } else {
        poruke.textContent = rezultat.greske
            .map(greska => greska.poruka)
            .join("\n");

        const prvoPolje = rezultat.greske[0]?.polje;

        if (prvoPolje && forma.elements[prvoPolje]) {
            forma.elements[prvoPolje].focus();
        }
    }
});
function azurirajKartice() {
    const emisija = evidencija.dajUkupnuEmisiju();
    const usteda = emisija * 0.20;

    const imaIncident = evidencija.dajMjerenja()
        .some(mjerenje => mjerenje.incident === true);

    document.querySelector(
        '[data-testid="kartica-emisija"] p'
    ).textContent = `${emisija.toFixed(2)} kg`;

    document.querySelector(
        '[data-testid="kartica-usteda"] p'
    ).textContent = `${usteda.toFixed(2)}%`;

    document.querySelector(
        '[data-testid="kartica-status"] p'
    ).textContent = imaIncident ? "Kritično" : "Normalno";
}
azurirajKartice();

function dodajDugmadZaBrisanje() {
    const redovi = tabela.querySelectorAll("tbody tr");

    redovi.forEach((red) => {
        const zadnjaCelija = red.cells[red.cells.length - 1];

        if (!zadnjaCelija || zadnjaCelija.querySelector(".dugme-obrisi")) {
            return;
        }

        const dugme = document.createElement("button");
        dugme.type = "button";
        dugme.className = "dugme-obrisi";
        dugme.textContent = "Obriši";

        zadnjaCelija.appendChild(dugme);
    });
}

dodajDugmadZaBrisanje();

tabela.addEventListener("click", function (event) {
    const dugme = event.target.closest(".dugme-obrisi");

    if (!dugme || !tabela.contains(dugme)) {
        return;
    }

    const red = dugme.closest("tr");
    const id = red.dataset.id;

    const uspjesno = evidencija.ukloniMjerenje(id);

    if (uspjesno) {
        azurirajKartice();
        poruke.textContent = "Mjerenje je uspješno obrisano.";

        const dogadjaj = new CustomEvent("mjerenje:uklonjeno", {
            detail: {
                id: id
            },
            bubbles: true
        });

        tabela.dispatchEvent(dogadjaj);
    }
});

const dugmeSezonalnost = document.getElementById("prikazi-sezonalnost");
const izborEnergenta = document.getElementById("sezonalnost-energent");
const rezultatSezonalnosti = document.getElementById("rezultat-sezonalnosti");

dugmeSezonalnost.addEventListener("click", function () {
    const energent = izborEnergenta.value;
    const rezultat = evidencija.detektujSezonalnost(energent);

    if (rezultat === null) {
        rezultatSezonalnosti.textContent =
            "Nema dostupnih mjerenja za odabrani energent.";
        return;
    }

    const naziviMjeseci = [
        "januar", "februar", "mart", "april",
        "maj", "juni", "juli", "august",
        "septembar", "oktobar", "novembar", "decembar"
    ];

    const nazivMjeseca = naziviMjeseci[rezultat.mjesec - 1];

    rezultatSezonalnosti.textContent =
        `Mjesec s najvećom prosječnom potrošnjom: ${nazivMjeseca}. ` +
        `Prosječna potrošnja: ${rezultat.prosjek.toFixed(2)}.`;
});