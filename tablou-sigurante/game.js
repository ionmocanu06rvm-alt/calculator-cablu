// =========================================================
// TABLOUL DE SIGURANȚE AL MINȚII — codul jocului
// Etapa 1: doar desenăm siguranțele pe tablou (fără joc încă).
// =========================================================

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

// Curentul nominal scris pe fiecare siguranță (doar decor)
const CURENT_NOMINAL = "16A";

// ---------- ASPECTUL CONTORULUI ----------
// De la câte siguranțe sărite se schimbă culoarea și fraza contorului.
// (Ține de aspect, nu de regulile jocului.)
const NIVELURI_CONTOR = [
  { dela: 0, clasa: "nivel-0", fraza: "Toate siguranțele sunt pornite. Gândirea curge normal." },
  { dela: 1, clasa: "nivel-1", fraza: "Au sărit câteva siguranțe. Verifică circuitul." },
  { dela: 3, clasa: "nivel-3", fraza: "Suprasarcină de idei! Multe greșeli prinse." }
];

// ---------- STAREA TABLOULUI ----------
// Aici ținem minte ce siguranțe au sărit (după id).
const stare = {
  sarite: new Set()
};

// ---------- DESENAREA ----------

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
      <span class="eticheta-mica">Reparația</span>
      <span class="sig-reparatie">${sig.reparatie}</span>
    </span>
  `;
  return buton;
}

// Pune toate siguranțele în grilă, după Q0
function deseneazaTabloul() {
  const grila = document.getElementById("grila");
  SIGURANTE.forEach(function (sig) {
    const buton = creeazaSiguranta(sig);
    buton.addEventListener("click", function () {
      comutaSiguranta(sig.id);
    });
    grila.appendChild(buton);
  });
}

// ---------- ACȚIUNI ----------

// Click pe o siguranță: dacă e pornită sare, dacă e sărită o pornim la loc
function comutaSiguranta(id) {
  if (stare.sarite.has(id)) {
    stare.sarite.delete(id);
  } else {
    stare.sarite.add(id);
  }
  actualizeazaEcranul();
}

// Q0: ridică toate manetele la loc
function reseteazaTabloul() {
  stare.sarite.clear();
  actualizeazaEcranul();
}

// ---------- AFIȘARE ----------

// Pune pe ecran starea curentă: manetele și contorul
function actualizeazaEcranul() {
  document.querySelectorAll(".siguranta").forEach(function (buton) {
    const id = Number(buton.dataset.id);
    const esteSarita = stare.sarite.has(id);
    buton.classList.toggle("sarit", esteSarita);
    buton.setAttribute("aria-pressed", String(esteSarita));
    buton.querySelector(".sig-stare").textContent = esteSarita ? "Sărit" : "Pornit";
  });
  actualizeazaContorul();
}

function actualizeazaContorul() {
  const numar = stare.sarite.size;
  const elNumar = document.getElementById("contor-numar");
  const elStare = document.getElementById("contor-stare");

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
  elStare.textContent = nivel.fraza;
}

// ---------- PORNIRE ----------
deseneazaTabloul();
document.getElementById("buton-reset").addEventListener("click", reseteazaTabloul);
actualizeazaEcranul();
