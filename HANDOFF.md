# Handoff

Voor wie dit overneemt. Bijgewerkt: 2026-12-29.

## Stand

- **Live**: zie `VERSION`, op https://game.makkers.net. De proxy stuurt dat adres naar poort 8090. Versie 2 draait daar sinds
  2026-12-23 (`WEB_PORT` in `.env` op de server, `PORT` in `deploy/target` op de pc). De containers van versie 1 zijn gestopt
  en blijven bewaard. Terugzetten: `docs/VOOR-MICK.md`.
- **Klaar**: 15 levels met mini-games en bazen, titel, lift, resultaat, handboek, bewaren, geluid, teams, perks, promotie,
  Endless, Boss Rush, Ctrl+Alt+Del.
- **Klaar sinds 0.28**: Normal is flink zwaarder en afgesteld op echte rondes. Een goede speler (`banker`) heeft op vloer 1 nog
  1,5 keer ruimte en bovenin ongeveer 1. Wie meteen alles uitgeeft (`casual`) verliest vanaf vloer 5 meestal. Easy wint wie
  het handje volgt op elke vloer. Een extra speler in een team telt voor 35% (`TEAM_HP`).
- **Klaar sinds 0.26**: de kantoorkat, bekers om op te rapen, terugnemen, pijlen op de route, Today's job, stickers, passen voor
  meer spelers op één apparaat, voorlezen, installeren en spelen zonder verbinding, Easy in teams, lichtere torens op
  telefoons. Zie `docs/ONTWERP.md`, onder "Wat er elke dag anders is".
- **Klaar sinds 0.25**: te spelen zonder te lezen. Filmpjes op de kaarten, tekens boven hoofden en op toetsen, een wijzend
  handje, Easy of Normal, en eigen bazen voor vloer 9, 10 en 13. Hoe het werkt: `docs/ONTWERP.md`, onder "Zonder lezen".
- **Klaar sinds 0.24**: alle 16 torens vanaf nul opnieuw, met een catalogus in plaats van upgradepaden (vijf modellen, twee
  lijnen), goede buren en Employee of the Month. Het ontwerp en de denkregels staan in `docs/ONTWERP.md`: lees dat voordat
  je een toren of collega aanpast.
- **Klaar sinds 0.23**: alle vloeren hebben een eigen vorm en één ding dat beweegt (`docs/LEVELPLAN.md`), en het titelscherm
  is een bureau met drie reuzentoetsen. Dat bureau is gewoon een level met nummer 0 (`levels/title.ts`, `open: true`).
- **Balans**: elke vloer heeft een doel, de *ruimte*: hoeveel zwaarder iedereen mag worden voordat de dag verloren is. Die
  loopt van 1,5 op vloer 1 naar 1,05 op vloer 15, gemeten met twee goede spelers: `banker` (eerst koffie, dan torens) en
  `follower` (doet wat het handje zegt, en dat spaart). Binnen een dag is de ochtend rustig en de middag krap. De werkwijze:
  0. `tools/rounds.sh --version 0.28.0` toont wat echte spelers deden: Focus, geld, torens, waar het misging. Begin daar. De
     bots zeggen hoe vloeren zich tot elkaar verhouden, de echte rondes zeggen of het geheel te zwaar of te licht is.
  1. `npx tsx tools/worth.ts` laat zien wat een toren per Coffee waard is (`ONE=1` tegen één zware collega).
  2. `npx tsx tools/tune.ts all 6` laat twee soorten spelers elke vloer spelen en schrijft het gewicht per golf en het geld naar
     `tools/heft.json`. `KEEP=1 npx tsx tools/boss.ts all 2` doet hetzelfde voor de bazen. Samen een minuut of tien.
  3. `npx tsx tools/waves.ts all write` zet dat in de levels. Wie er komt staat in `tools/themes.ts`.
  4. `KEEP=1 npx tsx tools/level.ts all 5` speelt meer dagen en zet elke vloer precies op zijn doel. Daarna weer stap 3.
  5. `npx tsx tools/difficulty.ts all 2` meet het na, met `EASY=1` voor een makkelijke dag. `tools/crowd.ts` doet teams.
  `tests/balance.test.ts` bewaakt de randen: elke vloer is te winnen, en alleen Staplers is nooit genoeg vanaf vloer 3.
  Pas de golven in de levels niet met de hand aan: de volgende keer afstellen overschrijft ze.
