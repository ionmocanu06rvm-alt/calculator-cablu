// =========================================================
// TABLOUL DE SIGURANȚE AL MINȚII — codul jocului
// Regulile vin din reguli.js (REGULI_IMPLICITE), plus ce ai salvat în Setări.
// Cărțile vin din carti.js (CARTI).
// =========================================================

// Numele „sertarelor” din localStorage (memoria browserului)
const CHEIE_REGULI = "tablouSigurante.reguli";
const CHEIE_VAZUTE = "tablouSigurante.cartiVazute";
const CHEIE_ZILNIC = "tablouSigurante.provocareaZilei";

// Regulile folosite acum în joc (se încarcă la pornire, mai jos)
let REGULI = null;

// ---------- DATE: cele 7 siguranțe ----------
// Fiecare siguranță = o greșeală de gândire.
const SIGURANTE = [
  {
    id: 1,
    nume: "Corelație luată drept cauză",
    fraza: "De când au pus antena, mă doare capul.",
    reparatie: "Două lucruri apar împreună? Caută a treia cauză și cere un test."
  },
  {
    id: 2,
    nume: "Cherry-picking",
    fraza: "Uite trei cazuri care confirmă!",
    reparatie: "Cere toate datele, și pe cele care nu convin."
  },
  {
    id: 3,
    nume: "Argumentul autorității",
    fraza: "A zis un doctor pe YouTube.",
    reparatie: "Nu cine o spune, ci ce dovezi arată."
  },
  {
    id: 4,
    nume: "„Nu poate fi o coincidență”",
    fraza: "Prea multe se potrivesc, nu e întâmplător.",
    reparatie: "Printre milioane de evenimente, coincidențele sunt normale."
  },
  {
    id: 5,
    nume: "Raționament circular",
    fraza: "E adevărat, pentru că așa scrie în sursa care e adevărată.",
    reparatie: "Concluzia nu poate fi și dovada ei."
  },
  {
    id: 6,
    nume: "Mutarea țintei",
    fraza: "Bine, dar asta tot nu dovedește nimic…",
    reparatie: "Stabilește dinainte ce dovadă te-ar convinge."
  },
  {
    id: 7,
    nume: "Briciul lui Occam ignorat",
    fraza: "E un plan secret, cu mii de oameni care tac.",
    reparatie: "Explicația simplă câștigă până la proba contrarie."
  }
];

// ---------- TIPURILE DE CĂRȚI ----------
// foloseste: „sigurante” = răspunzi din tablou; „variante” = alegi o variantă de pe carte
// q0Activ: dacă butonul Q0 („Argument curat”) e un răspuns posibil
const TIPURI = {
  recunoaste: {
    eticheta: "Găsește greșeala",
    instructiune: "Apasă siguranța care sare. Dacă nu e nicio greșeală, apasă „Argument curat”.",
    foloseste: "sigurante",
    q0Activ: true
  },
  capcana: {
    // Arată la fel ca „recunoaste”, ca să nu se ghicească
    eticheta: "Găsește greșeala",
    instructiune: "Apasă siguranța care sare. Dacă nu e nicio greșeală, apasă „Argument curat”.",
    foloseste: "sigurante",
    q0Activ: true
  },
  dubla: {
    eticheta: "Două greșeli",
    instructiune: "Alege 2 siguranțe, apoi apasă „Verifică”.",
    foloseste: "sigurante",
    q0Activ: false
  },
  falsificare: {
    eticheta: "Testul falsificării",
    instructiune: "Ce dovadă ar arăta că teoria e greșită?",
    foloseste: "variante",
    q0Activ: false
  },
  repara: {
    eticheta: "Repară argumentul",
    instructiune: "Care variantă e mai solidă?",
    foloseste: "variante",
    q0Activ: false
  }
};

// ---------- ASPECT ȘI SETĂRI TEHNICE (nu sunt reguli de joc) ----------
const CURENT_NOMINAL = "16A";          // scris pe fiecare siguranță, doar decor
const PAS_CRONOMETRU_MS = 100;         // cât de des se actualizează cronometrul
const PRAG_TIMP_URGENT = 0.25;         // sub această parte din timp, bara devine roșie
const NUME_FISIER_EXPORT = "reguli-tablou-sigurante.json";
const PAUZA_ELIBERARE_MS = 1000;       // după cât timp eliberăm memoria fișierului exportat

// De la câte siguranțe sărite se schimbă culoarea și fraza contorului
const NIVELURI_CONTOR = [
  { dela: 0, clasa: "nivel-0", fraza: "Toate siguranțele sunt pornite. Gândirea curge normal." },
  { dela: 1, clasa: "nivel-1", fraza: "Au sărit câteva siguranțe. Verifică circuitul." },
  { dela: 3, clasa: "nivel-3", fraza: "Suprasarcină de idei! Multe greșeli prinse." }
];

// ---------- STAREA ----------
// Ce siguranțe au sărit (după id)
const stare = {
  sarite: new Set()
};

// Tot ce ține de jocul în desfășurare
const joc = {
  mod: "liber",           // liber = joc liber | zilnic = provocarea zilei
  provocareRepetata: false, // true = provocarea de azi a fost deja terminată (nu mai crește seria)
  faza: "start",          // start | intrebare | raspuns | final
  carti: [],              // cărțile alese pentru jocul acesta
  index: 0,               // la a câta carte suntem
  scor: 0,
  vieti: 0,
  corecte: 0,
  raspunse: 0,
  selectate: new Set(),   // siguranțele alese la o carte „dublă”
  mesajInceput: "",       // ex.: „Sunt doar 5 cărți active…”
  cronometru: null,       // ceasul care bate (setInterval)
  momentStart: 0          // când a început runda (în milisecunde)
};

// Scurtătură: găsește un element după id
function el(id) {
  return document.getElementById(id);
}

// =========================================================
// DESENAREA TABLOULUI
// =========================================================

