# Torens en collega's

Eén regel voor alles: **een voorwerp doet wat het in een echt kantoor ook doet, alleen veel te goed.** Kun je niet in één
zin uitleggen waarom een toren iemand tegenhoudt, dan klopt de toren niet.

Een toren is iets van je bureau waarmee je je aandacht bij je werk houdt: het zegt "nu even niet", het stuurt iemand
terug, of het geeft iemand anders iets te doen.

Zo toetsen we elk ding:

1. De naam is de gewone naam van het voorwerp. De grap staat in de quote.
2. Een beter model is hetzelfde voorwerp, alleen groter of gekker. Je ziet het verschil van een afstand.
3. Elke lijn heeft één idee. Kun je de lijn niet in twee woorden noemen, dan is het geen lijn.
4. Een collega heeft één gewoonte, en die zie je aan wat diegene draagt.
5. Wat helpt, volgt uit die gewoonte. Je kunt het raden zonder het handboek.

## De catalogus

Upgraden is bestellen uit de catalogus van de kantoorhandel.

- Elke toren heeft vijf modellen. Model 2 is overal hetzelfde ding in het beter. Bij model 3 kies je één van twee lijnen,
  en die lijn loopt door tot model 5. Dat zijn acht modellen per toren, 128 in totaal.
- **Van model 5 is er één.** Je mag van elke lijn één laatste model hebben. Een tweede kopen kan pas als je de eerste
  verkoopt.
- **Goede buren.** Vier torens helpen wat er direct naast staat (de acht tegels eromheen): Coffee Machine (sneller),
  Headphones (kan niet uitgezet worden), Desk Lamp (ziet wie zich verstopt en reikt verder) en de drukkerijlijn van de
  Copier (harder, sneller en goedkoper bestellen). Van elke soort hulp telt de beste.
- **Employee of the Month.** Aan het begin van golf 6, 11, 16 enzovoort krijgt de toren die sinds de vorige keer het meeste
  deed een ster: 10% meer schade, voor de rest van de dag. Sterren tellen op.

De regels staan in `src/sim/data/towers.ts`. Een test vergelijkt elk getal in een tekst met wat het model echt doet.

## De regels die ze delen

- **DIGITAL** heeft een lijn of een chip: Computer, Headphones, Telephone. De rest is **PHYSICAL**, behalve wat geen schade
  doet.
- **Doos**: wie een doos draagt, heeft zijn handen vol. Nietjes en los papier ketsen af. Een mail lezen of de telefoon
  opnemen lukt niet. Geluid, licht, een natte vloer en een plakbriefje trekken zich niets van de doos aan. Iets zwaars
  slaat hem kapot: stempel, zware nietmachine, telefoonboeken, bureaustoel. De papierversnipperaar eet hem op.
- **Verstopt**: iemand die zich achter een plant verschuilt. Wat moet mikken, ziet een plant.

## Torens

| Toren | Wat hij doet, en waarom | Lijn links (3, 4, 5) | Lijn rechts (3, 4, 5) |
|---|---|---|---|
| Coffee Machine | Zet Coffee | Espresso bar: Espresso Machine, Barista Bar, The Roastery | Vending: Vending Machine, Snack Machine, The Canteen Wall |
| Stapler | Schiet nietjes, één persoon tegelijk | Electric: Electric Stapler, Double Header, The Bindery | Heavy duty: Heavy-Duty Stapler, Block Stapler, The Annual Report |
| Computer | Mailt dat je er niet bent; mensen sturen het door | Reply all: Mailing List, Tape Drive, The Mainframe | Long mails: Read Receipt, Dot Printer, Terms and Conditions |
| Headphones | Iedereen weet wat een koptelefoon betekent | Louder: Hi-Fi Amplifier, Record Player, The Wall of Sound | Quieter: Noise Cancelling, Listening Booth, The Pod |
| Rubber Stamp | Stempelt DENIED op wie ernaast loopt | Denied: Brass Stamp, Final Notice, The Big No | In triplicate: Self-Inking Stamp, Date Stamp, The Registry |
| Sticky Notes | Plakt een briefje op iemand; wie er een draagt is een makkelijker doel | To do: Urgent, Kick Me, The Planning Wall | Super sticky: Super Sticky, Both Shoes, Head to Toe |
| Wet Floor Sign | Dweilt een stuk looppad, mensen glijden uit | Slippery: Green Soap, Floor Polisher, Freshly Waxed | Loose wires: Extension Cord, Socket Tower, Short Circuit |
| Paper Bin | Gooit proppen naar een plek die jij kiest | Bigger things: Phone Books, Typewriters, The Office Safe | More paper: Three at Once, Overflow, Paper Avalanche |
| Paper Shredder | Trekt papieren uit handen en eet ze op | Confetti: Cross-Cut, Party Shredder, Ticker Tape | Industrial: Wide Slot, Archive Shredder, The Disposal Unit |
| Telephone | Belt iemand, waar die ook loopt | Please hold: On Hold, Hold Music, The Switchboard | Direct line: Direct Line, Long Distance, The Red Phone |
| Desk Fan | Tegenwind | Storm: Floor Fan, Wind Machine, The Hurricane | Paper storm: Loose Papers, Quarterly Figures, The Archive, Airborne |
| Desk Lamp | Schijnt in iemands gezicht, steeds heter | Third degree: Interrogation Lamp, Studio Lamp, The Spotlight | More light: Twin Lamp, Four Arms, The Ceiling |
| Calendar | Geeft iemand een andere datum: terug naar de deur | Another time: Next Week, Next Quarter, Next Year | Meetings: Stand-Up, Weekly Meeting, The All-Hands |
| Copier | Kopieert de toren ernaast | Enlarge: Colour Copies, Enlarger, Better Than the Original | Print shop: User Manuals, Print Shop, The Engineer Stays |
| Office Chair (special) | Rolt een rechte baan door iedereen heen | Executive: Executive Chair, Leather Recliner, The Chairman | Chair race: Swivel Chair, Racing Stripes, The Grand Prix |
| Water Cooler (special) | Mensen blijven kletsen tot de fles leeg is | Gossip: Office Gossip, Did You Hear, The Scandal | Free drinks: Two Taps, Lemonade, The Punch Bowl |

