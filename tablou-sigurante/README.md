# Tabloul de siguranțe al minții

Un joc de browser despre gândire critică. Primești afirmații din viața de zi cu zi
și „declanșezi” siguranța care corespunde greșelii de gândire din afirmație.

Jocul e făcut doar cu HTML, CSS și JavaScript simplu: fără server, fără instalări.

## Cum pornești jocul

Dă dublu-click pe `index.html`. Se deschide în browser și merge și fără internet
(doar fonturile arată puțin altfel fără internet).

## Cum se joacă

Pe tablou sunt 7 siguranțe, una pentru fiecare greșeală de gândire:

| Siguranță | Greșeala |
|---|---|
| C1 | Corelație luată drept cauză |
| C2 | Cherry-picking |
| C3 | Argumentul autorității |
| C4 | „Nu poate fi o coincidență” |
| C5 | Raționament circular |
| C6 | Mutarea țintei |
| C7 | Briciul lui Occam ignorat |

Tipuri de cărți:

- **Găsește greșeala:** apeși siguranța potrivită. Dacă argumentul e corect, apeși **Argument curat** (butonul Q0).
- **Două greșeli:** alegi 2 siguranțe, apoi apeși **Verifică**.
- **Testul falsificării:** alegi dovada care ar arăta că teoria e greșită.
- **Repară argumentul:** alegi varianta mai solidă.

Moduri de joc:

- **Joc nou (joc liber):** un număr de runde, cu vieți. La final vezi scorul, procentul și verdictul.
- **Provocarea zilei:** câteva cărți pe zi, fără vieți. Dacă o termini în fiecare zi, crește seria.
  O carte greșită revine după 1, apoi 3, apoi 7 zile (repetiție spațiată).

## Cum schimb regulile

Ai două căi.

### 1. Din fișierul `reguli.js`

Deschide `reguli.js` cu un editor de text (Notepad, VS Code), schimbă un număr,
salvează și reîncarcă pagina (F5).

| Regula | Implicit | Ce face |
|---|---|---|
| `numarRunde` | `10` | Câte cărți are un joc liber |
| `vieti` | `3` | Câte vieți ai (0 = nelimitate) |
| `timpPeRundaSecunde` | `20` | Secunde pentru fiecare carte (0 = fără limită) |
| `puncteCorect` | `10` | Puncte la răspuns corect |
| `puncteGresit` | `-5` | Puncte la răspuns greșit sau timp expirat |
| `bonusViteza` | `true` | Puncte în plus dacă răspunzi repede |
| `bonusVitezaMaxim` | `5` | Bonusul cel mai mare (scade cu timpul) |
| `procentDublaPartiala` | `50` | La „două greșeli”: cât la sută din puncte primești dacă găsești doar una |
| `siguranteActive` | `[1,2,3,4,5,6,7]` | Siguranțele care se pot apăsa; celelalte apar gri |
| `ordineAleatoare` | `true` | Cărțile vin amestecate |
| `arataReparatia` | `true` | `false` = mod greu: reparația apare doar după răspuns |
| `doarVerificate` | `false` | `true` = doar cărțile cu `"verificat": true` |
| `cartiPeZi` | `5` | Câte cărți are provocarea zilei |
| `repetitieZile` | `[1, 3, 7]` | După câte zile revine o carte greșită |
| `praguriVerdict` | `{ Dovedit: 90, Probabil: 70, Neclar: 50, Improbabil: 30 }` | Procentele pentru verdict; sub 30 = Fals |

Tot în `reguli.js` găsești:

- `NIVELURI_DIFICULTATE`: ce schimbă butoanele **Ușor**, **Normal** și **Greu**;
- `CAMPURI_SETARI`: textul și limitele câmpurilor din ecranul de setări.

### 2. Din ecranul „Setări reguli”

Schimbi regulile direct în joc și apeși **Salvează**. Setările rămân și după ce închizi pagina
(sunt păstrate în *localStorage*, memoria browserului).

- **Ușor / Normal / Greu** completează mai multe reguli deodată (apoi apeși Salvează).
- **Revino la implicite** șterge setările salvate și te întoarce la `reguli.js`.
- **Exportă JSON** descarcă regulile într-un fișier; **Importă JSON** le încarcă înapoi.
- **Uită cărțile văzute** face ca jocul să-ți dea din nou cărțile de la început.

**Cine câștigă?** O regulă schimbată și salvată din Setări are prioritate față de `reguli.js`.
Regulile pe care nu le-ai schimbat în Setări vin mereu din `reguli.js`.
Când ai setări salvate, ecranul de start îți spune asta.

## Cum adaug o carte nouă

Cărțile sunt în `carti.js`, în lista `CARTI`. Ca să adaugi una:

1. Deschide `carti.js`.
2. Mergi la ultima carte din listă. După acolada ei de închidere `}` pune o virgulă.
3. Lipește modelul de mai jos și completează-l.
4. Salvează și reîncarcă pagina.

### Modelul