// Creează butonul HTML pentru o siguranță
function creeazaSiguranta(sig) {
  const buton = document.createElement("button");
  buton.type = "button";
  buton.className = "siguranta";
  buton.dataset.id = sig.id;
  buton.setAttribute("aria-pressed", "false");

  buton.innerHTML = `
    <span class="sig-cap">
      <span class="sig-cod">C${sig.id} · ${CURENT_NOMINAL}</span>
      <span class="sig-stare">Pornit</span>
    </span>
    <span class="sig-slot" aria-hidden="true"><span class="sig-maneta"></span></span>
    <span class="sig-nume">${sig.nume}</span>
    <span class="sig-detalii">
      <span class="eticheta-mica">Sare când auzi</span>
      <span class="sig-fraza">„${sig.fraza}”</span>
      <span class="sig-linie"></span>
      <span class="sig-reparatie-bloc">
        <span class="eticheta-mica">Reparația</span>
        <span class="sig-reparatie">${sig.reparatie}</span>
      </span>
    </span>
  `;
  buton.addEventListener("click", function () {
    apasaSiguranta(sig.id);
  });
  return buton;
}

// Pune toate siguranțele în grilă, după Q0
function deseneazaTabloul() {
  const grila = el("grila");
  SIGURANTE.forEach(function (sig) {
    grila.appendChild(creeazaSiguranta(sig));
  });
}

function butonSiguranta(id) {
  return document.querySelector('.siguranta[data-id="' + id + '"]');
}

function esteActiva(id) {
  return REGULI.siguranteActive.includes(id);
}

// =========================================================
// ECRANE
// =========================================================

// Arată un singur ecran: "start", "setari" sau "joc"
function arataEcran(nume) {
  el("ecran-start").hidden = nume !== "start";
  el("ecran-setari").hidden = nume !== "setari";
  el("zona-joc").hidden = nume !== "joc";
  el("butoane-antet").hidden = nume !== "joc";

  if (nume !== "joc") {
    opresteCronometru();
    joc.faza = "start";
  }
  if (nume === "start") {
    pregatesteStart();
  }
  window.scrollTo(0, 0);
}

function pregatesteStart() {
  const numar = cartiActive().length;
  el("buton-start-joc").disabled = numar === 0;
  let text = numar === 0
    ? "Nu există nicio carte activă. Verifică regulile (siguranțe active, doar verificate)."
    : "Cărți active: " + numar + ". Runde pe joc: " + Math.min(REGULI.numarRunde, numar) + ".";
  if (Object.keys(citesteReguliSalvate()).length > 0) {
    text += " Folosești setări salvate (vezi „Setări reguli”).";
  }
  el("start-info").textContent = text;

  // Provocarea zilei
  const zilnic = citesteZilnic();
  const azi = ziDeAzi();
  const serie = serieCurenta(zilnic);
  const deRepetat = cartiActive().filter(function (c) {
    return zilnic.repetitii[c.id] && zilnic.repetitii[c.id].scadenta <= azi;
  }).length;

  el("zilnic-serie").textContent = "Serie: " + textZile(serie);
  el("buton-start-zilnic").disabled = numar === 0;
  el("zilnic-info").textContent = zilnic.ultimaZiFacuta === azi
    ? "Ai terminat provocarea de azi. O poți rejuca, dar seria crește doar mâine."
    : cuDe(Math.min(REGULI.cartiPeZi, numar)) + " cărți azi" +
      (deRepetat > 0 ? ", dintre care " + Math.min(deRepetat, REGULI.cartiPeZi) + " de repetat." : ".") +
      " Viețile nu contează.";
}

// „1 zi”, „2 zile”, „20 de zile”
function textZile(numar) {
  return numar === 1 ? "1 zi" : cuDe(numar) + " zile";
}

// =========================================================
// ALEGEREA CĂRȚILOR
// =========================================================

// O carte e activă dacă respectă regulile (verificată, siguranțe active)
function cartiActive() {
  return CARTI.filter(function (carte) {
    if (REGULI.doarVerificate && !carte.verificat) return false;
    if (Array.isArray(carte.corect)) {
      return carte.corect.every(esteActiva);
    }
    return true;
  });
}

// Amestecă o listă (metoda Fisher–Yates)
function amesteca(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = lista[i];
    lista[i] = lista[j];
    lista[j] = temp;
  }
  return lista;
}

// localStorage: memoria browserului, păstrată și după reîncărcare
function citesteVazute() {
  try {
    return JSON.parse(localStorage.getItem(CHEIE_VAZUTE)) || [];
  } catch (eroare) {
    return [];
  }
}

function salveazaVazute(lista) {
  try {
    localStorage.setItem(CHEIE_VAZUTE, JSON.stringify(lista));
  } catch (eroare) {
    // Dacă browserul nu permite salvarea, jocul merge mai departe fără memorie
  }
}

function marcheazaVazuta(id) {
  const vazute = citesteVazute();
  if (!vazute.includes(id)) {
    vazute.push(id);
    salveazaVazute(vazute);
  }
}

// Întâi cărțile nevăzute, apoi (dacă nu ajung) cele văzute
function alegeCarti(active) {
  let vazute = citesteVazute();
  let nevazute = active.filter(function (c) { return !vazute.includes(c.id); });

  // Le-ai văzut pe toate: o luăm de la capăt
  if (nevazute.length === 0) {
    vazute = [];
    salveazaVazute(vazute);
    nevazute = active.slice();
  }
  const deja = active.filter(function (c) { return vazute.includes(c.id); });

  if (REGULI.ordineAleatoare) {
    amesteca(nevazute);
    amesteca(deja);
  }
  const numar = Math.min(REGULI.numarRunde, active.length);
  return nevazute.concat(deja).slice(0, numar);
}

// =========================================================
// PROVOCAREA ZILEI: zile, serie, repetiție spațiată
// =========================================================

// Data de azi, după ceasul telefonului, ca text: "2026-12-05"
function formatZi(data) {
  const luna = String(data.getMonth() + 1).padStart(2, "0");
  const zi = String(data.getDate()).padStart(2, "0");
  return data.getFullYear() + "-" + luna + "-" + zi;
}

function ziDeAzi() {
  return formatZi(new Date());
}

// Adună (sau scade) zile la o dată de forma "2026-12-05"
function adaugaZile(textZi, numar) {
  const parti = textZi.split("-").map(Number);
  return formatZi(new Date(parti[0], parti[1] - 1, parti[2] + numar));
}

// Ce ținem minte despre provocare:
// serie = câte zile la rând; ultimaZiFacuta = ultima zi terminată;
// repetitii = cărțile greșite și când revin; setAzi = cărțile alese azi
function citesteZilnic() {
  const gol = { serie: 0, ultimaZiFacuta: null, repetitii: {}, setAzi: null };
  try {
    const date = JSON.parse(localStorage.getItem(CHEIE_ZILNIC));
    return date && typeof date === "object" ? Object.assign(gol, date) : gol;
  } catch (eroare) {
    return gol;
  }
}

