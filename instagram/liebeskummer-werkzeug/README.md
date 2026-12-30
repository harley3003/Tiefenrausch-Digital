# Liebeskummer-Serie: Bauwerkzeug

`node build.js ../liebeskummer-tagN` liest `tag.json` im Zielordner und erzeugt dort:
- `Liebeskummer-TagN-1.jpg` … (Karussell, 1080×1350)
- `reel.mp4` (1080×1920, 30 fps, Musik fest eingebaut)

Fotos liegen als `foto-*.jpg` im Zielordner (Unsplash, ca. 1600 px breit). Musik: Pfad `musik` in `tag.json`, relativ zum Zielordner.
Text: `\n` = Zeilenumbruch. Zeilenarten: `w` weiß, `g` gold groß, `s` klein, `k` Kennzeile, `l` Listenpunkt.
Braucht: node mit Playwright, ffmpeg.
Reel-Szenen: `sofort: true` zeigt den ganzen Text ab dem ersten Bild, `zoom` stellt die Stärke der Bildbewegung ein (Standard 0.09).
Zeilenart `n` (nur Reel) tippt den Text Buchstabe für Buchstabe, `tempo` = Buchstaben pro Bild (Standard 1). Dazu `sofort: true` setzen.
Zeilenart `c` ist eine Nachrichtenblase (tippt sich im Reel wie `n`), `z` die kleine Zeile darunter, z. B. „Gelesen · 23:52“, die im Reel nach dem Tippen erscheint.
