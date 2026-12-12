# BLUE REAPER MUSIC

Telepíthető PWA zenelejátszó és ingyenes, készülékhangot használó dalszöveg-felolvasó.

## Funkciók
- MP3/WAV/M4A fájlok tartós tárolása az eszközön
- dalletöltés, cím szerkesztése, keresés, műfajszűrés, kedvencek és lejátszási lista
- dalszöveg, dalcím és stílus előkészítése Suno-generáláshoz
- dalszöveg felolvasása a böngésző vagy a készülék hangjával, API-kulcs nélkül
- a magyar hang automatikus előnyben részesítése, hangpróba és felolvasási sebesség beállítása
- GitHub Pages telepítés és PWA kezdőképernyős használat

A felolvasó beszédhang, nem énekel. Hangminősége a készülékre telepített beszédhangtól függ. Androidon a Beállítások → Szövegfelolvasás alatt telepíts magyar hangadatokat; ezután a hangválasztóban válaszd ki a megfelelő hangot.

Valódi énekelt dalhoz a Hangfelolvasó fülön másold ki a dalszöveget és a stílust, nyisd meg a Suno-t, majd a Custom módban illeszd be őket. Töltsd le a kész MP3-at, és add hozzá a Feltöltés menüben. A Suno ingyenes kerete változhat.

A zenék és borítók az eszköz IndexedDB tárhelyén maradnak, és nem kerülnek külső szerverre.
