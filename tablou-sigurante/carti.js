// =========================================================
// CĂRȚILE (banca de întrebări)
//
// Fiecare carte are forma:
// {
//   "id": "rec-36",              → un nume unic (nu se repetă)
//   "tip": "recunoaste",         → recunoaste | capcana | dubla | falsificare | repara
//   "nivel": 1,                  → 1 = evident, 2 = ascuns, 3 = sună rezonabil
//   "domeniu": "sănătate",       → sănătate, bani și investiții, pariuri, reclame și cursuri,
//                                  știri, muncă și șantier, relații, tehnologie și AI
//   "text": "Afirmația...",      → max. 25 de cuvinte
//   "variante": [...],           → DOAR la falsificare și repara: [{ "id": "A", "text": "..." }, ...]
//   "corect": [3],               → recunoaste: [nr. siguranță]; dubla: [nr1, nr2];
//                                  capcana: "curat"; falsificare / repara: litera, ex. "B"
//   "explicatie": "...",         → max. 2 propoziții
//   "verificat": false,          → pui true după ce ai verificat cartea
//   "nesigur": "motiv"           → OPȚIONAL: notă că răspunsul poate fi discutabil
// }
//
// ATENȚIE la scriere (ca fișierul să poată fi citit și de unealta de verificare):
// - numele câmpurilor stau între ghilimele drepte: "text"
// - în texte folosește ghilimelele românești „ ”, nu ghilimele drepte
// - după ultima carte NU pui virgulă
// - nu scrie comentarii în interiorul listei
// =========================================================