function salveazaZilnic(date) {
  try {
    localStorage.setItem(CHEIE_ZILNIC, JSON.stringify(date));
  } catch (eroare) {
    // fără memorie, provocarea merge, dar nu ține minte seria
  }
}

// Seria contează doar dacă ultima provocare a fost azi sau ieri
function serieCurenta(zilnic) {
  const azi = ziDeAzi();
  const valabila = zilnic.ultimaZiFacuta === azi || zilnic.ultimaZiFacuta === adaugaZile(azi, -1);
  return valabila ? zilnic.serie : 0;
}

// Amestecă tipurile: ia pe rând câte o carte din fiecare tip
function amestecaTipuri(lista) {
  const grupe = {};
  lista.forEach(function (carte) {
    if (!grupe[carte.tip]) grupe[carte.tip] = [];
    grupe[carte.tip].push(carte);
  });
  const tipuri = Object.keys(grupe);
  if (REGULI.ordineAleatoare) amesteca(tipuri);

  const rezultat = [];
  while (rezultat.length < lista.length) {
    tipuri.forEach(function (tip) {
      if (grupe[tip].length > 0) rezultat.push(grupe[tip].shift());
    });
  }
  return rezultat;
}

// Cărțile de azi: întâi cele de repetat, apoi cele nevăzute, apoi restul.
// Rămân aceleași toată ziua (dacă reîncarci pagina sau rejoci).
function alegeCartiZilnice(active) {
  const zilnic = citesteZilnic();
  const azi = ziDeAzi();

  if (zilnic.setAzi && zilnic.setAzi.zi === azi) {
    const pastrate = zilnic.setAzi.ids
      .map(function (id) { return active.find(function (c) { return c.id === id; }); })
      .filter(Boolean);
    if (pastrate.length > 0) return pastrate;
  }

  const numar = Math.min(REGULI.cartiPeZi, active.length);
  const deRepetat = active
    .filter(function (c) { return zilnic.repetitii[c.id] && zilnic.repetitii[c.id].scadenta <= azi; })
    .sort(function (a, b) { return zilnic.repetitii[a.id].scadenta < zilnic.repetitii[b.id].scadenta ? -1 : 1; });

  const vazute = citesteVazute();
  const restul = active.filter(function (c) { return !deRepetat.includes(c); });
  const nevazute = restul.filter(function (c) { return !vazute.includes(c.id); });
  const deja = restul.filter(function (c) { return vazute.includes(c.id); });
  if (REGULI.ordineAleatoare) {
    amesteca(nevazute);
    amesteca(deja);
  }

  let alese = deRepetat.concat(amestecaTipuri(nevazute), amestecaTipuri(deja)).slice(0, numar);
  if (REGULI.ordineAleatoare) amesteca(alese);

  zilnic.setAzi = { zi: azi, ids: alese.map(function (c) { return c.id; }) };
  salveazaZilnic(zilnic);
  return alese;
}

// Repetiția spațiată: o carte greșită revine după repetitieZile[0] zile;
// dacă o știi la repetare, revine după următorul interval; la final iese din listă.
function actualizeazaRepetitia(carte, corect) {
  if (joc.mod !== "zilnic" || joc.provocareRepetata) return;
  const zilnic = citesteZilnic();
  const azi = ziDeAzi();
  const intervale = REGULI.repetitieZile;
  const repetitie = zilnic.repetitii[carte.id];

  if (!corect) {
    zilnic.repetitii[carte.id] = { treapta: 0, scadenta: adaugaZile(azi, intervale[0]) };
  } else if (repetitie && repetitie.scadenta <= azi) {
    const treapta = repetitie.treapta + 1;
    if (treapta >= intervale.length) {
      delete zilnic.repetitii[carte.id]; // ai învățat-o
    } else {
      zilnic.repetitii[carte.id] = { treapta: treapta, scadenta: adaugaZile(azi, intervale[treapta]) };
    }
  }
  salveazaZilnic(zilnic);
}

// La finalul provocării: crește seria (o singură dată pe zi)
function inchieProvocarea() {
  const zilnic = citesteZilnic();
  const azi = ziDeAzi();
  if (!joc.provocareRepetata) {
    zilnic.serie = zilnic.ultimaZiFacuta === adaugaZile(azi, -1) ? zilnic.serie + 1 : 1;
    zilnic.ultimaZiFacuta = azi;
    salveazaZilnic(zilnic);
  }
  return serieCurenta(zilnic);
}

// =========================================================
// VERDICTUL
// =========================================================

// Primul prag atins, în ordinea din reguli (Dovedit, Probabil, ...); altfel „Fals”
function calculeazaVerdict(procent) {
  const praguri = REGULI.praguriVerdict;
  const nume = Object.keys(praguri).find(function (n) { return procent >= praguri[n]; });
  return nume || "Fals";
}

function arataVerdictul(verdict, procent) {
  el("bara-verdict").classList.add("are-verdict");
  document.querySelectorAll(".seg").forEach(function (seg) {
    seg.classList.toggle("ales", seg.dataset.verdict === verdict);
  });
  el("verdict-explicatie").textContent =
    "Verdictul tău: " + verdict + " (" + procent + "% răspunsuri corecte).";
}

function stergeVerdictul() {
  el("bara-verdict").classList.remove("are-verdict");
  document.querySelectorAll(".seg").forEach(function (seg) {
    seg.classList.remove("ales");
  });
  el("verdict-explicatie").textContent =
    "La final, bara arată verdictul tău, după procentul de răspunsuri corecte.";
}

// =========================================================
// DESFĂȘURAREA JOCULUI
// =========================================================

