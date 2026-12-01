# One More Minute — Aflevering 1: "Barefoot" (±90 s, Engels)

Toon: grappig, flirterig, spanning die opbouwt; cliffhanger. Stijl 2 (getekende animatiefilm). Castbladen `s2/cast-nastya-2.jpg`, `s2/cast-akke-1.jpg`.
Stemmen: elk personage één vaste stem in alle shots (zie "Stemmen" onderaan).

| # | Duur | Beeld | Geluid / dialoog | Tekst in beeld |
|---|---|---|---|---|
| 1 | 8 s | Close-up deurklink van een hostelbadkamer die hard rammelt, lichtslingers | Gerammel; gedempt, paniekerig: "Hello?! Is anyone out there?!" | Hook: "Bratislava. Summer. 25 minutes locked in." |
| 2 | 8 s | Akke blootsvoets op een bankje op de binnenkoer, bier in de hand, kijkt op | Akke, geamuseerd, tegen niemand: "...Is someone stuck in there?" | |
| 3 | 10 s | Binnen: Nastya trekt aan de deur, lacht van frustratie, gsm zonder bereik | Nastya: "This is not happening. This is NOT happening." | |
| 4 | 8 s | Akke staat aan de deur, roept erdoor | Akke: "Hey! Try pushing, not pulling." · Nastya (gedempt): "I AM pushing!" | |
| 5 | 10 s | Akke knielt, wrikt aan de klink, grijns | Akke: "Okay. On three. One... two..." | |
| 6 | 8 s | De deur vliegt open, zij valt in zijn armen. Stilte, blikken kruisen | Klik, deur, dan stilte; muziek valt weg | |
| 7 | 10 s | Close-ups om beurten | Nastya: "...Who are you?" · Akke: "The guy who saved you. Barefoot." Zij lacht | |
| 8 | 10 s | Bankje op de binnenkoer, zij naast hem, hij biedt zijn bier aan, zij drinkt | Akke: "So... where are you heading?" · Nastya: "Home. Kyiv." | |
| 9 | 10 s | Hij kijkt naar haar, zij houdt zijn blik vast | Akke: "Kyiv... never been." · Nastya, plagend: "Then come." | |
| 10 | 8 s | Zij staat op, loopt weg, kijkt over haar schouder; hij blijft verbouwereerd zitten | Nastya: "Train leaves at noon." | "Part 2 tomorrow" |

## Stemmen (probleem bij lange afleveringen)
Omni verzint per shot een stem. Over 10 shots klinkt Akke dan telkens anders. Twee proeven:
- A: Omni met een vaste stemomschrijving in elke prompt ("warm, low male voice with a light Flemish accent" / "soft female voice with a light Ukrainian accent").
- B: dialoog via ElevenLabs (Diederik voor Akke, Marlena voor Nastya, al gekozen), Omni maakt de lipsync op de juiste zin, daarna Omni-stem eruit en de ElevenLabs-stem erop.
We kiezen wat in de jury het best scoort, en daarna geldt het voor de hele reeks.

## Productie
- 10 beginbeelden via `gm_image` (Nano Banana 2.1, ±$0,05 per beeld; castbladen blijven Pro).
- 10 Omni-shots van 8–10 s, 720p: ±90 s × $0,07 ≈ $6,30.
- Montage met build_episode.py, filmqc, één jury-ronde.

## Beginbeelden (klaar, 1 dec, via gm_image)
Storage `social-media/loveke/films/lang/`: e01-s01, e01-s02, s03 = `test-gemini-nano-banana-2-1.jpg`, e01-s04, e01-s05, e01-s06, e01-s07a (Nastya close-up, Pro), e01-s07b (Akke over-the-shoulder, Pro), e01-s08, e01-s09, e01-s10.
Shot 7 = twee shots (7a zij: "...Who are you?", 7b hij: "The guy who saved you. Barefoot."), samen 11 Omni-shots.

## Stemmen klaar (1 dec, 23u)
ElevenLabs (Diederik = Akke, Marlena = Nastya), 13 zinnen in storage `social-media/loveke/films/lang/vo/e01-<a|n><scène>.mp3` + `.json` (woordtijden). Max 3 tegelijk bij ElevenLabs.
