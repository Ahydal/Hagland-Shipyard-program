# Tilsynsdagbok

En enkel app for byggetilsyn på nybygg. Du går rundt om bord, **tar bilder og skriver korte notater**,
og registrerer hvor om bord det var (seksjon, spant, dekk og rom). Alt havner sortert i OneDrive, og appen
lager ukessammendrag til Marine Manager.

**App:** https://ahydal.github.io/Hagland-Shipyard-program/ (bruk store bokstaver i adressen som vist)

## Kom i gang

Appen er på engelsk. Knappenavnene under er de du ser i appen.

1. **PC (Chrome eller Edge):**
   - Åpne appen og installer den med ikonet i adressefeltet.
   - Lag en mappe i OneDrive, for eksempel `OneDrive - R.G. HAGLAND AS\Desktop\Tilsyns app`.
   - Trykk **«Choose OneDrive folder»** i appen og velg mappa. Appen lager `Inbox` (en eldre `Innboks` virker også) og `From PC`.
2. **iPhone (Safari):**
   - Åpne appen, trykk Del-knappen og velg **«Legg til på Hjem-skjerm»**.
   - OneDrive-appen må være installert og logget inn.

## Daglig bruk

**På iPhone:**
1. Velg skip og trykk **«Take photo»**. Velg eventuelt firma (knapper fra dagens bemanning), skriv et par ord og fyll ut sted, og trykk **«Save»** (eller **«Save and take next photo»**).
2. **Manpower:** trykk på linja og legg inn firma og antall personer om bord. «Same as …» kopierer forrige dag.
3. **Send til PC:** trykk **«Send to OneDrive»** → **«Open share menu»** → **«Arkiver i Filer»** → OneDrive → app-mappa → **Inbox**.
4. **Hent fra PC:** trykk **«Get from PC»** og velg `From PC/site-diary-from-pc.json` i OneDrive.
   Du får da med endringer gjort på PC-en: registreringer, bemanning, slettinger og bilder.

**Inspeksjon:** huk av **«Inspection»**, velg resultat (Accepted / With comments / Rejected) og hvem som deltok. Det kommer tydelig med i dags- og ukesrapporten
(avviste inspeksjoner havner under «Findings»). Hvem som kan delta, settes under Settings → Inspections.

Fanen **«Inspections»** viser alle inspeksjoner: antall per resultat, **status per utstyr/område** (siste resultat gjelder, åpne punkter øverst)
og en liste du kan filtrere på skip, resultat, punkt og fritekst. Klikk på en inspeksjon for å åpne den.

**Sted, seksjon og utstyr:** under «Location on board» fyller du ut Section, Deck, «Room / tank» og **«Equipment / system»** (f.eks. Main engine, Hatch cover No. 2).
Under Settings → **Lists** legger du inn faste lister per skip for tanker/rom, seksjoner og utstyr (én per linje), og velger med **«List»** når du registrerer.
Listene deles mellom iPhone og PC. Nytt sted eller utstyr på runden: skriv det i søkefeltet i «List» og trykk **«Add …»**,
eller skriv det rett i feltet – det legges inn i lista når du lagrer (gjelder lister som er i bruk).