// mod: "liber" (joc liber) sau "zilnic" (provocarea zilei)
function jocNou(mod) {
  opresteCronometru();
  const active = cartiActive();
  if (active.length === 0) {
    arataEcran("start");
    return;
  }

  joc.mod = mod === "zilnic" ? "zilnic" : "liber";
  joc.provocareRepetata = joc.mod === "zilnic" && citesteZilnic().ultimaZiFacuta === ziDeAzi();
  stare.sarite.clear();
  stergeVerdictul();
  joc.carti = joc.mod === "zilnic" ? alegeCartiZilnice(active) : alegeCarti(active);
  joc.index = 0;
  joc.scor = 0;
  joc.vieti = REGULI.vieti;
  joc.corecte = 0;
  joc.raspunse = 0;
  const runde = joc.mod === "zilnic" ? REGULI.cartiPeZi : REGULI.numarRunde;
  joc.mesajInceput = runde > active.length
    ? "Sunt doar " + cuDe(active.length) + " cărți active, așa că jocul are " + cuDe(active.length) + " runde."
    : "";
  if (joc.provocareRepetata) {
    joc.mesajInceput = (joc.mesajInceput + " Rejoci provocarea de azi: seria nu crește.").trim();
  }

  el("rezultat").hidden = true;
  el("carte").hidden = false;
  arataEcran("joc");
  arataCarte();
}

// În română: „5 cărți”, dar „20 de cărți” (de la 20 în sus se adaugă „de”)
function cuDe(numar) {
  const rest = numar % 100;
  return (rest >= 20 || (numar >= 100 && rest === 0)) ? numar + " de" : String(numar);
}

function carteCurenta() {
  return joc.carti[joc.index];
}

function arataCarte() {
  const carte = carteCurenta();
  const tip = TIPURI[carte.tip];

  joc.faza = "intrebare";
  joc.selectate.clear();
  curataMarcaje();
  marcheazaVazuta(carte.id);

  el("carte-tip").textContent = tip.eticheta + " · Nivel " + carte.nivel + " · " + carte.domeniu;
  el("carte-text").textContent = carte.text;
  el("carte-instructiune").textContent = tip.instructiune;

  // Mesajul de început apare doar la prima carte
  el("carte-mesaj").hidden = !(joc.index === 0 && joc.mesajInceput);
  el("carte-mesaj").textContent = joc.mesajInceput;

  deseneazaVariante(carte);
  el("buton-verifica").hidden = carte.tip !== "dubla";
  el("buton-verifica").disabled = true;
  el("feedback").hidden = true;

  el("carte").classList.add("lipita");
  el("tablou").classList.toggle("inactiv", tip.foloseste !== "sigurante");
  el("tablou").classList.toggle("ascunde-reparatia", !REGULI.arataReparatia);

  actualizeazaBara();
  actualizeazaEcranul();
  pornesteCronometru();
}

function deseneazaVariante(carte) {
  const cutie = el("variante");
  cutie.innerHTML = "";
  cutie.hidden = !carte.variante;
  if (!carte.variante) return;

  carte.variante.forEach(function (varianta) {
    const buton = document.createElement("button");
    buton.type = "button";
    buton.className = "varianta";
    buton.dataset.id = varianta.id;

    const litera = document.createElement("span");
    litera.className = "varianta-litera";
    litera.textContent = varianta.id;
    const text = document.createElement("span");
    text.textContent = varianta.text;

    buton.append(litera, text);
    buton.addEventListener("click", function () {
      alegeVarianta(varianta.id);
    });
    cutie.appendChild(buton);
  });
}

// Scoate marcajele rămase de la cartea anterioară
function curataMarcaje() {
  document.querySelectorAll(".siguranta, .q0").forEach(function (elem) {
    elem.classList.remove("selectat", "arata-corect", "clipeste");
  });
}

// =========================================================
// CRONOMETRUL
// =========================================================

function timpRamas() {
  const trecut = (Date.now() - joc.momentStart) / 1000;
  return Math.max(0, REGULI.timpPeRundaSecunde - trecut);
}

function pornesteCronometru() {
  opresteCronometru();
  const areTimp = REGULI.timpPeRundaSecunde > 0;
  el("cronometru").hidden = !areTimp;
  if (!areTimp) return;

  joc.momentStart = Date.now();
  actualizeazaCronometrul();
  joc.cronometru = setInterval(function () {
    actualizeazaCronometrul();
    if (timpRamas() <= 0) {
      finalizeaza("timp", {});
    }
  }, PAS_CRONOMETRU_MS);
}

function opresteCronometru() {
  clearInterval(joc.cronometru);
  joc.cronometru = null;
}

function actualizeazaCronometrul() {
  const ramas = timpRamas();
  const parte = ramas / REGULI.timpPeRundaSecunde;
  el("cronometru-umplere").style.width = (parte * 100) + "%";
  el("cronometru-text").textContent = Math.ceil(ramas) + " s";
  el("cronometru").classList.toggle("urgent", parte < PRAG_TIMP_URGENT);
}

// =========================================================
// RĂSPUNSURILE
// =========================================================

// Click pe o siguranță
function apasaSiguranta(id) {
  if (joc.faza !== "intrebare" || !esteActiva(id)) return;
  const carte = carteCurenta();
  if (TIPURI[carte.tip].foloseste !== "sigurante") return;

  // La „dublă” doar alegem; răspunsul vine la „Verifică”
  if (carte.tip === "dubla") {
    if (joc.selectate.has(id)) {
      joc.selectate.delete(id);
    } else if (joc.selectate.size < carte.corect.length) {
      joc.selectate.add(id);
    }
    el("buton-verifica").disabled = joc.selectate.size !== carte.corect.length;
    actualizeazaEcranul();
    return;
  }

  const bun = Array.isArray(carte.corect) && carte.corect.includes(id);
  finalizeaza(bun ? "corect" : "gresit", { apasate: [id] });
}

// Click pe Q0: „Argument curat” în timpul jocului, „Resetează tabloul” la final
function apasaQ0() {
  if (joc.faza === "final") {
    jocNou(joc.mod); // același mod de joc
    return;
  }
  if (joc.faza !== "intrebare") return;
  const carte = carteCurenta();
  if (!TIPURI[carte.tip].q0Activ) return;
  finalizeaza(carte.corect === "curat" ? "corect" : "gresit", { q0: true });
}

function verificaDubla() {
  if (joc.faza !== "intrebare") return;
  const carte = carteCurenta();
  const alese = Array.from(joc.selectate);
  const bune = alese.filter(function (id) { return carte.corect.includes(id); }).length;

  let rezultat = "gresit";
  if (bune === carte.corect.length) rezultat = "corect";
  else if (bune > 0) rezultat = "partial";
  finalizeaza(rezultat, { apasate: alese });
}

function alegeVarianta(litera) {
  if (joc.faza !== "intrebare") return;
  const carte = carteCurenta();
  finalizeaza(litera === carte.corect ? "corect" : "gresit", { varianta: litera });
}

