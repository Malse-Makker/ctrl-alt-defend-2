# Stijl: de werkdag als licht

Een kantoor uit 1974 met de problemen van nu. Elke verdieping is een maquette op een notenhouten
plint, en de zon loopt in één werkdag door de ramen.

![Reception in de ochtend](01-ochtend.png)

## Vijf vaste keuzes

1. **De dag is het verhaal.** Golf 1 is 9 uur, de baas komt aan het eind van de middag. Het zonlicht
   schuift over de vloer, daarna gaan de lampen aan. Je ziet hoe ver je bent.
2. **Speelgoed van degelijk materiaal.** Afgeronde randen, halfglans, messing, noten, terrazzo.
   Elk model is code in Blender (`art/blender/`), met dezelfde bouwstenen.
3. **Eén luide kleur per ding.** Ondergrond en behuizing zijn warm grijs en crème. Tomaat, mosterd en
   petrol zijn voor wat ertoe doet. Upgradepaden hebben overal dezelfde kleur: pad 1 tomaat, pad 2
   petrol, pad 3 mosterd.
4. **De bediening is kantoorapparatuur.** Torens zijn toetsen op een toetsenbord, Focus is een
   naaldmeter, de tijd is een klapcijferklok, wie er komt staat op een strook telexpapier. Een
   gekozen toren opent een papieren blad.
5. **De camera kijkt recht de kamer in**, als bij een poppenhuis. Op een telefoon rechtop draait de
   kamer een kwartslag: de ingang boven, je bureau onder.

| Avond | Telefoon rechtop | Telefoon liggend |
|---|---|---|
| ![Avond](02-avond.png) | ![Rechtop](03-telefoon.png) | ![Liggend](04-telefoon-liggend.png) |

## Torens: elke upgrade is te zien

Trap 1 en 2 zetten iets op een vaste plek. Trap 3 zet er iets nieuws bovenop en kleurt de randen. Trap
4 kleurt de hele behuizing in de kleur van het pad. Er zijn 49 combinaties per toren en een test
controleert dat ze allemaal verschillen.

![Torens](05-torens.png)

## Collega's: herkenbaar vanaf de overkant

Eén luide kleur, één silhouet, één ding in de hand. Ze zijn 1,3 tegel hoog, zodat je ze boven de
meubels ziet.

![Collega's](06-collegas.png)

## Palet

| Naam | Kleur | Waarvoor |
|---|---|---|
| bone, putty | `#ece4d2` `#d8cdb4` | behuizing, papier, toetsen |
| ink, soot | `#1d2421` `#2b3330` | tekst, donkere apparatuur (groenzwart, nooit neutraal) |
| tomato | `#d8402a` | de hoofdknop, gevaar, pad 1 |
| petrol | `#0f5b5c` | looppad, tafelblad, pad 2 |
| mustard | `#dc9626` | geld, aandacht, pad 3 |
| walnut, brass | `#7a4a2b` `#c8985a` | meubels en randen |

Letters: National Park voor alles, Barlow Condensed voor cijfers op apparatuur.

## Niet doen

- Geen losse zwevende kaarten met ronde hoeken en een schaduw: het is papier, een toets of een kast.
- Geen kleurverlopen in tekst, geen neon, geen emoji.
- Geen puur grijs of puur zwart.
- Geen uitleg in beeld die het model zelf al laat zien.

## Snelheid

Gemeten met `tools/shot.ts`, zonder framelimiet, met schaduw, gloed en antialiasing aan:

| Scherm | Videochip | Beelden per seconde |
|---|---|---|
| 1440 x 810 | Intel UHD 630 (laptop zonder losse videokaart) | 86 |
| 390 x 844 | Intel UHD 630 | 82 |
| 844 x 390 | Intel UHD 630 | 95 |
