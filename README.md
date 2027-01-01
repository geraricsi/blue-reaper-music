# BLUE REAPER MUSIC

Telepíthető PWA zenelejátszó, dalszöveg-szerkesztő és appon belüli AI-dal- és videógenerálás.

## Funkciók
- MP3/WAV/M4A fájlok tartós tárolása az eszközön
- dalletöltés, cím szerkesztése, keresés, műfajszűrés, kedvencek és lejátszási lista
- külön Zenekészítés és Videókészítés fül
- dalszöveg írása, szerkezeti minta beszúrása, dalcím és zenei stílus megadása
- énekelt dal és videó készítése külön-külön, a videóhoz a könyvtárban lévő dal kiválasztásával
- a kész énekelt dal automatikus mentése a helyi zenetárba, MP3-letöltéssel
- a generált videó MP4-letöltése közvetlenül az alkalmazásból
- GitHub Pages telepítés és PWA kezdőképernyős használat
- új, teljes emberi hangzású AI-belépőhang és gyorsítótárazott MP3
- prémium csomagok árinformációja: 1 hónap 1 200 Ft, 6 hónap 7 200 Ft, 1 év 14 400 Ft

A prémium árak jelenleg csak tájékoztató jellegűek; alkalmazáson belüli fizetés és előfizetés még nincs bekötve.

Írd meg a dalszöveget a **Dalírás** fülön, add meg a címet és stílust, majd válaszd az **Énekelt dal készítése** gombot. A dal automatikusan bekerül a zenetárba és MP3-ként letölthető. Videóhoz külön válassz egy könyvtárban lévő dalt és fotót, majd indítsd el a videógenerálást; az MP4 letölthető. A videókészítés nem indít új dalgenerálást. Mindkét funkció fal.ai szolgáltatót használ, és díjas lehet.

A könyvtár dalai letölthetők, és a címük szerkeszthető. Beállítás: [video-api/README.md](video-api/README.md).

A könyvtár zenéi és borítói az eszköz IndexedDB tárhelyén maradnak. Dal készítésekor a dalszöveg, a cím és a stílus; videókészítéskor a kiválasztott dal hangja és a fotó kerül a fal.ai szolgáltatásához. Csak olyan fotót és dalszöveget használj, amelyhez jogod van.

## Google-kereső

Az oldal engedélyezi a keresőrobotok indexelését. Sitemap: https://geraricsi.github.io/blue-reaper-music/sitemap.xml. A Google-találati megjelenés és annak ideje nem garantálható; gyorsításhoz add hozzá az URL-t a Google Search Console-hoz, igazold a tulajdonjogot, küldd be a sitemapet, majd kérj indexelést.