const CARTI = [
  {
    "id": "rec-01", "tip": "recunoaste", "nivel": 1, "domeniu": "sănătate",
    "text": "De când beau ceai verde în fiecare dimineață, n-am mai răcit deloc. Ceaiul m-a protejat.",
    "corect": [1],
    "explicatie": "Ceaiul și lipsa răcelii apar împreună, dar poate a venit vara sau ai avut noroc. Fără un grup de comparație nu știi ce a contat.",
    "verificat": false
  },
  {
    "id": "rec-02", "tip": "recunoaste", "nivel": 2, "domeniu": "știri",
    "text": "În orașele cu mai multe secții de poliție sunt mai multe infracțiuni. Deci secțiile de poliție aduc infracțiuni.",
    "corect": [1],
    "explicatie": "Orașele mari au mai mulți oameni, deci și mai multe secții, și mai multe infracțiuni. Mărimea orașului e a treia cauză.",
    "verificat": false
  },
  {
    "id": "rec-03", "tip": "recunoaste", "nivel": 3, "domeniu": "muncă și șantier",
    "text": "De când am montat prizele de la noul furnizor, siguranța sare mai des. Clar prizele sunt de vină.",
    "corect": [1],
    "explicatie": "În aceeași perioadă poate s-au adăugat consumatori, de exemplu un calorifer electric. Măsoară circuitul înainte să dai vina pe prize.",
    "verificat": false
  },
  {
    "id": "rec-04", "tip": "recunoaste", "nivel": 1, "domeniu": "pariuri",
    "text": "Echipa a câștigat de fiecare dată când am purtat tricoul norocos. Tricoul aduce victoria.",
    "corect": [1],
    "explicatie": "Tricoul și victoria apar împreună, dar nimic nu le leagă. Echipa ar fi jucat la fel și fără tricou.",
    "verificat": false,
    "nesigur": "Poate fi văzută și ca C2: ții minte doar meciurile câștigate."
  },
  {
    "id": "rec-05", "tip": "recunoaste", "nivel": 3, "domeniu": "tehnologie și AI",
    "text": "Elevii care au tabletă acasă au note mai mari. Dacă dăm tablete tuturor, notele vor crește.",
    "corect": [1],
    "explicatie": "Familiile care cumpără tablete pot avea și alte avantaje, ca timp sau meditații. Doar un test arată ce se întâmplă când dai tablete.",
    "verificat": false
  },
  {
    "id": "rec-06", "tip": "recunoaste", "nivel": 2, "domeniu": "bani și investiții",
    "text": "Trei prieteni s-au îmbogățit cu monede virtuale. E clar că e o investiție sigură.",
    "corect": [2],
    "explicatie": "Auzi doar de cei care au câștigat, iar cei care au pierdut nu se laudă. Ai nevoie de rezultatele tuturor celor care au investit.",
    "verificat": false
  },
  {
    "id": "rec-07", "tip": "recunoaste", "nivel": 1, "domeniu": "reclame și cursuri",
    "text": "Pe site-ul cursului sunt numai recenzii de cinci stele. Cursul e excelent.",
    "corect": [2],
    "explicatie": "Site-ul alege ce recenzii afișează. Caută și părerile negative, pe un site independent.",
    "verificat": false
  },
  {
    "id": "rec-08", "tip": "recunoaste", "nivel": 2, "domeniu": "sănătate",
    "text": "Bunicul a fumat toată viața și a trăit 95 de ani. Fumatul nu e chiar așa periculos.",
    "corect": [2],
    "explicatie": "Un caz fericit nu anulează datele despre milioane de fumători. Cei care s-au îmbolnăvit devreme nu apar în poveste.",
    "verificat": false
  },
  {
    "id": "rec-09", "tip": "recunoaste", "nivel": 2, "domeniu": "relații",
    "text": "Ai uitat de ziua mea, apoi de film. Mereu uiți tot ce e important pentru mine.",
    "corect": [2],
    "explicatie": "Sunt alese doar momentele care confirmă, iar cele în care și-a amintit sunt lăsate deoparte. Numără și cazurile care nu convin.",
    "verificat": false,
    "nesigur": "E și o generalizare grăbită, care nu are o siguranță separată."
  },
  {
    "id": "rec-10", "tip": "recunoaste", "nivel": 3, "domeniu": "pariuri",
    "text": "Grupul de ponturi a postat capturile cu cele zece bilete câștigătoare de săptămâna asta. Ponturile lor merg.",
    "corect": [2],
    "explicatie": "Vezi doar biletele câștigate, pentru că cele pierdute nu se postează. Cere istoricul complet, cu toate pariurile.",
    "verificat": false
  },
  {
    "id": "rec-11", "tip": "recunoaste", "nivel": 1, "domeniu": "sănătate",
    "text": "Un doctor pe YouTube a zis că apa cu lămâie topește grăsimea. Dacă e doctor, știe.",
    "corect": [3],
    "explicatie": "Titlul de doctor nu ține loc de dovadă. Întreabă ce studii arată asta.",
    "verificat": false
  },
  {
    "id": "rec-12", "tip": "recunoaste", "nivel": 2, "domeniu": "tehnologie și AI",
    "text": "Am întrebat un chatbot și mi-a răspuns foarte sigur pe el. Doar e inteligență artificială, deci e corect.",
    "corect": [3],
    "explicatie": "Un program poate suna sigur și totuși să greșească. Verifică răspunsul în surse independente.",
    "verificat": false
  },
  {
    "id": "rec-13", "tip": "recunoaste", "nivel": 2, "domeniu": "muncă și șantier",
    "text": "Șeful de echipă are 30 de ani de meserie. Dacă zice că nu trebuie împământare aici, nu trebuie.",
    "corect": [3],
    "explicatie": "Vechimea nu înlocuiește normativul și măsurătorile. Cere argumentul, nu anii de experiență.",
    "verificat": false
  },
  {
    "id": "rec-14", "tip": "recunoaste", "nivel": 3, "domeniu": "bani și investiții",
    "text": "Un economist cunoscut a spus la televizor că prețul apartamentelor sigur crește la anul. Deci așa va fi.",
    "corect": [3],
    "explicatie": "Nici experții nu pot prezice sigur prețurile. Contează datele și raționamentul pe care le arată, nu cât de cunoscuți sunt.",
    "verificat": false
  },
  {
    "id": "rec-15", "tip": "recunoaste", "nivel": 1, "domeniu": "reclame și cursuri",
    "text": "Un actor faimos folosește crema asta, deci sigur funcționează.",
    "corect": [3],
    "explicatie": "Actorul e plătit pentru reclamă, iar asta nu e o dovadă. Contează testele produsului, nu fața de pe afiș.",
    "verificat": false
  },
  {
    "id": "rec-16", "tip": "recunoaste", "nivel": 1, "domeniu": "relații",
    "text": "M-am gândit la ea exact când m-a sunat. Nu poate fi o coincidență, suntem conectați.",
    "corect": [4],
    "explicatie": "Te gândești des la mulți oameni, dar ții minte doar când sună chiar atunci. Asemenea potriviri sunt normale.",
    "verificat": false
  },
  {
    "id": "rec-17", "tip": "recunoaste", "nivel": 2, "domeniu": "pariuri",
    "text": "La loterie au ieșit numerele 1, 2, 3, 4, 5, 6. E clar că tragerea a fost aranjată.",
    "corect": [4],
    "explicatie": "Combinația 1-2-3-4-5-6 are exact aceeași șansă ca oricare alta. Doar ni se pare specială.",
    "verificat": false,
    "nesigur": "Poate fi încadrată și la C7: aranjamentul e explicația mai complicată."
  },
  {
    "id": "rec-18", "tip": "recunoaste", "nivel": 2, "domeniu": "știri",
    "text": "Un ziar a scris despre o inundație cu o zi înainte să se întâmple. Nu e coincidență, știau dinainte.",
    "corect": [4],
    "explicatie": "Se publică zilnic mii de avertizări și prognoze, iar unele se potrivesc la fix. Le ții minte doar pe cele nimerite.",
    "verificat": false
  },
  {
    "id": "rec-19", "tip": "recunoaste", "nivel": 1, "domeniu": "pariuri",
    "text": "Am visat numărul 17, iar a doua zi a ieșit 17 la ruletă. Nu poate fi întâmplător.",
    "corect": [4],
    "explicatie": "Visezi multe lucruri și se joacă multe numere, așa că din când în când unul se potrivește. Le uiți pe cele care nu s-au împlinit.",
    "verificat": false
  },
  {
    "id": "rec-20", "tip": "recunoaste", "nivel": 3, "domeniu": "tehnologie și AI",
    "text": "Am vorbit despre adidași și imediat mi-a apărut o reclamă la adidași. Nu poate fi întâmplare, telefonul mă ascultă.",
    "corect": [4],
    "explicatie": "Vezi sute de reclame pe zi și o ții minte doar pe cea potrivită, iar reclamele folosesc și căutările sau locația. Potrivirea singură nu dovedește că telefonul ascultă.",
    "verificat": false,
    "nesigur": "Poate fi văzută și ca C7: ascultarea secretă e explicația mai complicată."
  },
  {
    "id": "rec-21", "tip": "recunoaste", "nivel": 1, "domeniu": "știri",
    "text": "Site-ul ăsta spune doar adevărul. De unde știu? Scrie chiar pe site.",
    "corect": [5],
    "explicatie": "Sursa se garantează singură, deci concluzia e folosită ca dovadă. Ai nevoie de o verificare din afară.",
    "verificat": false
  },
  {
    "id": "rec-22", "tip": "recunoaste", "nivel": 2, "domeniu": "reclame și cursuri",
    "text": "Cursul nostru e cel mai bun, pentru că nimeni nu predă mai bine decât noi.",
    "corect": [5],
    "explicatie": "„Cel mai bun” și „nimeni nu predă mai bine” spun același lucru. Nu s-a adus nicio dovadă.",
    "verificat": false
  },
  {
    "id": "rec-23", "tip": "recunoaste", "nivel": 2, "domeniu": "relații",
    "text": "Am dreptate, pentru că eu nu greșesc în certurile astea.",
    "corect": [5],
    "explicatie": "Concluzia „am dreptate” e ascunsă în dovada „nu greșesc”. Cere motive concrete.",
    "verificat": false
  },
  {
    "id": "rec-24", "tip": "recunoaste", "nivel": 3, "domeniu": "bani și investiții",
    "text": "Firma e solidă, pentru că investitorii au încredere în ea. Iar au încredere pentru că firma e solidă.",
    "corect": [5],
    "explicatie": "Cele două afirmații se sprijină una pe alta, fără nicio cifră din afară. Ar trebui rapoarte verificate independent.",
    "verificat": false
  },
  {
    "id": "rec-25", "tip": "recunoaste", "nivel": 3, "domeniu": "știri",
    "text": "Site-ul ăsta de știri e de încredere, fiindcă toate articolele sunt verificate de echipa aceluiași site.",
    "corect": [5],
    "explicatie": "Site-ul se verifică singur, ca și cum ți-ai semna singur adeverința. Caută o verificare independentă.",
    "verificat": false
  },
  {
    "id": "rec-26", "tip": "recunoaste", "nivel": 1, "domeniu": "muncă și șantier",
    "text": "— Am măsurat și cablul e în regulă. — Bine, dar asta tot nu dovedește că n-o să se ardă vreodată.",
    "corect": [6],
    "explicatie": "Testul cerut a ieșit bine, iar acum se cere o dovadă imposibilă. Stabiliți dinainte ce măsurătoare închide discuția.",
    "verificat": false
  },
  {
    "id": "rec-27", "tip": "recunoaste", "nivel": 2, "domeniu": "reclame și cursuri",
    "text": "Testul n-a găsit niciun efect al cremei antirid. Bine, dar poate merge doar pe unele tipuri de piele, iarna.",
    "corect": [6],
    "explicatie": "După un rezultat negativ se schimbă condițiile, ca ideea să nu poată pierde. Decide dinainte ce rezultat te-ar convinge.",
    "verificat": false
  },
  {
    "id": "rec-28", "tip": "recunoaste", "nivel": 2, "domeniu": "pariuri",
    "text": "Metoda mea n-a mers luna asta, dar n-am aplicat-o perfect. Adevăratul test e luna viitoare.",
    "corect": [6],
    "explicatie": "De fiecare dată când pierde, testul „adevărat” se mută mai încolo. Fixează dinainte perioada și regula de evaluare.",
    "verificat": false
  },
  {
    "id": "rec-29", "tip": "recunoaste", "nivel": 1, "domeniu": "relații",
    "text": "— Mi-ai cerut să vin la timp și am venit. — Da, dar n-ai venit cu chef.",
    "corect": [6],
    "explicatie": "Cererea a fost îndeplinită, iar ștacheta s-a mutat. Spuneți clar de la început ce înseamnă „gata”.",
    "verificat": false
  },
  {
    "id": "rec-30", "tip": "recunoaste", "nivel": 3, "domeniu": "bani și investiții",
    "text": "Auditul independent a confirmat conturile asociației de proprietari. Da, dar cine verifică auditorii? Tot nu dovedește nimic.",
    "corect": [6],
    "explicatie": "S-a cerut un audit, a venit, iar acum se cere verificarea verificării, la nesfârșit. Spuneți dinainte ce dovadă ajunge.",
    "verificat": false
  },
  {
    "id": "rec-31", "tip": "recunoaste", "nivel": 1, "domeniu": "muncă și șantier",
    "text": "Pana de curent din cartier a fost un test secret, cu sute de oameni implicați care tac.",
    "corect": [7],
    "explicatie": "Explicația simplă e o defecțiune sau o lucrare la rețea. Un secret cu sute de oameni ar avea nevoie de dovezi foarte puternice.",
    "verificat": false
  },
  {
    "id": "rec-32", "tip": "recunoaste", "nivel": 2, "domeniu": "sănătate",
    "text": "Există un leac ieftin pentru răceală, dar toți medicii din lume îl ascund ca să vândă medicamente scumpe.",
    "corect": [7],
    "explicatie": "Ar trebui ca milioane de oameni din țări diferite să tacă toți. Explicația simplă: leacul nu și-a dovedit efectul în teste.",
    "verificat": false
  },
  {
    "id": "rec-33", "tip": "recunoaste", "nivel": 2, "domeniu": "tehnologie și AI",
    "text": "Telefonul s-a descărcat repede azi. Sigur cineva mi l-a spart și mă urmărește.",
    "corect": [7],
    "explicatie": "Mai simplu: o aplicație care merge în fundal, frigul sau bateria uzată. Verifică întâi cauzele obișnuite.",
    "verificat": false
  },
  {
    "id": "rec-34", "tip": "recunoaste", "nivel": 2, "domeniu": "relații",
    "text": "Nu mi-a răspuns trei ore. Sigur s-a supărat, le-a povestit tuturor și acum toți mă evită.",
    "corect": [7],
    "explicatie": "Mai simplu: era ocupat sau n-a văzut mesajul. Povestea complicată cere dovezi pe care nu le ai.",
    "verificat": false
  },
  {
    "id": "rec-35", "tip": "recunoaste", "nivel": 3, "domeniu": "reclame și cursuri",
    "text": "Cursul gratuit din oraș a fost anulat. Sigur școlile private au făcut presiuni în secret ca să nu piardă clienți.",
    "corect": [7],
    "explicatie": "Mai simplu: prea puțini înscriși sau lipsă de bani. O înțelegere secretă e posibilă, dar are nevoie de dovezi.",
    "verificat": false
  },
  {
    "id": "cap-01", "tip": "capcana", "nivel": 2, "domeniu": "sănătate",
    "text": "1.000 de voluntari au primit, prin tragere la sorți, pastila sau una falsă. Cei cu pastila reală s-au vindecat mai repede.",
    "corect": "curat",
    "explicatie": "Tragerea la sorți și grupul de comparație exclud multe alte cauze. E un argument solid, chiar dacă un singur studiu nu e ultimul cuvânt.",
    "verificat": false
  },
  {
    "id": "cap-02", "tip": "capcana", "nivel": 1, "domeniu": "muncă și șantier",
    "text": "Siguranța sărea doar cu fierbătorul pornit. L-am mutat pe alt circuit și nu mai sare. Problema era pe circuitul acela.",
    "corect": "curat",
    "explicatie": "Ai schimbat un singur lucru și ai observat efectul, exact ca într-un test. Concluzia e rezonabilă.",
    "verificat": false
  },
  {
    "id": "cap-03", "tip": "capcana", "nivel": 2, "domeniu": "bani și investiții",
    "text": "Am comparat extrasele pe 12 luni: cei mai mulți bani se duc pe mâncare comandată. Acolo putem tăia întâi.",
    "corect": "curat",
    "explicatie": "Ai folosit toate datele, nu câteva luni alese. Concluzia urmează din cifre.",
    "verificat": false
  },
  {
    "id": "cap-04", "tip": "capcana", "nivel": 3, "domeniu": "pariuri",
    "text": "Pe termen lung câștigă casa de pariuri, pentru că cotele sunt calculate să-i lase un profit.",
    "corect": "curat",
    "explicatie": "Mecanismul e cunoscut și se poate verifica: cotele includ marja casei. Argumentul nu se bazează pe cazuri alese.",
    "verificat": false
  },
  {
    "id": "cap-05", "tip": "capcana", "nivel": 2, "domeniu": "știri",
    "text": "Trei agenții de presă independente au publicat aceleași cifre, fiecare din surse proprii. Probabil cifrele sunt corecte.",
    "corect": "curat",
    "explicatie": "Surse independente care ajung la același rezultat sunt o dovadă bună. „Probabil” e exact eticheta potrivită.",
    "verificat": false
  },
  {
    "id": "cap-06", "tip": "capcana", "nivel": 2, "domeniu": "tehnologie și AI",
    "text": "Aplicația se blochează doar după actualizarea sistemului; pe telefonul neactualizat merge. Probabil actualizarea a schimbat ceva.",
    "corect": "curat",
    "explicatie": "Ai comparat două situații care diferă printr-un singur lucru. Concluzia e prudentă și se poate testa.",
    "verificat": false
  },
  {
    "id": "cap-07", "tip": "capcana", "nivel": 1, "domeniu": "relații",
    "text": "Mi-a scris la 6 că a prins aglomerație pe pod. Probabil întârzie la cina de la 7 din cauza traficului.",
    "corect": "curat",
    "explicatie": "Explicația e simplă și se sprijină pe o informație directă. Nu e nicio greșeală de gândire aici.",
    "verificat": false
  },
  {
    "id": "cap-08", "tip": "capcana", "nivel": 3, "domeniu": "reclame și cursuri",
    "text": "Am comparat programa cu alte trei cursuri și am făcut lecția de probă. Pentru mine, cursul ăsta pare cea mai bună alegere.",
    "corect": "curat",
    "explicatie": "Ai căutat informații din mai multe surse și ai testat singur. Concluzia e personală și prudentă.",
    "verificat": false,
    "nesigur": "Concluzia e subiectivă; verifică dacă ți se pare clar un argument curat."
  },
  {
    "id": "cap-09", "tip": "capcana", "nivel": 3, "domeniu": "tehnologie și AI",
    "text": "Chatbotul mi-a dat un răspuns, l-am verificat în două surse independente și se potrivește. Aici mă pot baza pe el.",
    "corect": "curat",
    "explicatie": "Nu te-ai bazat pe autoritatea programului, ci ai verificat. Așa se folosește corect un asistent.",
    "verificat": false
  },
  {
    "id": "cap-10", "tip": "capcana", "nivel": 3, "domeniu": "muncă și șantier",
    "text": "Rezistența de izolație măsurată e sub limita din normativ. Cablul trebuie verificat mai departe sau înlocuit.",
    "corect": "curat",
    "explicatie": "Concluzia urmează dintr-o măsurătoare și dintr-o regulă stabilită dinainte. E un raționament corect.",
    "verificat": false
  },
  {
    "id": "dub-01", "tip": "dubla", "nivel": 2, "domeniu": "sănătate",
    "text": "Vecina a băut ceaiul și s-a vindecat în trei zile. Și un doctor de la televizor îl recomandă.",
    "corect": [1, 3],
    "explicatie": "Vindecarea putea veni oricum, cu timpul (corelație luată drept cauză). Recomandarea de la televizor nu e o dovadă (argumentul autorității).",
    "verificat": false,
    "nesigur": "Un singur caz poate fi văzut și ca C2."
  },
  {
    "id": "dub-02", "tip": "dubla", "nivel": 2, "domeniu": "bani și investiții",
    "text": "Am câștigat de trei ori când am investit vinerea. Și un guru financiar zice că vinerea e ziua norocoasă.",
    "corect": [2, 3],
    "explicatie": "Trei cazuri alese, fără cele pierdute (cherry-picking). Iar „guru” ține loc de date (argumentul autorității).",
    "verificat": false,
    "nesigur": "Primele cazuri pot fi văzute și ca C1 sau C4."
  },
  {
    "id": "dub-03", "tip": "dubla", "nivel": 3, "domeniu": "știri",
    "text": "Prea multe lucruri se potrivesc ca să fie întâmplător. E un plan secret al unei organizații cu mii de membri.",
    "corect": [4, 7],
    "explicatie": "Printre multe evenimente, potrivirile apar oricum („nu poate fi o coincidență”). Iar planul cu mii de oameni care tac e explicația cea mai complicată (briciul lui Occam ignorat).",
    "verificat": false
  },
  {
    "id": "dub-04", "tip": "dubla", "nivel": 2, "domeniu": "pariuri",
    "text": "Ponturile lui sunt bune, fiindcă e expert. Iar când pierde, zice că meciul era aranjat și nu se pune.",
    "corect": [3, 6],
    "explicatie": "Titlul de expert nu e o dovadă (argumentul autorității). Iar pierderile sunt scoase din calcul după ce apar (mutarea țintei).",
    "verificat": false
  },
  {
    "id": "dub-05", "tip": "dubla", "nivel": 2, "domeniu": "relații",
    "text": "De când a venit colega nouă, proiectele întârzie. Și nu e întâmplător că a venit exact când a plecat șeful.",
    "corect": [1, 4],
    "explicatie": "Întârzierile de după venirea ei nu arată că ea e cauza (corelație luată drept cauză). Iar potrivirea de dată e o coincidență obișnuită („nu poate fi o coincidență”).",
    "verificat": false
  },
  {
    "id": "dub-06", "tip": "dubla", "nivel": 2, "domeniu": "reclame și cursuri",
    "text": "Uite cinci absolvenți care s-au îmbogățit. Iar cursul e cel mai bun pentru că e cursul numărul unu.",
    "corect": [2, 5],
    "explicatie": "Cinci povești alese ascund pe toți cei care n-au reușit (cherry-picking). Iar „cel mai bun pentru că e numărul unu” spune același lucru de două ori (raționament circular).",
    "verificat": false
  },
  {
    "id": "dub-07", "tip": "dubla", "nivel": 3, "domeniu": "muncă și șantier",
    "text": "Am măsurat și împământarea e bună. Bine, dar inginerul cel vechi zice că tot nu e sigur, și el știe mai bine.",
    "corect": [3, 6],
    "explicatie": "Testul cerut a fost trecut, iar acum se cere altceva (mutarea țintei). Iar vorba inginerului ține loc de măsurătoare (argumentul autorității).",
    "verificat": false
  },
  {
    "id": "dub-08", "tip": "dubla", "nivel": 3, "domeniu": "tehnologie și AI",
    "text": "De când folosesc aplicația de somn, dorm mai bine. Toate recenziile de pe pagina aplicației confirmă asta.",
    "corect": [1, 2],
    "explicatie": "Poți dormi mai bine din alt motiv, de exemplu concediul (corelație luată drept cauză). Pagina îți arată doar recenziile alese (cherry-picking).",
    "verificat": false
  },
  {
    "id": "dub-09", "tip": "dubla", "nivel": 3, "domeniu": "sănătate",
    "text": "Mătușa a băut lapte cu miere și i-a trecut răceala. Dacă la tine n-a mers, înseamnă că n-ai băut destul.",
    "corect": [1, 6],
    "explicatie": "Răceala trece oricum în câteva zile (corelație luată drept cauză). Iar eșecul e explicat astfel încât ideea să nu poată pierde (mutarea țintei).",
    "verificat": false
  },
  {
    "id": "dub-10", "tip": "dubla", "nivel": 2, "domeniu": "tehnologie și AI",
    "text": "Contul ăsta spune adevărul, pentru că nu minte niciodată. Și zice că o rețea secretă de programatori controlează toate telefoanele.",
    "corect": [5, 7],
    "explicatie": "„Spune adevărul pentru că nu minte” se învârte în cerc (raționament circular). Iar controlul secret al tuturor telefoanelor ar cere mii de complici (briciul lui Occam ignorat).",
    "verificat": false
  },
  {
    "id": "fal-01", "tip": "falsificare", "nivel": 1, "domeniu": "sănătate",
    "text": "Teoria: brățara magnetică reduce durerile de spate.",
    "variante": [
      { "id": "A", "text": "Un om care o poartă spune că se simte mai bine." },
      { "id": "B", "text": "Într-un test în care nimeni nu știe cine are brățara adevărată, durerea scade la fel în ambele grupuri." },
      { "id": "C", "text": "Brățara se vinde foarte bine." }
    ],
    "corect": "B",
    "explicatie": "Doar un test comparativ, în care nimeni nu știe ce brățară poartă, poate arăta că brățara nu face nimic. Părerile și vânzările nu testează teoria.",
    "verificat": false
  },
  {
    "id": "fal-02", "tip": "falsificare", "nivel": 2, "domeniu": "muncă și șantier",
    "text": "Teoria: siguranța sare din cauza mașinii de spălat.",
    "variante": [
      { "id": "A", "text": "Siguranța sare și când mașina de spălat e scoasă din priză." },
      { "id": "B", "text": "Siguranța a sărit în timp ce mergea mașina." },
      { "id": "C", "text": "Mașina de spălat e veche." }
    ],
    "corect": "A",
    "explicatie": "Dacă siguranța sare și fără mașină, teoria cade. Celelalte variante doar par să o susțină.",
    "verificat": false
  },
  {
    "id": "fal-03", "tip": "falsificare", "nivel": 2, "domeniu": "pariuri",
    "text": "Teoria: metoda mea de pariuri câștigă pe termen lung.",
    "variante": [
      { "id": "A", "text": "Am câștigat aseară." },
      { "id": "B", "text": "Pe 500 de pariuri notate dinainte, am pierdut bani în total." },
      { "id": "C", "text": "Un prieten folosește și el metoda." }
    ],
    "corect": "B",
    "explicatie": "Un istoric lung, notat înainte de rezultate, poate infirma metoda. Un câștig izolat sau un prieten nu testează nimic.",
    "verificat": false
  },
  {
    "id": "fal-04", "tip": "falsificare", "nivel": 2, "domeniu": "tehnologie și AI",
    "text": "Teoria: telefonul se încălzește din cauza husei noi.",
    "variante": [
      { "id": "A", "text": "Se încălzește la fel și fără husă." },
      { "id": "B", "text": "Husa e neagră." },
      { "id": "C", "text": "Ieri s-a încălzit, cu husa pe el." }
    ],
    "corect": "A",
    "explicatie": "Dacă se încălzește la fel fără husă, husa nu e cauza. Testul scoate exact lucrul bănuit.",
    "verificat": false
  },
  {
    "id": "fal-05", "tip": "falsificare", "nivel": 1, "domeniu": "relații",
    "text": "Teoria: prietenul meu e supărat pe mine.",
    "variante": [
      { "id": "A", "text": "Nu mi-a răspuns azi la mesaj." },
      { "id": "B", "text": "L-am întrebat direct, mi-a zis că nu e supărat și m-a invitat la el." },
      { "id": "C", "text": "Pare obosit." }
    ],
    "corect": "B",
    "explicatie": "Întrebarea directă și invitația contrazic teoria. Celelalte semne se potrivesc și cu multe alte explicații.",
    "verificat": false
  },
  {
    "id": "fal-06", "tip": "falsificare", "nivel": 3, "domeniu": "bani și investiții",
    "text": "Teoria: fondul de investiții câștigă mai mult decât piața datorită strategiei sale.",
    "variante": [
      { "id": "A", "text": "Pe 10 ani, după comisioane, a câștigat mai puțin decât un fond care copiază simplu piața." },
      { "id": "B", "text": "Managerul fondului are diplome importante." },
      { "id": "C", "text": "Anul trecut a fost un an foarte bun pentru fond." }
    ],
    "corect": "A",
    "explicatie": "Comparația pe termen lung, după costuri, poate infirma teoria. Diplomele și un an bun nu o testează.",
    "verificat": false
  },
  {
    "id": "fal-07", "tip": "falsificare", "nivel": 2, "domeniu": "știri",
    "text": "Teoria: în cartier sunt mai multe furturi de când s-a deschis magazinul nou.",
    "variante": [
      { "id": "A", "text": "Statisticile pe doi ani arată același număr de furturi înainte și după deschidere." },
      { "id": "B", "text": "Vecinul a fost furat săptămâna trecută." },
      { "id": "C", "text": "Magazinul e deschis și noaptea." }
    ],
    "corect": "A",
    "explicatie": "Doar comparația înainte și după, pe o perioadă lungă, poate infirma teoria. Un caz izolat nu spune nimic despre tendință.",
    "verificat": false
  },
  {
    "id": "fal-08", "tip": "falsificare", "nivel": 2, "domeniu": "reclame și cursuri",
    "text": "Teoria: cursul de memorie îți dublează memoria în 30 de zile.",
    "variante": [
      { "id": "A", "text": "Absolvenții spun că se simt mai deștepți." },
      { "id": "B", "text": "Cursul are mulți urmăritori pe internet." },
      { "id": "C", "text": "Un test de memorie dat înainte și după, comparat cu un grup fără curs, nu arată nicio diferență." }
    ],
    "corect": "C",
    "explicatie": "Un test măsurat, cu grup de comparație, poate arăta că promisiunea nu se ține. Impresiile și popularitatea nu pot infirma nimic.",
    "verificat": false
  },
  {
    "id": "fal-09", "tip": "falsificare", "nivel": 3, "domeniu": "tehnologie și AI",
    "text": "Teoria: programul AI recunoaște corect plantele din poze.",
    "variante": [
      { "id": "A", "text": "Pe 200 de poze noi, verificate de un botanist, greșește jumătate." },
      { "id": "B", "text": "A recunoscut corect trandafirul meu." },
      { "id": "C", "text": "Firma spune că are 99% precizie." }
    ],
    "corect": "A",
    "explicatie": "Un test pe poze noi, verificate de un specialist, poate infirma teoria. Un singur succes sau promisiunea firmei nu o testează.",
    "verificat": false
  },
  {
    "id": "fal-10", "tip": "falsificare", "nivel": 3, "domeniu": "sănătate",
    "text": "Teoria: cafeaua de seară îmi strică somnul.",
    "variante": [
      { "id": "A", "text": "Aseară am băut cafea și am dormit prost." },
      { "id": "B", "text": "Un prieten nu poate dormi după cafea." },
      { "id": "C", "text": "Două săptămâni am primit seara, fără să știu, cafea normală sau fără cofeină, și am dormit la fel." }
    ],
    "corect": "C",
    "explicatie": "Un test în care nu știi ce bei poate arăta că efectul ține de așteptări. O noapte proastă sau un prieten nu testează teoria.",
    "verificat": false
  },
  {
    "id": "rep-01", "tip": "repara", "nivel": 1, "domeniu": "sănătate",
    "text": "Două păreri despre un sirop de tuse nou.",
    "variante": [
      { "id": "A", "text": "Funcționează: vecina l-a luat și i-a trecut tusea." },
      { "id": "B", "text": "Nu e clar că funcționează: în testele cu grup de comparație, tusea a trecut la fel de repede și fără el." }
    ],
    "corect": "B",
    "explicatie": "Varianta B se sprijină pe o comparație, nu pe un singur caz. Tusea trece des și singură, deci povestea vecinei nu dovedește nimic.",
    "verificat": false
  },
  {
    "id": "rep-02", "tip": "repara", "nivel": 2, "domeniu": "muncă și șantier",
    "text": "De ce sare siguranța din bucătărie?",
    "variante": [
      { "id": "A", "text": "Am măsurat: cuptorul și fierbătorul pornite împreună trec de 16A, deci circuitul se supraîncarcă." },
      { "id": "B", "text": "Sare pentru că instalația e veche, și așa sunt instalațiile vechi." }
    ],
    "corect": "A",
    "explicatie": "Varianta A se bazează pe o măsurătoare care se poate repeta. Varianta B doar repetă o idee generală.",
    "verificat": false
  },
  {
    "id": "rep-03", "tip": "repara", "nivel": 2, "domeniu": "bani și investiții",
    "text": "Ne permitem rata la o mașină nouă?",
    "variante": [
      { "id": "A", "text": "Da, colegul și-a luat una și se descurcă." },
      { "id": "B", "text": "Am pus pe hârtie venitul și cheltuielile pe un an; după rată ne mai rămân 15% din venit." }
    ],
    "corect": "B",
    "explicatie": "Varianta B folosește cifrele familiei tale. Situația colegului nu spune nimic despre bugetul vostru.",
    "verificat": false
  },
  {
    "id": "rep-04", "tip": "repara", "nivel": 3, "domeniu": "știri",
    "text": "S-a scumpit pâinea în oraș?",
    "variante": [
      { "id": "A", "text": "Da: în aceleași 5 magazine, aceeași pâine costă în medie cu 8% mai mult decât luna trecută." },
      { "id": "B", "text": "Da, azi am văzut o pâine foarte scumpă la un magazin din centru." }
    ],
    "corect": "A",
    "explicatie": "Varianta A compară același produs, în aceleași locuri, în timp. Un singur preț văzut azi nu arată o scumpire.",
    "verificat": false
  },
  {
    "id": "rep-05", "tip": "repara", "nivel": 3, "domeniu": "tehnologie și AI",
    "text": "E bună noua aplicație de învățat limbi străine?",
    "variante": [
      { "id": "A", "text": "Da, are 4,9 stele și reclame peste tot." },
      { "id": "B", "text": "Am dat un test de nivel înainte și după o lună de folosit-o zilnic și am urcat un nivel." }
    ],
    "corect": "B",
    "explicatie": "Varianta B măsoară exact ce te interesează, progresul tău. Stelele și reclamele arată popularitate, nu eficiență.",
    "verificat": false,
    "nesigur": "Varianta B nu are grup de comparație; e doar mai solidă decât A."
  }
];