```js
  {
    "id": "rec-36",
    "tip": "recunoaste",
    "nivel": 2,
    "domeniu": "muncă și șantier",
    "text": "Toată echipa folosește șurubelnița asta de zece ani și n-a pățit nimic. E clar că e sigură la 400 V.",
    "corect": [2],
    "explicatie": "Zece ani fără probleme nu arată ce se întâmplă la tensiuni mari. Contează testele și marcajul sculei, nu cazurile fericite.",
    "verificat": false
  }
```

### Ce pui în fiecare câmp

| Câmp | Ce scrii |
|---|---|
| `id` | Un nume unic, ex. `rec-36`, `cap-11`, `dub-11`, `fal-11`, `rep-06` |
| `tip` | `recunoaste`, `capcana`, `dubla`, `falsificare` sau `repara` |
| `nivel` | `1` = evident, `2` = ascuns, `3` = sună rezonabil |
| `domeniu` | sănătate, bani și investiții, pariuri, reclame și cursuri, știri, muncă și șantier, relații, tehnologie și AI |
| `text` | Afirmația, maximum 25 de cuvinte |
| `variante` | **Doar** la `falsificare` (3 variante) și `repara` (2 variante) |
| `corect` | Depinde de tip (vezi mai jos) |
| `explicatie` | Maximum 2 propoziții |
| `verificat` | `false` până o verifici, apoi `true` |
| `nesigur` | Opțional: o notă dacă răspunsul poate fi discutabil |

Ce pui la `corect`:

- `recunoaste`: numărul siguranței, între paranteze drepte, ex. `[3]`
- `dubla`: cele două siguranțe, ex. `[1, 6]`
- `capcana` (argument corect): `"curat"`
- `falsificare` și `repara`: litera variantei corecte, ex. `"B"`

Exemplu de carte cu variante:

```js
  {
    "id": "fal-11", "tip": "falsificare", "nivel": 2, "domeniu": "tehnologie și AI",
    "text": "Teoria: încărcătorul nou îmi strică bateria.",
    "variante": [
      { "id": "A", "text": "Bateria s-a uzat la fel de repede și cu încărcătorul vechi." },
      { "id": "B", "text": "Încărcătorul nou se încălzește puțin." },
      { "id": "C", "text": "Un prieten zice că și lui i s-a stricat bateria." }
    ],
    "corect": "A",
    "explicatie": "Dacă bateria se uzează la fel și cu încărcătorul vechi, teoria cade. Celelalte variante nu testează nimic.",
    "verificat": false
  }
```

### Reguli de scriere

- Numele câmpurilor stau între ghilimele drepte: `"text"`.
- În texte folosește ghilimelele românești „ ”, nu ghilimele drepte.
- După ultima carte din listă **nu** pui virgulă.
- Fără oameni sau firme reale, fără să iei partea vreunei tabere politice,
  fără sfaturi medicale sau financiare prezentate ca adevăr.

Dacă ai greșit ceva (o virgulă lipsă, de exemplu), jocul nu mai pornește.
Apasă F12 → **Console**: eroarea arată fișierul și rândul.

### Verificarea cărților

`verificare-carti.md` e un tabel cu toate cărțile, ca să le verifici una câte una.
Ca să-l refaci după ce ai adăugat sau ai schimbat cărți, deschide PowerShell în folderul jocului și scrie:

```powershell
powershell -ExecutionPolicy Bypass -File unelte\genereaza-verificare.ps1
```

Când o carte e bună, pune `"verificat": true`. După ce le-ai verificat pe toate,
poți pune `doarVerificate: true` în `reguli.js`.

## Cum testez pe telefon, din calculator

1. Deschide jocul în Chrome și apasă **F12**.
2. Apasă iconița cu telefon și tabletă (sau **Ctrl+Shift+M**).
3. Sus, la **Dimensions**, alege **iPhone 12 Pro** sau un Android mic (ex. 360 px lățime).
4. Apasă **F5** ca să reîncarci pagina în modul telefon.

## Fișierele

| Fișier | Ce conține |
|---|---|
| `index.html` | Structura paginii |
| `style.css` | Culorile și aranjarea (întâi pentru telefon, apoi pentru ecrane mari) |
| `reguli.js` | Regulile jocului |
| `carti.js` | Cărțile (afirmațiile) |
| `game.js` | Codul jocului |
| `verificare-carti.md` | Tabelul pentru verificarea cărților (generat automat) |
| `unelte/genereaza-verificare.ps1` | Unealta care generează tabelul |

## Ce ține minte browserul (localStorage)

| Nume | Ce păstrează |
|---|---|
| `tablouSigurante.reguli` | Regulile salvate din Setări (doar cele schimbate) |
| `tablouSigurante.cartiVazute` | Cărțile văzute deja |
| `tablouSigurante.provocareaZilei` | Seria de zile, cărțile de repetat și cărțile de azi |

---

Critici ideea, nu omul. · Electrician de idei · Ionuț