function calculeazaBonus() {
  if (!REGULI.bonusViteza || REGULI.timpPeRundaSecunde <= 0) return 0;
  const parte = timpRamas() / REGULI.timpPeRundaSecunde;
  return Math.round(REGULI.bonusVitezaMaxim * parte);
}

// Încheie runda: puncte, vieți, manete, explicație
// rezultat: "corect" | "partial" | "gresit" | "timp"
function finalizeaza(rezultat, detalii) {
  if (joc.faza !== "intrebare") return;
  const bonus = rezultat === "corect" ? calculeazaBonus() : 0;
  opresteCronometru();
  joc.faza = "raspuns";

  const carte = carteCurenta();
  const corecteSig = Array.isArray(carte.corect) ? carte.corect : [];
  const apasate = detalii.apasate || [];

  // Puncte și vieți
  let puncte;
  if (rezultat === "corect") {
    puncte = REGULI.puncteCorect + bonus;
    joc.corecte++;
  } else if (rezultat === "partial") {
    puncte = Math.round(REGULI.puncteCorect * REGULI.procentDublaPartiala / 100);
  } else {
    puncte = REGULI.puncteGresit;
  }
  joc.scor += puncte;
  joc.raspunse++;
  if (rezultat !== "corect" && areVieti()) {
    joc.vieti--;
  }
  actualizeazaRepetitia(carte, rezultat === "corect");

  // Siguranțele bune sar, cele greșite clipesc
  apasate.forEach(function (id) {
    if (corecteSig.includes(id)) {
      stare.sarite.add(id);
    } else {
      clipeste(butonSiguranta(id));
    }
  });
  if (detalii.q0 && rezultat !== "corect") {
    clipeste(el("q0"));
  }

  // Arătăm răspunsul corect, dacă n-a fost găsit
  if (rezultat !== "corect") {
    corecteSig.forEach(function (id) {
      if (!apasate.includes(id)) butonSiguranta(id).classList.add("arata-corect");
    });
    if (carte.corect === "curat") el("q0").classList.add("arata-corect");
  }

  // Variantele: verde cea corectă, roșu cea aleasă greșit
  document.querySelectorAll(".varianta").forEach(function (buton) {
    buton.disabled = true;
    if (buton.dataset.id === carte.corect) buton.classList.add("corecta");
    else if (buton.dataset.id === detalii.varianta) buton.classList.add("gresita");
  });

  joc.selectate.clear();
  el("buton-verifica").hidden = true;
  arataExplicatia(rezultat, puncte);
  actualizeazaBara();
  actualizeazaEcranul();
}

// Pornește animația „clipește roșu de 2 ori”
function clipeste(elem) {
  elem.classList.remove("clipeste");
  void elem.offsetWidth; // trucul care repornește animația
  elem.classList.add("clipeste");
  elem.addEventListener("animationend", function () {
    elem.classList.remove("clipeste");
  }, { once: true });
}

function formatPuncte(puncte) {
  return puncte >= 0 ? "+" + puncte : "−" + Math.abs(puncte);
}

function textRaspunsCorect(carte) {
  if (carte.corect === "curat") return "Argument curat (nicio greșeală).";
  if (Array.isArray(carte.corect)) {
    return carte.corect.map(function (id) {
      const sig = SIGURANTE.find(function (s) { return s.id === id; });
      return "C" + id + " · " + sig.nume;
    }).join(" și ") + ".";
  }
  return "varianta " + carte.corect + ".";
}

function arataExplicatia(rezultat, puncte) {
  const carte = carteCurenta();
  const titluri = {
    corect: "Corect!",
    partial: "Pe jumătate",
    gresit: "Greșit",
    timp: "Timpul a expirat"
  };

  el("feedback").className = "feedback feedback-" + rezultat;
  el("feedback-titlu").textContent = titluri[rezultat] + " " + formatPuncte(puncte);
  el("feedback-explicatie").textContent = carte.explicatie;
  el("feedback-raspuns").textContent = "Răspunsul corect: " + textRaspunsCorect(carte);

  // Fraza tipică și reparația siguranțelor corecte (utile mai ales pe telefon)
  const cutie = el("feedback-sigurante");
  cutie.innerHTML = "";
  if (Array.isArray(carte.corect)) {
    carte.corect.forEach(function (id) {
      const sig = SIGURANTE.find(function (s) { return s.id === id; });
      const bloc = document.createElement("div");
      bloc.className = "feedback-sig";
      bloc.innerHTML =
        '<p class="eticheta-mica"></p><p class="sig-fraza"></p>' +
        '<p class="eticheta-mica">Reparația</p><p class="feedback-reparatie"></p>';
      bloc.children[0].textContent = "C" + sig.id + " · Sare când auzi";
      bloc.children[1].textContent = "„" + sig.fraza + "”";
      bloc.children[3].textContent = sig.reparatie;
      cutie.appendChild(bloc);
    });
  }

  el("buton-urmatoarea").textContent = esteUltimaRunda() ? "Vezi rezultatul" : "Următoarea";
  el("feedback").hidden = false;
  el("tablou").classList.remove("ascunde-reparatia");

  // Cartea nu mai stă lipită, ca să poți citi explicația în voie
  el("carte").classList.remove("lipita");
  el("carte").scrollIntoView({ behavior: "smooth", block: "start" });
  el("buton-urmatoarea").focus({ preventScroll: true });
}

// Viețile contează doar în jocul liber și doar dacă regula nu e 0 (nelimitate)
function areVieti() {
  return joc.mod === "liber" && REGULI.vieti > 0;
}

function esteUltimaRunda() {
  const faraVieti = areVieti() && joc.vieti <= 0;
  return faraVieti || joc.index >= joc.carti.length - 1;
}

function urmatoarea() {
  if (joc.faza !== "raspuns") return;
  if (esteUltimaRunda()) {
    terminaJocul();
    return;
  }
  joc.index++;
  arataCarte();
  el("carte").scrollIntoView({ behavior: "smooth", block: "start" });
}