**Bilder i OneDrive og galleri:** hvert bilde lagres én gang, i `<skip>\By area\<tank/rom>\` (ellers dekk, seksjon, utstyr eller spant).
«No location» brukes bare når ingen av stedsfeltene er fylt ut. Ved hver synk rydder PC-en mappene: kopier som ligger feil
(f.eks. fra før stedet ble lagt til, eller skrevet av en annen PC) fjernes, og bilder som mangler skrives på nytt. Egne filer du legger der, røres ikke.
Dagsmappene (`<skip>\<dato>\`) har bare Word-dagboken «Daily log», med bildene inne i dokumentet.
I «Photos» på PC kan du likevel gruppere på **Room / tank · Section · Equipment**, og bildene vises per uke.
**«Rename»** gir en gruppe nytt navn: registreringene, lista og OneDrive-mappene oppdateres.

**Sending som ikke kom fram:** endringer regnes ikke som levert før PC-en har bekreftet dem via «Get from PC». Til da blir de med i hver sending,
så ingenting går tapt hvis en fil aldri kom fram til OneDrive. Tips: åpne OneDrive-appen et øyeblikk etter at du har sendt.

**Tankinspeksjoner (Tank Inspection Manager):** fanen **«Tanks»** på PC, og kortet **«Tank inspections»** øverst på Drawings-siden på iPhone.
Den har tankplan og 3D-modell, status per tank og inspeksjonsstadium, punch list, og rapporter som PDF og Excel. Menylinjen øverst tar deg til de andre fanene (Week, Diary, Daily report, Photos, Inspections, Drawings).
Siden ligger i `tanks/index.html` og virker uten nett når appen har vært åpnet én gang med nett.
Hver tankinspeksjon blir også en inspeksjon i dagboken, med tanken som «Room / tank», og kommer med i Inspections og i dags- og ukerapporten.
Fartøyet i Tanks må hete det samme som skipet i Site Diary (f.eks. `NB852`). Ellers vises en advarsel under Inspections, og inspeksjonene havner ikke i dagboken.
Tankdataene synkes med OneDrive sammen med resten: iPhone sender dem med «Send to OneDrive», og PC-en legger dem i «From PC»-fila. Slettede inspeksjoner slettes også på den andre enheten.
Tankdataene er med i Site Diary-backup.
Merk: tankplanen og 3D-modellen ligger i det offentlige repoet.

**Tegninger (GA plan, tank plan …):** fanen **«Drawings»** på PC, og kart-knappen øverst på iPhone. Trykk **«Add drawing»** og velg PDF eller bilde
(på iPhone: fra OneDrive i Filer). PDF-er gjøres om til bilder første gang (krever nett), og lagres på enheten – så de virker uten nett om bord.
Knip for å zoome, dobbelttrykk for å zoome inn/ut, piler for neste side. Tegningene synkes ikke: legg dem inn på hver enhet.

**Registrert på feil skip?** Åpne registreringen, velg riktig skip i **«Vessel»** og trykk **«Save»**.

**På PC:** når appen er åpen, henter den inn sendingene automatisk (hvert 2. minutt). Bilder og Word-dagbok («Daily log») havner i
`<mappe>\<skip>\<dato>\`. Endringer du gjør på PC-en, skrives til `From PC` slik at iPhone kan hente dem.

**Bilder per område:** fanen **«Photos»** på PC viser bildene sortert i mapper etter område. Området er «Room / tank» (f.eks. `DB 1 PS`),
ellers Deck, ellers Section. `DB1 PS`, `db1 ps` og `DB 1 PS` havner i samme mappe. De samme mappene ligger i OneDrive under
`<skip>\By area\<område>\`, og bildene flyttes dit automatisk hvis du endrer området.

**Rapporter til Marine Manager** (lages per skip, på engelsk):
- **Daily report:** «Good afternoon», så «<Firma> – N people on board» med korte setninger, og til slutt signatur. Navn og stilling legger du inn under Settings → Reports.
- **Weekly report** (fanen «Week»): en utfyllende oppsummering av uka per område eller fag til «Description»-feltet i MM. Den er ikke dag for dag, og har avsnitt for status, funn, utestående og bekymringer. Du får også ferdig tittel, for eksempel «NB 853. Week 47 (Nov 16, 2026 - Nov 22, 2026)».
  Med «Write with AI» sendes også opptil 40 av ukens bilder i lav oppløsning, sammen med notatet hvert bilde hører til, så Claude ser hva som skjer. Det koster vanligvis USD 0.20–0.50 per uke.
- Trykk **«Write with AI»** (krever API-nøkkel) eller **«Copy for Claude app»**, og så **«Copy text»**.

Se [PLAN.md](PLAN.md) for detaljer og videre planer.

## Kjøre lokalt

```bash
python3 -m http.server 8000
# åpne http://localhost:8000
```

## Teknisk

Ren HTML/CSS/JavaScript uten byggesteg. Eksterne biblioteker lastes fra jsDelivr bare når de trengs:
`docx` lager Word-filene på PC, og `@anthropic-ai/sdk` brukes til AI-sammendraget.

| Fil | Innhold |
| --- | --- |
| `index.html` | Rammeverk |
| `js/app.js` | Visninger: dagbok, uke/dashbord, innstillinger, registrering |
| `js/db.js` | Lokal lagring (IndexedDB) |
| `js/sync.js` | OneDrive: pakkefil fra iPhone, mappe-synk og Word-dagbok på PC |
| `js/summary.js` | Ukessammendrag (Claude API / kopier til Claude-appen) |
| `css/styles.css` | Utseende (mobil og PC) |
| `sw.js` | Bruk uten nett. **Øk `CACHE`-versjonen når filer endres.** |
