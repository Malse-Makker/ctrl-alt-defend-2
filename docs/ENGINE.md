# Engine: Three.js + TypeScript, met eigen shaders

Datum: 2026-12-22

## Keuze

1. **Three.js + TypeScript + Vite** voor het beeld.
2. **Eigen shaders** in plaats van de standaardmaterialen van Three.js.
3. **Blender headless** voor alle modellen en voor vooraf berekend licht (de bake).
4. **De simulatie is losse TypeScript** zonder scherm. Browser, server, tests en bots draaien exact dezelfde code.

## Waarom

| Eis | Three.js + TS | Godot 4 web | Babylon.js | Bevy (WASM) |
|---|---|---|---|---|
| Helemaal vanaf de command line | ja | ja | ja | ja |
| Eerste download | rond 0,3 MB code | rond 10 MB of meer engine | rond 1 MB code | rond 10 MB of meer |
| Zelfde simulatie op de server | ja, zelfde bestand | aparte headless Godot | ja | ja, in Rust |
| UI scherp, toegankelijk en testbaar | HTML/CSS | tekent alles zelf | HTML/CSS | tekent alles zelf |
| Telefoons | goed | wisselend | goed | wisselend |

De downloadgroottes van Godot, Babylon en Bevy zijn schattingen; ik heb ze hier niet gemeten.

Versie 1 draaide ook op Three.js. Dat die er vlak uitzag lag aan de materialen en het licht. Daar zit dus het werk: gebakken licht, een zon die door de ramen schuift, zachte schaduwen en gloed.

## Wat je opgeeft

- Geen editor om in te slepen. Levels en modellen zijn code en data.
- Geen kant-en-klare physics, deeltjes of animatiesysteem. Die maak ik zelf, klein en precies.
- Eigen shaders zijn meer werk en moeten op echte telefoons getest worden.

## Hoe het snel blijft

- Een level is een paar tekenopdrachten: alle meubels zitten in een model.
- Collega's en torens zijn "poppen": hun armen, benen en draaiende delen bewegen in de vertex-shader, en ze worden per soort in een keer getekend.
- Het dure licht (schaduw in hoeken, lampen) is vooraf uitgerekend in Blender.
- Drie kwaliteitsstanden, en de resolutie zakt vanzelf als de framerate zakt.
- Meten gebeurt in headless Chrome op de Intel UHD 630 van deze pc. Dat is een laptop zonder dure videokaart.