function terminaJocul() {
  opresteCronometru();
  joc.faza = "final";
  curataMarcaje();

  const faraVieti = areVieti() && joc.vieti <= 0;
  const procent = joc.raspunse > 0 ? Math.round(joc.corecte / joc.raspunse * 100) : 0;
  const verdict = calculeazaVerdict(procent);

  if (joc.mod === "zilnic") {
    const serie = inchieProvocarea();
    el("rezultat-titlu").textContent = "Provocarea zilei: gata";
    el("rezultat-motiv").textContent = (joc.provocareRepetata
      ? "Ai rejucat provocarea de azi. "
      : "Ai terminat provocarea de azi. ") + "Serie: " + textZile(serie) + " la rând.";
  } else {
    el("rezultat-titlu").textContent = "Joc terminat";
    el("rezultat-motiv").textContent = faraVieti
      ? "Ai rămas fără vieți."
      : "Ai terminat toate rundele.";
  }
  el("rezultat-verdict").textContent = "Verdict: " + verdict;
  arataVerdictul(verdict, procent);
  el("rezultat-scor").textContent = joc.scor;
  el("rezultat-procent").textContent = procent + "%";
  el("rezultat-corecte").textContent = joc.corecte + "/" + joc.raspunse;

  el("carte").hidden = true;
  el("rezultat").hidden = false;
  el("tablou").classList.remove("inactiv", "ascunde-reparatia");
  actualizeazaEcranul();
  el("rezultat").scrollIntoView({ behavior: "smooth", block: "start" });
}

// =========================================================
// AFIȘARE
// =========================================================

// Bara de sus a cărții: runda, scorul, viețile
function actualizeazaBara() {
  el("info-runda").textContent = "Runda " + (joc.index + 1) + "/" + joc.carti.length;
  el("info-scor").textContent = "Scor " + joc.scor;
  if (joc.mod === "zilnic") {
    el("info-vieti").textContent = "Provocarea zilei";
  } else {
    el("info-vieti").textContent = areVieti()
      ? "Vieți " + joc.vieti + "/" + REGULI.vieti
      : "Vieți nelimitate";
  }
}

// Manetele, selecțiile, Q0 și contorul
function actualizeazaEcranul() {
  document.querySelectorAll(".siguranta").forEach(function (buton) {
    const id = Number(buton.dataset.id);
    const activa = esteActiva(id);
    const sarita = stare.sarite.has(id);
    const aleasa = joc.selectate.has(id);

    buton.disabled = !activa;
    buton.classList.toggle("dezactivat", !activa);
    buton.classList.toggle("sarit", sarita);
    buton.classList.toggle("selectat", aleasa);
    buton.setAttribute("aria-pressed", String(sarita || aleasa));

    let eticheta = sarita ? "Sărit" : "Pornit";
    if (aleasa) eticheta = "Ales";
    if (!activa) eticheta = "Oprit";
    buton.querySelector(".sig-stare").textContent = eticheta;
  });
  actualizeazaQ0();
  actualizeazaContorul();
}

function actualizeazaQ0() {
  const buton = el("buton-reset");
  if (joc.faza === "final") {
    buton.textContent = "Resetează tabloul";
    buton.disabled = false;
    return;
  }
  buton.textContent = "Argument curat";
  const carte = carteCurenta();
  buton.disabled = !(joc.faza === "intrebare" && carte && TIPURI[carte.tip].q0Activ);
}

function actualizeazaContorul() {
  const numar = stare.sarite.size;
  const elNumar = el("contor-numar");

  // Alegem ultimul nivel atins (ex.: 2 sărite → nivelul „dela: 1”)
  let nivel = NIVELURI_CONTOR[0];
  NIVELURI_CONTOR.forEach(function (n) {
    if (numar >= n.dela) nivel = n;
  });

  elNumar.textContent = numar + "/" + SIGURANTE.length;
  NIVELURI_CONTOR.forEach(function (n) {
    elNumar.classList.remove(n.clasa);
  });
  elNumar.classList.add(nivel.clasa);
  el("contor-stare").textContent = nivel.fraza;
}

// =========================================================
// REGULILE: încărcare, verificare, salvare
// =========================================================

// Copie independentă a unui obiect (ca să nu stricăm originalul)
function copie(obiect) {
  return JSON.parse(JSON.stringify(obiect));
}

function limiteaza(numar, min, max) {
  return Math.min(max, Math.max(min, numar));
}

function citesteReguliSalvate() {
  try {
    const salvate = JSON.parse(localStorage.getItem(CHEIE_REGULI));
    return salvate && typeof salvate === "object" ? salvate : {};
  } catch (eroare) {
    return {};
  }
}

// Verifică și corectează un set de reguli (din formular, din fișier sau din memorie).
// Întoarce { reguli, probleme }; „probleme” e o listă de texte pentru utilizator.
function verificaReguli(propuse) {
  const reguli = copie(REGULI_IMPLICITE);
  const probleme = [];

  CAMPURI_SETARI.forEach(function (camp) {
    const cheie = camp.cheie;
    if (!(cheie in propuse)) return;
    const valoare = propuse[cheie];
    const implicit = REGULI_IMPLICITE[cheie];

    if (camp.tip === "numar") {
      const numar = Math.round(Number(valoare));
      if (valoare === "" || !Number.isFinite(numar)) {
        probleme.push(camp.eticheta + ": nu e un număr, am pus " + implicit + ".");
        return;
      }
      reguli[cheie] = limiteaza(numar, camp.min, camp.max);
      if (reguli[cheie] !== numar) {
        probleme.push(camp.eticheta + ": trebuie între " + camp.min + " și " + camp.max + ", am pus " + reguli[cheie] + ".");
      }
    } else if (camp.tip === "bifa") {
      reguli[cheie] = typeof valoare === "boolean" ? valoare : implicit;
    } else if (camp.tip === "sigurante") {
      const lista = Array.isArray(valoare) ? valoare.map(Number) : [];
      const bune = SIGURANTE.map(function (s) { return s.id; }).filter(function (id) {
        return lista.includes(id);
      });
      if (bune.length === 0) {
        probleme.push("Trebuie să rămână activă cel puțin o siguranță.");
        return;
      }
      reguli[cheie] = bune;
    } else if (camp.tip === "listaNumere") {
      const lista = (Array.isArray(valoare) ? valoare : String(valoare).split(","))
        .map(function (x) { return Math.round(Number(String(x).trim())); })
        .filter(function (x) { return Number.isFinite(x) && x >= camp.min && x <= camp.max; });
      const unice = Array.from(new Set(lista)).sort(function (a, b) { return a - b; });
      if (unice.length === 0) {
        probleme.push(camp.eticheta + ": scrie numere despărțite prin virgulă, ex. 1, 3, 7.");
        return;
      }
      reguli[cheie] = unice;
    } else if (camp.tip === "praguri") {
      const praguri = copie(implicit);
      Object.keys(implicit).forEach(function (nume) {
        const numar = Math.round(Number(valoare && valoare[nume]));
        if (Number.isFinite(numar)) praguri[nume] = limiteaza(numar, camp.min, camp.max);
      });
      const valori = Object.keys(implicit).map(function (nume) { return praguri[nume]; });
      const descrescator = valori.every(function (v, i) { return i === 0 || v < valori[i - 1]; });
      if (!descrescator) {
        probleme.push("Pragurile verdictului trebuie să scadă: Dovedit > Probabil > Neclar > Improbabil.");
        return;
      }
      reguli[cheie] = praguri;
    }
  });

  return { reguli: reguli, probleme: probleme };
}

