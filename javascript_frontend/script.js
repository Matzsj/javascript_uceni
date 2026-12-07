const displej = document.getElementById("displej");

let ulozenaHodnota = null;
let cekajNaHodnotu = true;
let cekajiciOperace = null;
let posledniOperace = null;
let posledniOperand = null;

function zobrazHodnotu(hodnota) {
    if (!Number.isFinite(hodnota)) {
        zobrazChybu();
        return;
    }

    displej.textContent = String(Number(hodnota.toPrecision(12)));
}

function zobrazChybu() {
    displej.textContent = "Chyba";
    ulozenaHodnota = null;
    cekajiciOperace = null;
    posledniOperace = null;
    posledniOperand = null;
    cekajNaHodnotu = true;
}

function aktualniHodnota() {
    return Number(displej.textContent);
}

function spocitej(a, b, operace) {
    switch (operace) {
        case "plus":
            return a + b;
        case "minus":
            return a - b;
        case "krat":
            return a * b;
        case "deleno":
            return b === 0 ? null : a / b;
        case "modulo":
            return b === 0 ? null : a % b;
        default:
            return null;
    }
}

function vlozCislici(cislice) {
    if (displej.textContent === "Chyba") {
        displej.textContent = "0";
    }

    if (cekajNaHodnotu) {
        displej.textContent = cislice;
        cekajNaHodnotu = false;
        if (cekajiciOperace === null) {
            posledniOperace = null;
            posledniOperand = null;
        }
        return;
    }

    displej.textContent =
        displej.textContent === "0"
            ? cislice
            : displej.textContent + cislice;
}

function zvolOperaci(operace) {
    if (displej.textContent === "Chyba") {
        return;
    }

    const hodnota = aktualniHodnota();

    if (cekajiciOperace !== null && !cekajNaHodnotu) {
        const vysledek = spocitej(ulozenaHodnota, hodnota, cekajiciOperace);
        if (vysledek === null) {
            zobrazChybu();
            return;
        }
        zobrazHodnotu(vysledek);
        ulozenaHodnota = vysledek;
    } else if (cekajiciOperace === null) {
        ulozenaHodnota = hodnota;
    }

    cekajiciOperace = operace;
    posledniOperace = null;
    posledniOperand = null;
    cekajNaHodnotu = true;
}

function spocitejVysledek() {
    if (displej.textContent === "Chyba") {
        return;
    }

    if (cekajiciOperace !== null) {
        const operand = cekajNaHodnotu ? ulozenaHodnota : aktualniHodnota();
        const vysledek = spocitej(ulozenaHodnota, operand, cekajiciOperace);
        if (vysledek === null) {
            zobrazChybu();
            return;
        }

        zobrazHodnotu(vysledek);
        posledniOperace = cekajiciOperace;
        posledniOperand = operand;
        ulozenaHodnota = null;
        cekajiciOperace = null;
        cekajNaHodnotu = true;
        return;
    }

    if (posledniOperace !== null) {
        const vysledek = spocitej(
            aktualniHodnota(),
            posledniOperand,
            posledniOperace
        );
        if (vysledek === null) {
            zobrazChybu();
            return;
        }
        zobrazHodnotu(vysledek);
        cekajNaHodnotu = true;
    }
}

function provedJednotkovouOperaci(id) {
    if (displej.textContent === "Chyba") {
        return;
    }

    const hodnota = aktualniHodnota();
    let vysledek;

    switch (id) {
        case "odmocnina":
            vysledek = hodnota < 0 ? null : Math.sqrt(hodnota);
            break;
        case "mocnina":
            vysledek = hodnota * hodnota;
            break;
        case "prevracena-hodnota":
            vysledek = hodnota === 0 ? null : 1 / hodnota;
            break;
        case "plusminus":
            vysledek = -hodnota;
            break;
        default:
            return;
    }

    if (vysledek === null) {
        zobrazChybu();
        return;
    }

    zobrazHodnotu(vysledek);
    posledniOperace = null;
    posledniOperand = null;
    cekajNaHodnotu = false;
}

function vymazVse() {
    displej.textContent = "0";
    ulozenaHodnota = null;
    cekajiciOperace = null;
    posledniOperace = null;
    posledniOperand = null;
    cekajNaHodnotu = true;
}

function obsluzTlacitko(tlacitko) {
    const id = tlacitko.id;

    if (/^\d$/.test(tlacitko.textContent)) {
        vlozCislici(tlacitko.textContent);
        return;
    }

    if (["plus", "minus", "krat", "deleno", "modulo"].includes(id)) {
        zvolOperaci(id);
        return;
    }

    switch (id) {
        case "tecka":
            if (displej.textContent === "Chyba") {
                displej.textContent = "0";
            }
            if (cekajNaHodnotu) {
                displej.textContent = "0.";
                cekajNaHodnotu = false;
                if (cekajiciOperace === null) {
                    posledniOperace = null;
                    posledniOperand = null;
                }
            } else if (!displej.textContent.includes(".")) {
                displej.textContent += ".";
            }
            break;
        case "rovnase":
            spocitejVysledek();
            break;
        case "odmocnina":
        case "mocnina":
        case "prevracena-hodnota":
        case "plusminus":
            provedJednotkovouOperaci(id);
            break;
        case "smazat":
            if (displej.textContent === "Chyba" || cekajNaHodnotu) {
                displej.textContent = "0";
            } else {
                displej.textContent = displej.textContent.slice(0, -1);
                if (displej.textContent === "" || displej.textContent === "-") {
                    displej.textContent = "0";
                }
            }
            posledniOperace = null;
            posledniOperand = null;
            break;
        case "smazatradek":
            displej.textContent = "0";
            cekajNaHodnotu = true;
            posledniOperace = null;
            posledniOperand = null;
            break;
        case "smazatvse":
            vymazVse();
            break;
    }
}

document.querySelectorAll("button").forEach((tlacitko) => {
    tlacitko.addEventListener("click", () => obsluzTlacitko(tlacitko));
});
