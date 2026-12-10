# BLUE REAPER MUSIC — telefonos demó 0.1

Ez egy telepíthető webalkalmazás (PWA) demó, amelyet Android-telefonról is ki lehet próbálni.

## Mit tud?
- fekete-arany felület és BLUE REAPER arculat
- helyi hangfájl hozzáadása (MP3/WAV/M4A)
- lejátszás, keresés és műfajszűrés
- kedvencek és lejátszási lista
- 50 dalos demókeret
- opcionális borítókép és dalszöveg
- telepíthető kezdőképernyőre, ha HTTPS webhelyen van közzétéve

## Fontos korlátok
A demó a böngészőben fut. A kiválasztott zenék a telefon helyi böngészőjében tárolódnak, nem töltődnek fel online, és más eszközökön nem jelennek meg. A helyi böngészőadatok törlése adatvesztést okozhat. Ez nem biztonságos, többfelhasználós tulajdonosi feltöltőrendszer, és nem APK.

A valódi online verzióhoz Firebase Auth, Firestore, Storage, szerveroldali tulajdonosi jogosultság és tesztelés szükséges. A Flutter forrásprojekt külön csomagban készült.

## Android telefonról kipróbálás
1. A fájlokat HTTPS tárhelyre kell közzétenni (például GitHub Pages).
2. Nyisd meg az oldal HTTPS címét Chrome-ban.
3. Chrome menü → „Alkalmazás telepítése” vagy „Hozzáadás a kezdőképernyőhöz”.
4. Indítsd el a BLUE REAPER MUSIC ikonnal.

A ZIP-ben lévő fájl önmagában nem telepíthető APK.


## BLUE REAPER AI – demó
A Kezdőlap és Könyvtár mellett megjelent a BLUE REAPER AI fül. A helyi demó képes a telefonon tárolt katalógusból műfajokat és egyszerű zeneajánlásokat adni, valamint általános zenei ötletekkel segíteni. Ez még nem valódi, felhőalapú generatív AI. Ahhoz külön, szerveroldali API-kapcsolat és biztonságos kulcskezelés szükséges. API-kulcsot soha ne tegyél a nyilvános GitHub-repóba.
