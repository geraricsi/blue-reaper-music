# BLUE REAPER MUSIC

Telepíthető PWA zenelejátszó, dalszöveg-szerkesztő és appon belüli AI-dal- és videógenerálás.

## Funkciók
- MP3/WAV/M4A fájlok tartós tárolása az eszközön
- dalletöltés, cím szerkesztése, keresés, műfajszűrés, kedvencek és lejátszási lista
- dalszöveg írása, szerkezeti minta beszúrása, dalcím és zenei stílus megadása
- egy fotóból énekes videó készítése a megadott dalszöveghez és stílushoz
- a kész énekelt dal automatikus mentése a helyi zenetárba, MP3-letöltéssel
- a generált videó MP4-letöltése közvetlenül az alkalmazásból
- GitHub Pages telepítés és PWA kezdőképernyős használat
- új, teljes emberi hangzású AI-belépőhang és gyorsítótárazott MP3
- prémium csomagok árinformációja: 1 hónap 1 200 Ft, 6 hónap 7 200 Ft, 1 év 14 400 Ft

A prémium árak jelenleg csak tájékoztató jellegűek; alkalmazáson belüli fizetés és előfizetés még nincs bekötve.

Írd meg a dalszöveget a **Dalírás** fülön, add meg a címet és stílust, válassz egy fotót, majd indítsd el az énekelt dal és videó generálását egy lépésben. A kész dal bekerül a zenetárba, MP3-ként letölthető; a videót MP4-ként töltheted le az eredmény mellett. A dal és a videó fal.ai szolgáltatón készül; használatához Cloudflare Worker és fal.ai API-kulcs kell, a generálás díjas.

A könyvtár dalai letölthetők, és a címük szerkeszthető. Beállítás: [video-api/README.md](video-api/README.md).

A könyvtár zenéi és borítói az eszköz IndexedDB tárhelyén maradnak. Generáláskor a dalszöveg, a cím, a stílus, a fotó és a létrehozott hang feldolgozásra kerül a fal.ai-nál. Csak olyan fotót és dalszöveget használj, amelyhez jogod van.

## Google-kereső

Az oldal engedélyezi a keresőrobotok indexelését. Sitemap: https://geraricsi.github.io/blue-reaper-music/sitemap.xml. A Google-találati megjelenés és annak ideje nem garantálható; gyorsításhoz add hozzá az URL-t a Google Search Console-hoz, igazold a tulajdonjogot, küldd be a sitemapet, majd kérj indexelést.
