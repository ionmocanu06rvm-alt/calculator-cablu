// =========================================================
// REGULILE JOCULUI
//
// Aici schimbi cum se joacă, fără să atingi codul jocului.
// Schimbi un număr, salvezi fișierul și reîncarci pagina (F5).
//
// Atenție: dacă ai salvat setări din ecranul „Setări reguli”,
// acelea au prioritate pentru regulile pe care le-ai modificat acolo.
// Butonul „Revino la implicite” te întoarce la valorile de aici.
// =========================================================

const REGULI_IMPLICITE = {
  // Câte cărți are un joc liber
  numarRunde: 10,

  // Câte vieți ai la început (0 = vieți nelimitate)
  vieti: 3,

  // Câte secunde ai pentru fiecare carte (0 = fără limită de timp)
  timpPeRundaSecunde: 20,

  // Puncte pentru un răspuns corect
  puncteCorect: 10,

  // Puncte pentru un răspuns greșit sau pentru timp expirat (număr negativ = pierzi puncte)
  puncteGresit: -5,

  // true = primești puncte în plus dacă răspunzi repede (merge doar cu limită de timp)
  bonusViteza: true,

  // Bonusul cel mai mare, pentru un răspuns dat imediat; scade pe măsură ce trece timpul
  bonusVitezaMaxim: 5,

  // La o carte cu două greșeli: cât la sută din puncte primești dacă găsești doar una
  procentDublaPartiala: 50,

  // Siguranțele care se pot apăsa (1–7); celelalte apar gri, iar cărțile lor nu apar în joc
  siguranteActive: [1, 2, 3, 4, 5, 6, 7],

  // true = cărțile vin în ordine amestecată; false = în ordinea din carti.js
  ordineAleatoare: true,

  // true = reparația se vede pe siguranțe; false = mod greu, reparația apare doar după răspuns
  arataReparatia: true,

  // true = jocul folosește doar cărțile cu "verificat": true din carti.js
  doarVerificate: false,

  // Provocarea zilei: câte cărți primești în fiecare zi
  cartiPeZi: 5,

  // Provocarea zilei: după câte zile revine o carte greșită (prima dată, a doua oară, a treia oară)
  repetitieZile: [1, 3, 7],

  // Verdictul final, după procentul de răspunsuri corecte.
  // Ex.: de la 90% în sus = „Dovedit”. Sub ultimul prag (30%) = „Fals”.
  praguriVerdict: { Dovedit: 90, Probabil: 70, Neclar: 50, Improbabil: 30 }
};

// =========================================================
// NIVELURILE DE DIFICULTATE
// Butoanele „Ușor”, „Normal” și „Greu” din Setări completează aceste reguli deodată.
// =========================================================
const NIVELURI_DIFICULTATE = {
  usor: {
    vieti: 5,
    timpPeRundaSecunde: 30,
    puncteGresit: -2,
    bonusViteza: false,
    arataReparatia: true
  },
  normal: {
    vieti: 3,
    timpPeRundaSecunde: 20,
    puncteGresit: -5,
    bonusViteza: true,
    arataReparatia: true
  },
  greu: {
    vieti: 1,
    timpPeRundaSecunde: 10,
    puncteGresit: -10,
    bonusViteza: true,
    arataReparatia: false
  }
};

// =========================================================
// CUM APAR REGULILE ÎN ECRANUL „SETĂRI REGULI”
// eticheta = textul de lângă câmp; min / max = limitele permise
// tip: numar | bifa | sigurante | listaNumere | praguri
// =========================================================
const CAMPURI_SETARI = [
  { grup: "Jocul", cheie: "numarRunde", tip: "numar", eticheta: "Număr de runde", min: 1, max: 100 },
  { grup: "Jocul", cheie: "vieti", tip: "numar", eticheta: "Vieți (0 = nelimitate)", min: 0, max: 20 },
  { grup: "Jocul", cheie: "timpPeRundaSecunde", tip: "numar", eticheta: "Secunde pe rundă (0 = fără limită)", min: 0, max: 300 },
  { grup: "Jocul", cheie: "ordineAleatoare", tip: "bifa", eticheta: "Cărți în ordine aleatoare" },

  { grup: "Punctaj", cheie: "puncteCorect", tip: "numar", eticheta: "Puncte la răspuns corect", min: 0, max: 100 },
  { grup: "Punctaj", cheie: "puncteGresit", tip: "numar", eticheta: "Puncte la răspuns greșit", min: -100, max: 0 },
  { grup: "Punctaj", cheie: "bonusViteza", tip: "bifa", eticheta: "Bonus de viteză" },
  { grup: "Punctaj", cheie: "bonusVitezaMaxim", tip: "numar", eticheta: "Bonus maxim de viteză", min: 0, max: 100 },
  { grup: "Punctaj", cheie: "procentDublaPartiala", tip: "numar", eticheta: "% din puncte la „dublă” pe jumătate", min: 0, max: 100 },

  { grup: "Tabloul și cărțile", cheie: "siguranteActive", tip: "sigurante", eticheta: "Siguranțe active" },
  { grup: "Tabloul și cărțile", cheie: "arataReparatia", tip: "bifa", eticheta: "Arată reparația pe siguranțe (debifat = mod greu)" },
  { grup: "Tabloul și cărțile", cheie: "doarVerificate", tip: "bifa", eticheta: "Doar cărțile verificate" },

  { grup: "Provocarea zilei", cheie: "cartiPeZi", tip: "numar", eticheta: "Cărți pe zi", min: 1, max: 30 },
  { grup: "Provocarea zilei", cheie: "repetitieZile", tip: "listaNumere", eticheta: "Repetă o carte greșită după (zile)", min: 1, max: 365 },

  { grup: "Verdictul", cheie: "praguriVerdict", tip: "praguri", eticheta: "Praguri pentru verdict (% răspunsuri corecte)", min: 0, max: 100 }
];
