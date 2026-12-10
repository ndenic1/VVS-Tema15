
const tabela = document.querySelector('[data-testid="tabela"]');
const forma = document.querySelector("form");
const poruke = document.getElementById("poruke");

// Ucitavanje sacuvanih mjerenja u tabelu
function ucitajTabelu() {
    const mjerenja = ucitajPodatke();
    const tbody = tabela.tBodies[0];

    tbody.innerHTML = "";

    const napomene = {
        "2026-11-05": "Mjerenje završeno bez nepravilnosti",
        "2026-11-04": "Potrošnja u očekivanim granicama",
        "2026-11-03": "Prijavljena povećana potrošnja",
        "2026-11-02": "Redovna kontrola potrošnje",
        "2026-11-01": "Nisu zabilježene nepravilnosti"
    };

    mjerenja.forEach(mjerenje => {
        const red = tbody.insertRow();

        const datum = mjerenje.datum.split("-")
            .reverse().join(".");

        const energent = mjerenje.energent
            .charAt(0).toUpperCase() +
            mjerenje.energent.slice(1);

        const jedinica = mjerenje.energent === "struja"
            ? "kWh" : "m³";

        const vrijednosti = [
            datum,
            energent,
            mjerenje.kolicina.toFixed(2),
            jedinica,
            mjerenje.incident ? "Da" : "Ne",
            mjerenje.napomena ?? napomene[mjerenje.datum] ??
                (mjerenje.incident
                    ? "Prijavljen incident"
                    : "Redovno mjerenje")
        ];

        vrijednosti.forEach(vrijednost => {
            red.insertCell().textContent = vrijednost;
        });
    });
}

ucitajTabelu();

const evidencija = Evidencija(tabela);

// Cuvanje trenutnog stanja evidencije
function sacuvajEvidenciju() {
    const mjerenja = evidencija.dajMjerenja().map(mjerenje => {

        const datum = mjerenje.datum;

        const godina = datum.getFullYear();
        const mjesec = String(datum.getMonth() + 1)
            .padStart(2, "0");
        const dan = String(datum.getDate())
            .padStart(2, "0");

        const red = Array.from(tabela.tBodies[0].rows)
            .find(red => red.dataset.id === mjerenje.id);

        let napomena = "";

        if (red && red.cells[5]) {
            const celija = red.cells[5].cloneNode(true);
            celija.querySelector(".dugme-obrisi")?.remove();
            napomena = celija.textContent.trim();
        }

        return {
            energent: mjerenje.energent.toLowerCase(),
            kolicina: mjerenje.kolicina,
            datum: `${godina}-${mjesec}-${dan}`,
            incident: mjerenje.incident,
            napomena
        };
    });

    sacuvajPodatke(mjerenja);
}

// Dozvoljeni datumi za tekucu godinu
const godina = new Date().getFullYear();

forma.elements["datum"].min = `${godina}-01-01`;
forma.elements["datum"].max = `${godina}-12-31`;

let posljednjeSlanje = 0;

// Dodavanje novog mjerenja
forma.addEventListener("submit", function (event) {
    event.preventDefault();

    const trenutnoVrijeme = Date.now();

    if (trenutnoVrijeme - posljednjeSlanje < 300) {
        return;
    }

    posljednjeSlanje = trenutnoVrijeme;

    const energent = forma.elements["energent"].value;
    const kolicina = Number(forma.elements["kolicina"].value);

    const datum = new Date(
        forma.elements["datum"].value + "T00:00:00"
    );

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
        sacuvajEvidenciju();

        const noviRed = tabela.tBodies[0].lastElementChild;

        if (noviRed) {
            noviRed.classList.add("--new");

            setTimeout(() => {
                noviRed.classList.remove("--new");
            }, 2000);

            const dodanoMjerenje = evidencija.dajMjerenja()
                .find(mjerenje =>
                    mjerenje.id === noviRed.dataset.id
                );

            if (dodanoMjerenje) {
                tabela.dispatchEvent(
                    new CustomEvent("mjerenje:dodano", {
                        detail: {
                            mjerenje: dodanoMjerenje
                        },
                        bubbles: true
                    })
                );
            }
        }

        poruke.textContent =
            "Mjerenje je uspješno sačuvano.";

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

// Dodavanje dugmadi za brisanje
function dodajDugmadZaBrisanje() {

    const redovi = tabela.querySelectorAll("tbody tr");

    redovi.forEach(red => {

        const zadnjaCelija =
            red.cells[red.cells.length - 1];

        if (!zadnjaCelija ||
            zadnjaCelija.querySelector(".dugme-obrisi")) {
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

// Brisanje mjerenja
tabela.addEventListener("click", function (event) {

    const dugme = event.target.closest(".dugme-obrisi");

    if (!dugme || !tabela.contains(dugme)) {
        return;
    }

    const red = dugme.closest("tr");
    const id = red.dataset.id;

    const uspjesno = evidencija.ukloniMjerenje(id);

    if (uspjesno) {

        sacuvajEvidenciju();

        poruke.textContent =
            "Mjerenje je uspješno obrisano.";

        tabela.dispatchEvent(
            new CustomEvent("mjerenje:uklonjeno", {
                detail: { id },
                bubbles: true
            })
        );
    }
});