## Collega's

| Collega | Gewoonte | Wat je ziet | Wat helpt |
|---|---|---|---|
| Intern | Zwak, komt nooit alleen | Rugzak, badge | Alles |
| New Hire | Drie stagiairs waard | Ballon van het team, naamsticker, prijskaartje aan de mouw | Een beter model |
| Courier | Razendsnel, op wieltjes | Rolschaatsen, helm | Wind en duwen: gaat twee keer zo ver |
| Long Coat | Twee stagiairs in één jas | Te lange jas, twee hoofden | Iets erachter voor de twee |
| Archivist | Loopt achter een doos | Archiefdoos | Zware of niet-vliegende torens |
| Safety Officer | Helm en hesje: PHYSICAL doet een derde | Helm, hesje, klembord | DIGITAL |
| Old Hand | Heeft geen mail en geen mobiel: DIGITAL doet een kwart | Vest, krant, pijp | PHYSICAL |
| Ficus | Verstopt zich achter een plant | Grote plant met benen | Koptelefoon, stempel, natte vloer, ventilator |
| IT Guy | Zet elke DIGITAL toren in de buurt uit en aan | Rol kabel, losse stekker, toetsenbord onder de arm | PHYSICAL |
| Speakerphone | Zo luid dat alles op hem mikt | Telefoon voor de mond | Torens die een groep raken |
| Home Baker | Koekjes: iedereen eromheen knapt op | Bakplaat met koekjes, schort, kerstmuts | Eerst weg |
| Tour Guide | Iedereen eromheen loopt door | Vlaggetje, zonnehoed, folders | Eerst weg |
| Sleepyhead | Slentert, tot je hem wakker maakt. Dan rent hij | Slaapmasker, wekker, sloffen | Eén harde klap |

Bazen houden één taak die bij hun baan hoort: de omroeper roept mensen op, de monteur zet je koffieapparaat stil, de
presentator verstopt zich achter elke nieuwe slide, de piccolo van de lift belt en iedereen om hem heen springt vier tegels vooruit, de
postmeester gooit een pakket op je beste toren (tik erop en hij doet het weer), de systeembeheerder kopieert de sterkste
collega naast zich, de facilitair manager laat twee van je torens van plek wisselen, de schoonmaker haalt alles van de vloer, de micromanager kijkt mee over
de schouder van je torens, HR onderzoekt de toren waar je het meeste aan uitgaf, en de projectleider jaagt iedereen op.

## Zonder lezen

Iemand die geen Engels leest moet alles kunnen snappen. Zo doet het spel dat:

- **Kaart van een collega**: twee filmpjes, een met een kruis en een met een vinkje. Eronder de torens die helpen.
- **Kaart van een toren**: een filmpje van de toren aan het werk, wat hij kan, en tegen wie hij wel en niet helpt.
- **Tekens**: `src/ui/signs.ts`. Een nieuwe gewoonte krijgt een teken, een zin in `SAY`, een antwoord in `src/sim/fit.ts`
  en twee filmpjes in `src/game/acts.ts`. `npm run check` klaagt als er een ontbreekt.
- **Het handje**: `src/game/guide.ts` wijst, `src/sim/advice.ts` bedenkt wat de beste volgende stap is.
- **Een beter model**: balkjes voor en na, en een groene pijl boven torens die je kunt betalen.

Controleren: `npx tsx tools/follow.ts 7 390x844` speelt een vloer als iemand die alleen doet wat het handje toont, met een
echte vinger of muis.
Hetzelfde met voorlezen aan (`src/ui/voice.ts`): kaarten, notities en de zin bij het handje worden dan uitgesproken.

## Wat er elke dag anders is

- **De kat** (`leak()` in `src/sim/systems/foes.ts`): houdt de eerste tegen die bij je bureau komt en slaapt dan 90 seconden.
  Bazen loopt ze voorbij. In de filmpjes op de kaarten slaapt ze altijd, anders klopt het kruis niet.
- **Bekers**: ongeveer een op de zes collega's laat er een staan, tien seconden lang.
- **Today's job** (`src/app/today.ts`): de datum schudt de verdiepingen, en jij krijgt de eerste die je al gehaald hebt. De regel
  van die dag komt uit `src/sim/twists.ts`. Een nieuwe regel test je met `npx tsx tools/twists.ts`. Is hij op een vloer niet
  leuk, zet die vloer dan in `not`.
- **Stickers** (`src/app/stickers.ts`): een plaatje, een getal en hoe ver je bent. Wat je op een dag deed telt `remember()`
  bij elkaar in `Profile.tally` en `Profile.done`.