- **Snelheid** (deze pc, 0.24, 32 torens met alle modellen door elkaar en 36 collega's): 48 beelden per seconde op 1440x810,
  103 op telefoonformaat. Nog niet op een echte telefoon gemeten.
- **Download**: `towers.bin` is ingepakt 2,2 MB. Telefoons halen `towers.s.bin`. Bouw ze altijd samen:
  `build.py -- towers towers.s`. Een test vergelijkt de onderdelen.

## Waar staat wat

- `src/sim/`: de regels. Geen browser, geen toeval buiten de zaadjes in de spelstand.
- `src/render/`: het beeld. `src/game/`: een ronde (invoer, beeld, HUD). `src/ui/`: schermen en HUD.
- `src/app/`: app, schermvolgorde (`flow.ts`), bewaren, beeldsnelheid. `src/audio/`: geluid en muziek.
- `art/blender/`: alle modellen in code. `server/relay`: rondecijfers en feedback.
- `server/mp/` en `src/net/`: teams. De server speelt het echte spel en stuurt een logboek; `src/net/protocol.ts` legt uit hoe.

## Volgende stappen

1. `tools/rounds.sh --version 0.28.0` zodra er een paar rondes gespeeld zijn: wint iedereen nog steeds alles, dan `FIRST` en
   `LAST` in `tools/tune.ts` lager. Verliest iedereen al onderin, dan hoger.
2. Laten spelen door iemand die geen Engels leest, en kijken waar het hapert.
3. Meten op een echte telefoon, geluiden naluisteren, minder driehoeken per toren.
4. Voorlezen en installeren proberen op een echte iPhone en Android-telefoon.

## Hoe werk je hier

- `npm run dev` (5180), `npm run check`, `npx tsx tools/shot.ts uit.png "/?hour=17" 1440x810`.
- Spelen per script met beelden: `npx tsx tools/drive.ts 1440x810 uitmap "/?floor=1" "eval skip(200); wait 900; shot a"`.
  In dev staan `app`, `flow` en `skip(seconden, bot)` op `window`. `FREE=1` zet vsync uit: goed voor fps meten, slecht voor
  tijd (beelden komen dan in stoten).
- Na een wijziging aan de HUD of het startgeld: speel een paar vloeren na met `tools/follow.ts` op 390x844, 844x390 en
  1440x810. De tests in de simulatie zien niet dat een knop buiten beeld valt.
- Kan iemand die niet leest dit spelen: `npx tsx tools/follow.ts 7 390x844` (vloer, scherm). Hij doet alleen wat het handje
  toont.
- Zonder verbinding: `public/sw.js` werkt alleen in de echte build. Alles met `?v=` of een hash in de naam komt uit de bewaarde
  bestanden, de pagina zelf eerst van de server.
- Meer spelers: `localStorage` heeft per pas een eigen `cad2.profile.N` en `cad2.save.N`, `cad2.who` zegt wie er speelt.
- App-iconen: `npx tsx tools/icons.ts`.
- Teams testen: `npm run mp` naast `npm run dev`, dan `npx tsx tools/team.ts uitmap` (twee browsers spelen samen een dag).
- Modellen van dichtbij: `/tools/sheet.html?m=towers/coffee/a5,people/courier`.
- Modellen staan ingepakt op schijf (`squeeze` in `art/blender/pack.py`, `unsqueeze` in `src/render/pack.ts`).
- Modellen bouwen: `npx tsx tools/export-levels.ts`, daarna
  `blender -b --factory-startup --python art/blender/build.py -- people towers movers items level:1`
  (`--draft` voor snel kijken).
- Uitbrengen: `VERSION` en `CHANGELOG.md` bijwerken, committen, `tools/release.sh`. Het adres van de
  server staat in `deploy/target` (niet in git, zie `tools/deploy.sh`).
- Besluiten: `docs/BESLUITEN.md`. Vragen voor mick: `docs/VOOR-MICK.md`.

## Valkuilen

- Headless Chrome: `--use-angle=gl-egl` is de Intel-chip, `vulkan` de losse kaart.
- Een nieuwe `iPos`-buffer vraagt een nieuwe vertex array: daarom `geo.dispose()` in `puppets.ts`.
- Het alfakanaal van het beeld is de gloed. Doorzichtige dingen moeten alfa met rust laten.
- Mislukt een Blender-build, dan blijft de oude `.bin` staan: kijk in de uitvoer voordat je naar plaatjes kijkt.
- Korte klassenamen botsen snel over schermen heen (`.go`, `.fl`): zoek eerst of een naam al bestaat.
- Zet nooit een `types`-blok in `nginx.conf` en geen `add_header` in een `location`.
