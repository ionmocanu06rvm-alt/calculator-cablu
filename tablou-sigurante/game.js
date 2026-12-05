// =========================================================
// TABLOUL DE SIGURANȚE AL MINȚII — codul jocului
// Etapa 3: jocul cu cărți, puncte, vieți și timp.
// =========================================================

// ---------- REGULI (provizoriu) ----------
// În Etapa 4 le mutăm în reguli.js și le poți schimba din ecranul de setări.
const REGULI = {
  numarRunde: 10,
  vieti: 3,                          // 0 = nelimitate
  timpPeRundaSecunde: 20,            // 0 = fără limită de timp
  puncteCorect: 10,
  puncteGresit: -5,
  bonusViteza: true,
  bonusVitezaMaxim: 5,               // bonusul întreg, dacă răspunzi imediat
  procentDublaPartiala: 50,          // cât primești la „dublă” cu o singură greșeală găsită
  siguranteActive: [1, 2, 3, 4, 5, 6, 7],
  ordineAleatoare: true,
  arataReparatia: true,              // false = mod greu
  doarVerificate: false              // true = doar cărțile cu „verificat: true”
};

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
const CHEIE_VAZUTE = "tablouSigurante.cartiVazute"; // numele „sertarului” din localStorage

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
  el("start-info").textContent = numar === 0
    ? "Nu există nicio carte activă. Verifică regulile (siguranțe active, doar verificate)."
    : "Cărți active: " + numar + ". Runde pe joc: " + Math.min(REGULI.numarRunde, numar) + ".";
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
// DESFĂȘURAREA JOCULUI
// =========================================================

function jocNou() {
  opresteCronometru();
  const active = cartiActive();
  if (active.length === 0) {
    arataEcran("start");
    return;
  }

  stare.sarite.clear();
  joc.carti = alegeCarti(active);
  joc.index = 0;
  joc.scor = 0;
  joc.vieti = REGULI.vieti;
  joc.corecte = 0;
  joc.raspunse = 0;
  joc.mesajInceput = REGULI.numarRunde > active.length
    ? "Sunt doar " + cuDe(active.length) + " cărți active, așa că jocul are " + cuDe(active.length) + " runde."
    : "";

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
    jocNou();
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
  if (rezultat !== "corect" && REGULI.vieti > 0) {
    joc.vieti--;
  }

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

function esteUltimaRunda() {
  const faraVieti = REGULI.vieti > 0 && joc.vieti <= 0;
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

  const faraVieti = REGULI.vieti > 0 && joc.vieti <= 0;
  const procent = joc.raspunse > 0 ? Math.round(joc.corecte / joc.raspunse * 100) : 0;

  el("rezultat-motiv").textContent = faraVieti
    ? "Ai rămas fără vieți."
    : "Ai terminat toate rundele.";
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
  el("info-vieti").textContent = REGULI.vieti > 0
    ? "Vieți " + joc.vieti + "/" + REGULI.vieti
    : "Vieți nelimitate";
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
// PORNIRE
// =========================================================
deseneazaTabloul();

el("buton-reset").addEventListener("click", apasaQ0);
el("buton-verifica").addEventListener("click", verificaDubla);
el("buton-urmatoarea").addEventListener("click", urmatoarea);
el("buton-start-joc").addEventListener("click", jocNou);
el("buton-start-setari").addEventListener("click", function () { arataEcran("setari"); });
el("buton-setari-inapoi").addEventListener("click", function () { arataEcran("start"); });
el("buton-joc-nou").addEventListener("click", jocNou);
el("buton-meniu").addEventListener("click", function () { arataEcran("start"); });
el("rezultat-joc-nou").addEventListener("click", jocNou);
el("rezultat-meniu").addEventListener("click", function () { arataEcran("start"); });

actualizeazaEcranul();
arataEcran("start");
