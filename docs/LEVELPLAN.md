# Levelplan

De 15 vloeren krijgen elk een eigen vorm en één ding dat beweegt of verandert. Een vloer is klaar als je hem op een
plaatje zonder tekst herkent, en als je er anders bouwt dan op de vorige.

| # | Vloer | Wat er nieuw is | Stand |
|---|---|---|---|
| 1 | Reception | Poortjes waar iedereen even stilstaat | blijft |
| 2 | Coffee Corner | Rondje om een eiland. Bij de bar pakt iedereen koffie en loopt daarna sneller | klaar (0.20) |
| 3 | Presentation Room | Collegezaal met treden: hoger staan is verder kijken. De projector blijft | klaar (0.21) |
| 4 | Canteen | Twee keukens met een lopende band eromheen: torens op de band gaan rond. Lunchdrukte blijft | klaar (0.20) |
| 5 | Boardroom | De tafel in het midden is bouwgrond en draait na elke golf een kwartslag | klaar (0.20) |
| 6 | Work From Home | Slechte wifi en muren | blijft |
| 7 | The Car Park | Rotonde als bouwgrond, en auto's die het pad oversteken zodat mensen zich ophopen | klaar (0.21) |
| 8 | Hot Desks | De wanden verhuizen: om de drie golven loopt de route anders | klaar (0.21) |
| 9 | The Paternoster | Drie verdiepingen naast elkaar (was Town Hall). De lift brengt mensen van 4 naar 6 en dan omlaag naar jou op 5. Soms zit hij vast en hoopt iedereen zich op | klaar (0.23) |
| 10 | The Mail Room | Drie lopende banden (was Boardroom II). Om de vier golven draaien ze allemaal om | klaar (0.23) |
| 11 | The Merger | Tapijt en hout blijven. Twee deuren: iedereen loopt eerst door het verkeerde bedrijf. Bureau in het midden | klaar (0.23) |
| 12 | HR Room | Archief, wachtkamer en jouw kamer, met een deur ertussen die om de beurt opengaat | klaar (0.23) |
| 13 | Server Room | Koude kamer | blijft |
| 14 | Release Night | De route draait als een slak naar je toe. Lampen met bewegingsmelder: licht waar iemand loopt | klaar (0.23) |
| 15 | The Top Floor | Draaiend restaurant bij nacht (was Boardroom III): de buitenste ring draait elke golf een kwartslag, het midden staat stil | klaar (0.23) |

## Wat de regels kunnen

Alles staat als gegevens in het levelbestand (`src/sim/data/level-types.ts`) en is getest in `tests/floors.test.ts`.

1. `belts`: vloer die mensen meeneemt, mee of tegen, ook als ze stilstaan. Met `flip` draaien ze om de zoveel golven om.
2. `stops`: iedereen staat even stil, en loopt daarna eventueel sneller (koffie).
3. `turn` en `carousels`: een tafel die draait en een band die rondgaat, met je torens erop.
4. Een derde getal bij een hoek van het pad: daar stappen mensen in de lift. `rides` zegt of die omhoog of omlaag gaat, en een `crossing` van het soort `door` ervoor zet hem af en toe stil.
5. `crossings`, `shift` en zone `motion`: auto's en deuren, verhuisde wanden, lampen met een bewegingsmelder.
