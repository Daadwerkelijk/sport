# Sport-app

Persoonlijke PWA voor gymsessies en cardioritten op de hometrainer. Eén gebruiker, Nederlandstalig.
Live: https://daadwerkelijk.github.io/sport (GitHub Pages, branch `main`). Een push naar `main` gaat direct live.

## Werkafspraken

- Haal voor elke wijziging de laatste versie op. Lukt dat niet, stop dan en meld het.
- Gebruik nooit een `index.html` uit projectbestanden of eerdere chats.
- Zoek op functienaam en lees alleen het deel dat nodig is; `index.html` is ongeveer 80 kB.
- Hoog `SW_VERSION` in `sw.js` op bij elke wijziging.
- Push pas na akkoord van Daad.
- Wijzig database of Edge Functions alleen na akkoord. Andere apps (Koffie, Urenbank) gebruiken hetzelfde Supabase-project.
- Werkt iets hier anders dan in de code, dan geldt de code. Pas dit bestand in dezelfde wijziging aan.

## Bestanden

- `index.html`: de hele app (HTML, CSS en JavaScript). Geen buildstap.
- `animatie.js`: geanimeerde uitleg per oefening (`oefAnimatie`), geladen vóór de app-code. Een nieuwe animatie komt in `ANIMATIES`, met dezelfde key als in `ALLE_OEFENINGEN`.
- `sw.js`: service worker. App-bestanden network-first, externe libraries cache-first, Supabase nooit gecachet.
- `manifest.json`, `icon-192.png`, `icon-512.png`: installatie als app.

## Waar staat wat in index.html

Codeblokken beginnen met `// ── NAAM ──`. Schermen hebben id `screen-<naam>`; `showScreen(naam)` wisselt.

| Onderdeel | Functies |
|---|---|
| Home | `loadHome` |
| Schema kiezen, sessie starten | `openGym`, `startGymFlow`, `beginSessie` |
| Eigen programma, klachtenfilter | `openEigenProgramma`, `renderEigen`, `startEigenSessie`, `beoordeelOefening` |
| Lopende sessie | `renderSessie`, `setGewicht`, `stapGewicht`, `setSetsAantal`, `saveSessie` |
| Geanimeerde uitleg | `animatieKnop`, `toonAnimatie` |
| Vorige keer per oefening | `laadVorige`, `vorigeTxt`, `vorigeSamenvatting` |
| Concept bewaren en herstellen | `saveSessieLocaal`, `herstelDraft`, `herstelSessie` |
| Sessiedetail | `openSessieDetail`, `heranalyseer` |
| AI-analyse en login | `analyseerGymSessie`, `aiToken`, `toonAiLogin`, `stuurInloglink` |
| Schema's beheren | `loadSchemas`, `renderSchemaDetail` |
| Cardio | `loadRitten`, `renderRitten`, `saveRit` |
| Voortgang | `loadVoortgang`, `renderVoortgang` |

Vaste gegevens: `ALLE_OEFENINGEN` (key, naam, spiergroep), `GEWICHT_REEKSEN` (gewichten per apparaat) en `KLACHTEN` (per klacht: afgeraden oefeningen en oefeningen die een aanpassing vragen).

## Data (Supabase)

- `gym_schemas`: oefeningen per schema, met startgewicht, sets en reps.
- `gym_sessies`: één rij per training.
- `gym_sets`: één rij per set, gekoppeld via `sessie_id`.
- `fiets_ritten`: cardioritten.
- RLS staat bewust uit op deze tabellen en op `espresso_sessies` (Koffie); de openbare sleutel mag ze lezen en schrijven. De data is niet gevoelig en de apps hebben geen login voor de gewone functies. Besluit van Daad op 15-12-2026: stel RLS niet opnieuw voor en voeg geen login toe voor de gewone functies. Het dashboard blijft hier een waarschuwing over tonen; die is bekend.

## Login en AI-analyse

- Alleen de AI-analyse vraagt een login; de rest van de app niet. Eén keer inloggen per apparaat moet genoeg zijn.
- `dynamic-action` (Edge Function) accepteert alleen het token van het toegestane account. De openbare sleutel geeft 401, een ander account 403.
- Stuur bij de aanroep alleen `Content-Type`, `apikey` en `Authorization: Bearer <token>` mee.
- Sport deelt de login met Urenbank: zelfde domein, zelfde Supabase-project. De inloglink opent daarom `/urenbank/`.
- De Anthropic-sleutel staat alleen als secret `ANTHROPIC_API_KEY` in Supabase. Zet hem nooit in deze openbare repository.

## Valkuilen

- `gym_sets` heeft geen kolom `oefening_naam`, en de setkolom heet `set_nummer`. Haal de naam uit `ALLE_OEFENINGEN`.
- Het gewicht van set 1 wijzigen slaat dat gewicht meteen op als startgewicht in `gym_schemas`.
- Een nieuwe oefening met vaste gewichtsstappen hoort in `ALLE_OEFENINGEN` én `GEWICHT_REEKSEN`. Dumbbellgewichten zijn per arm.
- Beoordeel een nieuwe oefening ook in `KLACHTEN`: wat daar niet staat, toont het filter als geschikt.
- Een eigen programma staat niet in `gym_schemas`. De laatste keuze staat in `localStorage` (`sport_eigen_programma`), de sessie krijgt `schema_naam` "Eigen programma" en de klachten staan in `notities`.
- Alle apps op `daadwerkelijk.github.io` delen cache- en browseropslag. Verwijder alleen caches met voorvoegsel `sport-tracker-` en gebruik nooit `localStorage.clear()`: dat wist ook de login.
- Meldt GitHub Pages een deployment "in progress", start de deployment dan opnieuw in plaats van opnieuw te uploaden.
