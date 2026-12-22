# Besluiten

Nieuwste bovenaan. Per besluit: datum, wat, waarom.

| Datum | Wat | Waarom |
|---|---|---|
| 2026-12-22 | De torens opnieuw ontworpen: 16 in plaats van 14, en elke toren doet iets wat geen andere doet. Vijf mailtorens zijn samen één Auto-Reply geworden. Nieuw: Typewriter, Take a Number, Landline, Desk Fan, Overhead Projector, Copier en Internal Mail | mick: "je mag echt ook die dingen reworken". Vijf van de veertien torens deden hetzelfde: een mailtje sturen |
| 2026-12-22 | Kantoordingen als bediening: het snoer van de Landline leg je zelf over het pad, de Desk Fan en de Copier draai je | Plaatsen is dan een keuze over de vorm van het pad, en niet alleen "zo dicht mogelijk bij" |
| 2026-12-22 | Hulp aan andere torens zit nu bij de Coffee Machine (koffieronde) en de Copier. De Motivational Poster is weg | Een toren die alleen maar getallen van buren verhoogt, is saai om neer te zetten |
| 2026-12-22 | De levels worden ook opnieuw ontworpen, elk met een eigen vorm en een eigen ding dat beweegt. Plan staat in `docs/LEVELPLAN.md` | Alle 15 plattegronden bleken bijna dezelfde lussen als in versie 1, de Boardroom zelfs drie keer |
| 2026-12-22 | Recognition geef je uit in de snoepautomaat: acht dingen in rij A, vier in rij B na de eerste promotie. Ze gelden alleen als je alleen speelt | In een team zou de speler met de meeste perks het voor iedereen makkelijk maken |
| 2026-12-22 | Promotie: Colleague na verdieping 5 (Endless en rij B), Senior Colleague na 10 (Boss Rush), Specialist na 15. Elke keer 25 Recognition | Er is steeds iets nieuws in zicht, ook na het laatste level |
| 2026-12-22 | Endless en Boss Rush betalen alleen voor een nieuw record: 1 Recognition per 3 nieuwe golven, 2 per nieuwe baas | Steeds hetzelfde stukje overspelen levert dan niets op |
| 2026-12-22 | Multiplayer: de server stuurt een logboek ("12 stappen, dan zet speler 2 een toren neer") en elke browser speelt dat na. Elke 3 seconden een controlegetal; klopt het niet, dan komt er een verse kopie | Weinig data, vloeiend beeld, en valsspelen kan niet: de server beslist |
| 2026-12-22 | In een team praat je met vaste zinnen en een aanwijzer op de vloer, geen vrije tekst | Snel op een telefoon, en vreemden kunnen elkaar niet uitschelden |
| 2026-12-22 | Verlaat iemand het team, dan gaat zijn Coffee naar de rest en zijn zijn torens van iedereen | Het team kan door zonder dat er dode torens staan |
| 2026-12-22 | De golven van level 6 tot 15 zijn gemaakt uit een thema per level en daarna met bots op sterkte gebracht (`tools/waves.ts`) | Elk level zijn eigen soort drukte, en de moeilijkheid is gemeten in plaats van gegokt |
| 2026-12-22 | Collega's betalen op latere vloeren iets minder of meer (`pay` per level) | Zwaardere golven werden niet moeilijker omdat ze ook meer opleverden |
| 2026-12-22 | Town Hall: twee deuren, maar één gedeeld gangpad naar je bureau | Twee losse paden waren niet te winnen |
| 2026-12-22 | Release Night loopt van 20.30 uur tot zonsopkomst | Het enige nachtlevel; je ziet het buiten licht worden als je wint |
| 2026-12-22 | Levels opnieuw getekend: het pad kan nu ook naar links, rechts of naar jou toe bij je bureau aankomen | Elke vloer krijgt een eigen vorm (spiraal in de kantine, ronde om de tafel in de Boardroom) |
| 2026-12-22 | De klusjes zijn kaartjes aan de rand van het scherm: twee schuiven (projector), kabels leggen, een HR-formulier, een telefoon ophangen | Het spel loopt door terwijl je het klusje doet; je ziet de vloer altijd |
| 2026-12-22 | De winkel toont alle torens die je tot en met dit level hebt vrijgespeeld | Zoals versie 1, en je ziet per level precies wat er nieuw is |
| 2026-12-22 | Levels die nog niet af zijn zitten al in de code maar niet in het spel (`READY` in `levels/index.ts`) | Dan kan er steeds een level uitgebracht worden terwijl de volgende al in de maak zijn |
| 2026-12-22 | Alleen hoge meubels houden het zicht tegen (kasten, wanden, zuilen), lage niet | Je ziet aan het voorwerp zelf of een toren eroverheen kijkt; niemand hoeft een lijstje te onthouden |
| 2026-12-22 | Een golf eerder starten levert Coffee op: 1 per 4 seconden die je overslaat | Goede spelers wachten niet, en durven wordt beloond |
| 2026-12-22 | Ctrl+Alt+Del: alles staat 2,5 seconde stil, de zwaarste collega (geen baas) verdwijnt, bazen verliezen 8%. Afkoeltijd 80 seconden, eerste keer na 30 seconden, gedeeld door het team | Een noodknop die een ronde kan redden, maar niet de verdediging vervangt |
| 2026-12-22 | Nieuwe collega: The Birthday, met taart. Geneest iedereen binnen 2 tegels | Dwingt je om iemand anders dan de voorste te kiezen |
| 2026-12-22 | Boss Rush: 11 bazen achter elkaar, 260 Coffee om mee te beginnen. Endless: golven uit een formule, elke 10e een baas | Twee eindspellen zonder extra levels te hoeven bouwen |
| 2026-12-22 | Een ronde wordt bij elke golf bewaard en kun je later afmaken | Een ronde duurt 6 tot 15 minuten; op een telefoon word je gestoord |
| 2026-12-22 | Recognition bij opnieuw spelen: het verschil met je beste ronde, en minstens 2 | Steeds hetzelfde makkelijke level spelen is dan niet de snelste weg |
| 2026-12-22 | Geluid en muziek worden live gemaakt in de browser, zonder geluidsbestanden | Eigen werk, geen download, en de muziek kan meegaan met hoe druk het is |
| 2026-12-22 | Liftdeuren tussen de schermen, een personeelspas bij elke nieuwe collega | Laden valt niet op, en je leert de collega kennen op het moment dat hij binnenloopt |
| 2026-12-22 | Het spel meet zelf de beeldsnelheid en tekent minder pixels als het te traag wordt | Oude laptops en telefoons doen dan mee zonder dat iemand een instelling hoeft te zoeken |
| 2026-12-22 | Stijl: "de werkdag als licht", kantoor uit 1974 met de problemen van nu. Zie `docs/style/STYLE.md` | Moet in een oogopslag anders zijn dan versie 1 en dan andere tower defenses |
| 2026-12-22 | De camera kijkt recht de kamer in (poppenhuis), niet schuin isometrisch | Vult een breed scherm beter, en op een staande telefoon draait de kamer een kwartslag |
| 2026-12-22 | Een level is een werkdag: golf 1 is 9 uur, de baas komt aan het eind van de middag. Het zonlicht schuift mee | Je ziet hoe ver je bent zonder naar een teller te kijken |
| 2026-12-22 | Multiplayer: de server draait de simulatie en stuurt opdrachten met een tijdstempel; elke browser rekent mee en wordt gecontroleerd met een checksum | Vloeiender beeld en veel minder dataverkeer dan 10 momentopnames per seconde |
| 2026-12-22 | De hele spelstand is gewone data (JSON) | Opslaan, hervatten na een refresh en opnieuw verbinden werken dan met dezelfde code |
| 2026-12-22 | Engine: Three.js + TypeScript met eigen shaders. Zie `docs/ENGINE.md` | Kleinste download, zelfde code op de server, volledig vanaf de command line |
| 2026-12-22 | Taal: spel, commits en changelog in het Engels; documenten voor mick in het Nederlands | Opdracht van mick. `CLAUDE.md` zegt "schermtekst in het Nederlands", maar de opdracht voor dit spel zegt expliciet Engels |
| 2026-12-22 | Poort 8092 op OVH | Vrij; 8090 is van versie 1 |
