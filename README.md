# BLUE REAPER MUSIC

Telepíthető PWA zenelejátszó és dalszöveg-szerkesztő, Suno-integrációval.

## Funkciók
- MP3/WAV/M4A fájlok tartós tárolása az eszközön
- dalletöltés, cím szerkesztése, keresés, műfajszűrés, kedvencek és lejátszási lista
- dalszöveg, dalcím és stílus előkészítése Suno-generáláshoz
- dalszöveg írása, szerkezeti minta beszúrása, dalcím és zenei stílus megadása
- dalszöveg, cím és stílus külön másolása a Suno megfelelő mezőibe
- GitHub Pages telepítés és PWA kezdőképernyős használat

Írd meg a dalszöveget a **Dalírás** fülön, add meg a stílust és a címet, majd másold át őket a [Suno](https://suno.com/create) megfelelő mezőibe. A Suno készíti el az énekelt dalt; az ingyenes kerete fiókhoz kötött és változhat. Töltsd le a kész MP3-at, és add hozzá a Feltöltés menüben.

A könyvtár dalai letölthetők, és a címük szerkeszthető. Képből, teljes dalhanggal énekes videó a fal.ai OmniHuman v2 modelljével készíthető a Dalírás fülön. Ehhez külön Cloudflare Worker és fal.ai kulcs kell; a videógenerálás díjas lehet. Beállítás: [video-api/README.md](video-api/README.md).

A könyvtár zenéi és borítói az eszköz IndexedDB tárhelyén maradnak. Videógeneráláskor a kiválasztott kép és dalhang elküldésre kerül a fal.ai-nak.

## Google-kereső

Az oldal engedélyezi a keresőrobotok indexelését. Sitemap: https://geraricsi.github.io/blue-reaper-music/sitemap.xml. A Google-találati megjelenés és annak ideje nem garantálható; gyorsításhoz add hozzá az URL-t a Google Search Console-hoz, igazold a tulajdonjogot, küldd be a sitemapet, majd kérj indexelést.
