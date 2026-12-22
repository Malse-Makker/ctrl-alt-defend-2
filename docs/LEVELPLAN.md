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
| 9 | The Paternoster | Mensen stappen in de lift en komen ergens anders weer uit (was Town Hall) | te doen |
| 10 | The Mail Room | Banden met de loop mee en ertegenin (was Boardroom II) | te doen |
| 11 | The Merger | Tapijt en hout blijven, nieuwe plattegrond | te doen |
| 12 | HR Room | Wachtkamer met een deur die opengaat als je aan de beurt bent | te doen |
| 13 | Server Room | Koude kamer | blijft |
| 14 | Release Night | Lampen met bewegingsmelder: licht waar iemand loopt | te doen |
| 15 | The Top Floor | Draaiend restaurant bij nacht: de ring draait onder je torens door (was Boardroom III) | te doen |

## Wat de regels kunnen

Alles staat als gegevens in het levelbestand (`src/sim/data/level-types.ts`) en is getest in `tests/floors.test.ts`.

1. `belts`: vloer die mensen meeneemt, mee of tegen, ook als ze stilstaan.
2. `stops`: iedereen staat even stil, en loopt daarna eventueel sneller (koffie).
3. `turn` en `carousels`: een tafel die draait en een band die rondgaat, met je torens erop.
4. Een derde getal bij een hoek van het pad: daar stappen mensen in de lift.
5. `crossings`, `shift` en zone `motion`: auto's en deuren, verhuisde wanden, lampen met een bewegingsmelder.
