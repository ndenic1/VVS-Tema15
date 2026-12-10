function Evidencija(tabelaRef, opcije = {}) {
    if (!(tabelaRef instanceof HTMLTableElement)) {
        throw new Error("Neispravna tabela!");
    }

    const faktoriEmisije = {
        struja: 0.5,
        plin: 2.0,
        voda: 0.001,
        ...opcije.faktoriEmisije
    };

    const jedinice = {
        struja: "kWh",
        plin: "m3",
        voda: "m3",
        ...opcije.jedinice
    };

    const mjerenja = [];

    function parsirajKolicinu(tekst) {
        const vrijednost = String(tekst)
            .trim()
            .replace(",", ".");

        if (!/^\d+(\.\d{1,2})?$/.test(vrijednost)) {
            return null;
        }

        const broj = Number(vrijednost);

        if (!Number.isFinite(broj) || broj <= 0) {
            return null;
        }

        return broj;
    }

    function parsirajDatum(tekst) {
        const vrijednost = String(tekst).trim();
        let dan, mjesec, godina;

        if (/^\d{4}-\d{2}-\d{2}$/.test(vrijednost)) {
            const dijelovi = vrijednost.split("-").map(Number);
            [godina, mjesec, dan] = dijelovi;
        } else if (/^(\d{2})\.(\d{2})\.(\d{4})$|^(\d{2})\/(\d{2})\/(\d{4})$/.test(vrijednost)) {
            const dijelovi = vrijednost.split(/[./]/).map(Number);
            [dan, mjesec, godina] = dijelovi;
        } else {
            return null;
        }

        const datum = new Date(godina, mjesec - 1, dan);

        if (
            datum.getFullYear() !== godina ||
            datum.getMonth() !== mjesec - 1 ||
            datum.getDate() !== dan
        ) {
            return null;
        }

        return datum;
    }

    function parsirajEnergent(tekst) {
        const energent = String(tekst).trim().toLowerCase();

        if (["struja", "plin", "voda"].includes(energent)) {
            return energent;
        }

        return null;
    }

    
    function parsirajIncident(celija) {
    const checkbox = celija.querySelector('input[type="checkbox"]');

    if (checkbox) {
        return checkbox.checked;
    }

    const tekst = celija.textContent.trim().toLowerCase();

    return ["da", "yes", "1", "x", "✓"].includes(tekst);
}

    function ucitajMjerenja() {
    const redovi = Array.from(tabelaRef.tBodies)
        .flatMap((tbody) => Array.from(tbody.rows));

    redovi.forEach((red) => {
        const celije = red.querySelectorAll("td");

        let datum;
        let energent;
        let kolicina;
        let incident;

        if (celije.length >= 6) {
            datum = parsirajDatum(celije[0].textContent);
            energent = parsirajEnergent(celije[1].textContent);
            kolicina = parsirajKolicinu(celije[2].textContent);
            incident = parsirajIncident(celije[4]);

        } else if (celije.length === 4) {
            energent = parsirajEnergent(celije[0].textContent);
            kolicina = parsirajKolicinu(celije[1].textContent);
            datum = parsirajDatum(celije[2].textContent);
            incident = parsirajIncident(celije[3]);

        } else {
            return;
        }

        if (datum === null || energent === null || kolicina === null) {
            return;
        }

        const id = crypto.randomUUID();

        mjerenja.push({
            id,
            energent,
            kolicina,
            datum,
            incident
        });

        red.dataset.id = id;
    });
}

    ucitajMjerenja();

    function brojMjerenja() {
        return mjerenja.length;
    }

    function kopirajMjerenje(mjerenje) {
        return {
            id: mjerenje.id,
            energent: mjerenje.energent,
            kolicina: mjerenje.kolicina,
            datum: new Date(mjerenje.datum.getTime()),
            incident: mjerenje.incident
        };
    }

    function dajMjerenja(filter = {}) {
        return mjerenja
            .filter((mjerenje) => {
                if (
                    filter.energent !== undefined &&
                    mjerenje.energent !== String(filter.energent).trim().toLowerCase()
                ) {
                    return false;
                }

                if (
                    filter.odDatuma !== undefined &&
                    mjerenje.datum < filter.odDatuma
                ) {
                    return false;
                }

                if (
                    filter.doDatuma !== undefined &&
                    mjerenje.datum > filter.doDatuma
                ) {
                    return false;
                }

                if (
                    filter.samoIncidenti === true &&
                    !mjerenje.incident
                ) {
                    return false;
                }

                return true;
            })
            .map(kopirajMjerenje);
    }

    function validirajMjerenje(obj) {
        const greske = [];

        if (
            typeof obj.energent !== "string" ||
            !["struja", "plin", "voda"].includes(
                obj.energent.trim().toLowerCase()
            )
        ) {
            greske.push({
                polje: "energent",
                poruka: "Energent mora biti struja, plin ili voda."
            });
        }

        if (
            typeof obj.kolicina !== "number" ||
            !Number.isFinite(obj.kolicina) ||
            obj.kolicina <= 0 ||
            !Number.isInteger(Number((obj.kolicina * 100).toFixed(8)))
        ) {
            greske.push({
                polje: "kolicina",
                poruka: "Količina mora biti pozitivan broj sa najviše dvije decimale."
            });
        }


        const tekucaGodina = new Date().getFullYear();

        if (
            !(obj.datum instanceof Date) ||
            !Number.isFinite(obj.datum.getTime()) ||
            obj.datum.getFullYear() !== tekucaGodina
        ) {
            greske.push({
                polje: "datum",
                poruka: "Datum mora biti validan Date objekat iz tekuće godine."
            });
        }

        if (typeof obj.incident !== "boolean") {
            greske.push({
                polje: "incident",
                poruka: "Incident mora imati vrijednost true ili false."
            });
        }

        return greske;
    }


    function kreirajRed(mjerenje) {
        const tabelaSaCetiriKolone = tabelaRef.tHead?.rows[0]?.cells.length === 4;
        const red = document.createElement("tr");
        red.dataset.id = mjerenje.id;

        const datumTekst =
    `${String(mjerenje.datum.getDate()).padStart(2, "0")}.` +
    `${String(mjerenje.datum.getMonth() + 1).padStart(2, "0")}.` +
    `${mjerenje.datum.getFullYear()}`;

const vrijednosti = tabelaSaCetiriKolone
    ? [
        mjerenje.energent,
        mjerenje.kolicina.toFixed(2),
        datumTekst,
        mjerenje.incident ? "Da" : "Ne"
    ]
    : [
        datumTekst,
        mjerenje.energent,
        mjerenje.kolicina.toFixed(2),
        jedinice[mjerenje.energent],
        mjerenje.incident ? "Da" : "Ne",
        ""
    ];

        vrijednosti.forEach((vrijednost) => {
            const celija = document.createElement("td");
            celija.textContent = vrijednost;
            red.appendChild(celija);
        });

        return red;
    }
    
    function dodajMjerenje(obj) {
        const greske = validirajMjerenje(obj);

        if (greske.length > 0) {
            return {
                uspjesno: false,
                greske: greske
            };
        }

        const mjerenje = {
            id: crypto.randomUUID(),
            energent: obj.energent.trim().toLowerCase(),
            kolicina: obj.kolicina,
            datum: new Date(obj.datum.getTime()),
            incident: obj.incident
        };

        const red = kreirajRed(mjerenje);
        const tbody = tabelaRef.tBodies[0];

        if (!tbody) {
            return {
                uspjesno: false,
                greske: [{
                    polje: "tabela",
                    poruka: "Tabela nema tbody element."
                }]
            };
        }

        tbody.appendChild(red);
        mjerenja.push(mjerenje);

        return {
            uspjesno: true,
            greske: []
        };
    }

    function ukloniMjerenje(id) {
        const indeks = mjerenja.findIndex(
            (mjerenje) => mjerenje.id === id
        );

        if (indeks === -1) {
            return false;
        }

        const red = Array.from(
            tabelaRef.querySelectorAll("tbody tr")
        ).find((tr) => tr.dataset.id === id);

        if (!red) {
            return false;
        }

        red.remove();
        mjerenja.splice(indeks, 1);

        return true;
    }

    function azurirajMjerenje(id, izmjene) {
        const indeks = mjerenja.findIndex(
            (mjerenje) => mjerenje.id === id
        );

        if (indeks === -1) {
            return {
                uspjesno: false,
                greske: [{
                    polje: "id",
                    poruka: "Mjerenje nije pronađeno."
                }]
            };
        }

        const postojece = mjerenja[indeks];

        const novoMjerenje = {
            ...postojece,
            ...izmjene
        };

        const greske = validirajMjerenje(novoMjerenje);

        if (greske.length > 0) {
            return {
                uspjesno: false,
                greske
            };
        }

        const red = Array.from(
            tabelaRef.querySelectorAll("tbody tr")
        ).find((tr) => tr.dataset.id === id);

        if (!red) {
            return {
                uspjesno: false,
                greske: [{
                    polje: "tabela",
                    poruka: "Red mjerenja nije pronađen."
                }]
            };
        }

        const azurirano = {
            id,
            energent: novoMjerenje.energent.trim().toLowerCase(),
            kolicina: novoMjerenje.kolicina,
            datum: new Date(novoMjerenje.datum.getTime()),
            incident: novoMjerenje.incident
        };

       const noviRed = kreirajRed(azurirano);

       const dugme = red.querySelector(".dugme-obrisi");
          if (dugme) {
            noviRed.cells[noviRed.cells.length - 1].appendChild(dugme);
           }

red.replaceWith(noviRed);
        mjerenja[indeks] = azurirano;

        return {
            uspjesno: true,
            greske: []
        };
    }

    function dajUkupnuEmisiju(filter = {}) {
        const filtriranaMjerenja = dajMjerenja(filter);

        const ukupnaEmisija = filtriranaMjerenja.reduce(
            (suma, mjerenje) => {
                return suma +
                    mjerenje.kolicina * faktoriEmisije[mjerenje.energent];
            },
            0
        );

        return Math.round((ukupnaEmisija + Number.EPSILON) * 100) / 100;
    }

    function dajStatistikuPoEnergentu() {
        const statistika = {};

        mjerenja.forEach((mjerenje) => {
            const energent = mjerenje.energent;

            if (!statistika[energent]) {
                statistika[energent] = {
                    broj: 0,
                    ukupno: 0,
                    prosjek: 0,
                    min: mjerenje.kolicina,
                    max: mjerenje.kolicina
                };
            }

            const podaci = statistika[energent];

            podaci.broj++;
            podaci.ukupno += mjerenje.kolicina;
            podaci.min = Math.min(podaci.min, mjerenje.kolicina);
            podaci.max = Math.max(podaci.max, mjerenje.kolicina);
        });

        Object.values(statistika).forEach((podaci) => {
            podaci.prosjek = Math.round(
                (podaci.ukupno / podaci.broj + Number.EPSILON) * 100
            ) / 100;

            podaci.ukupno = Math.round(
                (podaci.ukupno + Number.EPSILON) * 100
            ) / 100;
        });

        return statistika;
    }

    function prosjecnaPotrosnja(energent, period) {
    const danas = new Date();
    const pocetak = new Date(
        danas.getFullYear(),
        danas.getMonth(),
        danas.getDate()
    );

    if (period === "sedmica") {
        const danUSedmici = (pocetak.getDay() + 6) % 7;
        pocetak.setDate(pocetak.getDate() - danUSedmici);
    } else if (period === "mjesec") {
        pocetak.setDate(1);
    } else if (period === "godina") {
        pocetak.setMonth(0, 1);
    } else {
        return 0;
    }

    const kraj = new Date(pocetak);

    if (period === "sedmica") {
        kraj.setDate(kraj.getDate() + 7);
    } else if (period === "mjesec") {
        kraj.setMonth(kraj.getMonth() + 1);
    } else {
        kraj.setFullYear(kraj.getFullYear() + 1);
    }

    const filtriranaMjerenja = mjerenja.filter((mjerenje) => {
        return (
            mjerenje.energent === String(energent).trim().toLowerCase() &&
            mjerenje.datum >= pocetak &&
            mjerenje.datum < kraj
        );
    });

    if (filtriranaMjerenja.length === 0) {
        return 0;
    }

    const ukupno = filtriranaMjerenja.reduce(
        (suma, mjerenje) => suma + mjerenje.kolicina,
        0
    );

    return Math.round(
        (ukupno / filtriranaMjerenja.length + Number.EPSILON) * 100
    ) / 100;
}

    function detektujAnomalije() {
        const anomalije = [];
        const statistika = {};

mjerenja.forEach((mjerenje) => {
    const energent = mjerenje.energent;

    if (!statistika[energent]) {
        statistika[energent] = {
            ukupno: 0,
            broj: 0
        };
    }

    statistika[energent].ukupno += mjerenje.kolicina;
    statistika[energent].broj++;
});
        mjerenja.forEach((mjerenje) => {
            let razlog = null;

            if (mjerenje.incident) {
                razlog = "incident";
            } else if (
                mjerenje.kolicina >
                3 * (
    statistika[mjerenje.energent].ukupno /
    statistika[mjerenje.energent].broj
)
            ) {
                razlog = "visoka_potrosnja";
            } else if (mjerenje.kolicina < 0) {
                razlog = "negativna_potrosnja";
            }

            if (razlog !== null) {
                anomalije.push({
                    id: mjerenje.id,
                    razlog
                });
            }
        });

        return anomalije;
    }

    function generisiIzvjestaj(format) {
        const podaci = dajMjerenja();

        if (format === "json") {
            return JSON.stringify(podaci);
        }

        if (format === "csv") {
            const zaglavlje = "id,energent,kolicina,datum,incident";

            function escapeCSV(vrijednost) {
                const tekst = String(vrijednost);

                if (/[",\r\n]/.test(tekst)) {
                    return '"' + tekst.replace(/"/g, '""') + '"';
                }

                return tekst;
            }

            const redovi = podaci.map((mjerenje) => {
                const vrijednosti = [
                    mjerenje.id,
                    mjerenje.energent,
                    mjerenje.kolicina,
                    [
                        mjerenje.datum.getFullYear(),
                        String(mjerenje.datum.getMonth() + 1).padStart(2, "0"),
                        String(mjerenje.datum.getDate()).padStart(2, "0")
                    ].join("-"),
                    mjerenje.incident
                ];

                return vrijednosti.map(escapeCSV).join(",");
            });

            return [zaglavlje, ...redovi].join("\n");
        }

        return "";
    }

    function sortirajMjerenja(kljuc, smjer) {
        const dozvoljeniKljucevi = [
            "energent", "kolicina", "datum", "incident"
        ];

        if (
            !dozvoljeniKljucevi.includes(kljuc) ||
            !["asc", "desc"].includes(smjer)
        ) {
            return dajMjerenja();
        }

        const podaci = dajMjerenja();

        return podaci
            .map((mjerenje, indeks) => ({ mjerenje, indeks }))
            .sort((a, b) => {
                const vrijednostA = a.mjerenje[kljuc];
                const vrijednostB = b.mjerenje[kljuc];

                let rezultat = 0;

                if (vrijednostA < vrijednostB) {
                    rezultat = -1;
                } else if (vrijednostA > vrijednostB) {
                    rezultat = 1;
                }

                if (rezultat === 0) {
                    return a.indeks - b.indeks;
                }

                return smjer === "asc" ? rezultat : -rezultat;
            })
            .map((element) => element.mjerenje);
    }

    function grupisiPoDanu() {
        const grupe = {};

        const sortiranaMjerenja = sortirajMjerenja("datum", "asc");

        sortiranaMjerenja.forEach((mjerenje) => {
            const datum = [
                mjerenje.datum.getFullYear(),
                String(mjerenje.datum.getMonth() + 1).padStart(2, "0"),
                String(mjerenje.datum.getDate()).padStart(2, "0")
            ].join("-");

            if (!grupe[datum]) {
                grupe[datum] = [];
            }

            grupe[datum].push(mjerenje);
        });

        return grupe;
    }

    function detektujSezonalnost(energent) {
    const trazeniEnergent = String(energent).trim().toLowerCase();

    const filtriranaMjerenja = mjerenja.filter(
        mjerenje => mjerenje.energent === trazeniEnergent
    );

    if (filtriranaMjerenja.length === 0) {
        return null;
    }

    const mjeseci = {};

    filtriranaMjerenja.forEach((mjerenje) => {
        const mjesec = mjerenje.datum.getMonth() + 1;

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

    Object.keys(mjeseci).forEach((mjesec) => {
        const podaci = mjeseci[mjesec];
        const prosjek = podaci.ukupno / podaci.broj;

        if (prosjek > najveciProsjek) {
            najveciProsjek = prosjek;
            najboljiMjesec = Number(mjesec);
        }
    });

    return {
        mjesec: najboljiMjesec,
        prosjek: Math.round((najveciProsjek + Number.EPSILON) * 100) / 100
    };
}

return {
    dajMjerenja,
    dodajMjerenje,
    ukloniMjerenje,
    azurirajMjerenje,
    brojMjerenja,
    dajUkupnuEmisiju,
    dajStatistikuPoEnergentu,
    prosjecnaPotrosnja,
    detektujAnomalije,
    generisiIzvjestaj,
    sortirajMjerenja,
    grupisiPoDanu,
    detektujSezonalnost
};
}
