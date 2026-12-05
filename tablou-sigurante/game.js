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
    grila.appendChild(creeazaSiguranta(sig));
  });
}

deseneazaTabloul();