// La pornire: regulile din reguli.js + ce ai salvat în Setări
function incarcaReguli() {
  REGULI = verificaReguli(citesteReguliSalvate()).reguli;
}

// Salvăm doar regulile diferite de cele din reguli.js.
// Așa, dacă schimbi altă regulă în reguli.js, schimbarea se vede.
function salveazaReguli(reguli) {
  const diferite = {};
  Object.keys(REGULI_IMPLICITE).forEach(function (cheie) {
    if (JSON.stringify(reguli[cheie]) !== JSON.stringify(REGULI_IMPLICITE[cheie])) {
      diferite[cheie] = reguli[cheie];
    }
  });
  try {
    if (Object.keys(diferite).length === 0) {
      localStorage.removeItem(CHEIE_REGULI);
    } else {
      localStorage.setItem(CHEIE_REGULI, JSON.stringify(diferite));
    }
    return true;
  } catch (eroare) {
    return false;
  }
}

// =========================================================
// ECRANUL DE SETĂRI
// =========================================================

// Construiește câmpurile formularului după CAMPURI_SETARI (din reguli.js)
function construiesteFormular() {
  const formular = el("formular-setari");
  formular.innerHTML = "";
  const grupuri = {};

  CAMPURI_SETARI.forEach(function (camp) {
    if (!grupuri[camp.grup]) {
      const fieldset = document.createElement("fieldset");
      const legend = document.createElement("legend");
      legend.textContent = camp.grup;
      const campuri = document.createElement("div");
      campuri.className = "campuri";
      fieldset.append(legend, campuri);
      formular.appendChild(fieldset);
      grupuri[camp.grup] = campuri;
    }
    grupuri[camp.grup].appendChild(creeazaCamp(camp));
  });
}

function creeazaCamp(camp) {
  const id = "regula-" + camp.cheie;
  const cutie = document.createElement("div");
  cutie.className = "camp";

  if (camp.tip === "numar" || camp.tip === "listaNumere") {
    const eticheta = document.createElement("label");
    eticheta.className = "camp-titlu";
    eticheta.htmlFor = id;
    eticheta.textContent = camp.eticheta;
    const input = document.createElement("input");
    input.id = id;
    if (camp.tip === "numar") {
      input.type = "number";
      input.inputMode = "numeric";
      input.min = camp.min;
      input.max = camp.max;
      input.step = 1;
    } else {
      input.type = "text";
      input.inputMode = "numeric";
      input.placeholder = "ex. 1, 3, 7";
    }
    const ajutor = document.createElement("span");
    ajutor.className = "camp-ajutor";
    ajutor.textContent = camp.tip === "numar"
      ? "Între " + camp.min + " și " + camp.max
      : "Numere despărțite prin virgulă";
    cutie.append(eticheta, input, ajutor);
  } else if (camp.tip === "bifa") {
    cutie.appendChild(creeazaBifa(id, camp.eticheta));
  } else if (camp.tip === "sigurante") {
    const titlu = document.createElement("span");
    titlu.className = "camp-titlu";
    titlu.textContent = camp.eticheta;
    const grup = document.createElement("div");
    grup.className = "grup-bife";
    SIGURANTE.forEach(function (sig) {
      grup.appendChild(creeazaBifa(id + "-" + sig.id, "C" + sig.id + " · " + sig.nume));
    });
    cutie.append(titlu, grup);
  } else if (camp.tip === "praguri") {
    const titlu = document.createElement("span");
    titlu.className = "camp-titlu";
    titlu.textContent = camp.eticheta;
    const grup = document.createElement("div");
    grup.className = "grup-praguri";
    Object.keys(REGULI_IMPLICITE[camp.cheie]).forEach(function (nume) {
      const bucata = document.createElement("div");
      bucata.className = "camp";
      const eticheta = document.createElement("label");
      eticheta.htmlFor = id + "-" + nume;
      eticheta.className = "camp-ajutor";
      eticheta.textContent = nume + " de la";
      const input = document.createElement("input");
      input.type = "number";
      input.inputMode = "numeric";
      input.id = id + "-" + nume;
      input.min = camp.min;
      input.max = camp.max;
      bucata.append(eticheta, input);
      grup.appendChild(bucata);
    });
    const ajutor = document.createElement("span");
    ajutor.className = "camp-ajutor";
    ajutor.textContent = "Sub ultimul prag, verdictul e „Fals”.";
    cutie.append(titlu, grup, ajutor);
  }
  return cutie;
}

function creeazaBifa(id, text) {
  const eticheta = document.createElement("label");
  eticheta.className = "bifa";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = id;
  const span = document.createElement("span");
  span.textContent = text;
  eticheta.append(input, span);
  return eticheta;
}

// Pune valorile unor reguli în câmpuri
function completeazaFormular(reguli) {
  CAMPURI_SETARI.forEach(function (camp) {
    const id = "regula-" + camp.cheie;
    const valoare = reguli[camp.cheie];
    if (camp.tip === "numar") {
      el(id).value = valoare;
    } else if (camp.tip === "listaNumere") {
      el(id).value = valoare.join(", ");
    } else if (camp.tip === "bifa") {
      el(id).checked = valoare;
    } else if (camp.tip === "sigurante") {
      SIGURANTE.forEach(function (sig) {
        el(id + "-" + sig.id).checked = valoare.includes(sig.id);
      });
    } else if (camp.tip === "praguri") {
      Object.keys(valoare).forEach(function (nume) {
        el(id + "-" + nume).value = valoare[nume];
      });
    }
  });
}

// Citește ce e scris acum în câmpuri
function citesteFormular() {
  const reguli = {};
  CAMPURI_SETARI.forEach(function (camp) {
    const id = "regula-" + camp.cheie;
    if (camp.tip === "numar" || camp.tip === "listaNumere") {
      reguli[camp.cheie] = el(id).value;
    } else if (camp.tip === "bifa") {
      reguli[camp.cheie] = el(id).checked;
    } else if (camp.tip === "sigurante") {
      reguli[camp.cheie] = SIGURANTE
        .filter(function (sig) { return el(id + "-" + sig.id).checked; })
        .map(function (sig) { return sig.id; });
    } else if (camp.tip === "praguri") {
      reguli[camp.cheie] = {};
      Object.keys(REGULI_IMPLICITE[camp.cheie]).forEach(function (nume) {
        reguli[camp.cheie][nume] = el(id + "-" + nume).value;
      });
    }
  });
  return reguli;
}

function arataMesajSetari(text, esteEroare) {
  const mesaj = el("setari-mesaj");
  mesaj.textContent = text;
  mesaj.classList.toggle("eroare", Boolean(esteEroare));
  mesaj.hidden = false;
}

function deschideSetari() {
  completeazaFormular(REGULI);
  el("setari-mesaj").hidden = true;
  arataEcran("setari");
}

function aplicaNivel(nume) {
  const formular = verificaReguli(citesteFormular()).reguli;
  completeazaFormular(Object.assign(formular, NIVELURI_DIFICULTATE[nume]));
  const titluri = { usor: "Ușor", normal: "Normal", greu: "Greu" };
  arataMesajSetari("Am completat regulile pentru nivelul " + titluri[nume] + ". Apasă „Salvează” ca să le folosești.");
}

function salveazaSetari() {
  const rezultat = verificaReguli(citesteFormular());
  if (rezultat.probleme.length > 0) {
    completeazaFormular(rezultat.reguli);
    arataMesajSetari("Nu am salvat. Verifică: " + rezultat.probleme.join(" "), true);
    return;
  }
  REGULI = rezultat.reguli;
  if (salveazaReguli(REGULI)) {
    arataMesajSetari("Salvat! Regulile noi se aplică de la următorul joc.");
  } else {
    arataMesajSetari("Regulile se aplică acum, dar browserul nu permite salvarea lor pentru data viitoare.", true);
  }
}

function revinoLaImplicite() {
  try {
    localStorage.removeItem(CHEIE_REGULI);
  } catch (eroare) {
    // nimic de făcut
  }
  REGULI = copie(REGULI_IMPLICITE);
  completeazaFormular(REGULI);
  arataMesajSetari("Am revenit la regulile din reguli.js.");
}

// Descarcă regulile într-un fișier .json
function exportaReguli() {
  const rezultat = verificaReguli(citesteFormular());
  const text = JSON.stringify(rezultat.reguli, null, 2);
  const legatura = document.createElement("a");
  legatura.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  legatura.download = NUME_FISIER_EXPORT;
  document.body.appendChild(legatura);
  legatura.click();
  legatura.remove();
  // Eliberăm memoria puțin mai târziu, după ce a pornit descărcarea
  setTimeout(function () { URL.revokeObjectURL(legatura.href); }, PAUZA_ELIBERARE_MS);
  arataMesajSetari("Am descărcat fișierul " + NUME_FISIER_EXPORT + ".");
}

// Citește un fișier .json ales de tine și pune regulile în formular
function importaReguli(fisier) {
  const cititor = new FileReader();
  cititor.onload = function () {
    let date;
    try {
      date = JSON.parse(cititor.result);
    } catch (eroare) {
      arataMesajSetari("Fișierul nu e un JSON valid.", true);
      return;
    }
    if (!date || typeof date !== "object" || Array.isArray(date)) {
      arataMesajSetari("Fișierul nu conține reguli.", true);
      return;
    }
    const rezultat = verificaReguli(date);
    completeazaFormular(rezultat.reguli);
    let text = "Am încărcat regulile din fișier. Apasă „Salvează” ca să le folosești.";
    if (rezultat.probleme.length > 0) {
      text += " Am corectat: " + rezultat.probleme.join(" ");
    }
    arataMesajSetari(text, rezultat.probleme.length > 0);
  };
  cititor.readAsText(fisier);
}

function uitaCartileVazute() {
  salveazaVazute([]);
  arataMesajSetari("Gata, jocul a uitat ce cărți ai văzut. O iei de la capăt.");
}

// =========================================================
// PORNIRE
// =========================================================
incarcaReguli();
construiesteFormular();
deseneazaTabloul();

el("buton-reset").addEventListener("click", apasaQ0);
el("buton-verifica").addEventListener("click", verificaDubla);
el("buton-urmatoarea").addEventListener("click", urmatoarea);
el("buton-start-joc").addEventListener("click", function () { jocNou("liber"); });
el("buton-start-zilnic").addEventListener("click", function () { jocNou("zilnic"); });
el("buton-start-setari").addEventListener("click", deschideSetari);
el("buton-setari-inapoi").addEventListener("click", function () { arataEcran("start"); });
el("buton-salveaza").addEventListener("click", salveazaSetari);
el("buton-implicite").addEventListener("click", revinoLaImplicite);
el("buton-exporta").addEventListener("click", exportaReguli);
el("buton-importa").addEventListener("click", function () { el("fisier-import").click(); });
el("buton-uita").addEventListener("click", uitaCartileVazute);
el("fisier-import").addEventListener("change", function () {
  if (this.files.length > 0) importaReguli(this.files[0]);
  this.value = ""; // ca să poți importa din nou același fișier
});
document.querySelectorAll("[data-nivel]").forEach(function (buton) {
  buton.addEventListener("click", function () { aplicaNivel(buton.dataset.nivel); });
});
el("formular-setari").addEventListener("submit", function (e) {
  e.preventDefault(); // Enter într-un câmp nu reîncarcă pagina
  salveazaSetari();
});
el("buton-joc-nou").addEventListener("click", function () { jocNou("liber"); });
el("buton-meniu").addEventListener("click", function () { arataEcran("start"); });
el("rezultat-joc-nou").addEventListener("click", function () { jocNou("liber"); });
el("rezultat-meniu").addEventListener("click", function () { arataEcran("start"); });

actualizeazaEcranul();
arataEcran("start");
