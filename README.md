# TSV Schornbach – Social Media Studio

Kleine Web-App für die Social-Media-Betreuung des Tischtennisvereins TSV Schornbach
(Instagram & Facebook). Nach jedem Spiel: Ergebnis eintragen, Foto hochladen –
die App liefert dir Caption-Vorschläge, weitere Content-Ideen für Story/Feed und
passende Hashtags. Optional kann direkt über die offizielle Meta Graph API auf
Instagram und/oder der Facebook-Seite gepostet werden.

## Features

- **Content-Ideen**: Mehrere Caption-Vorschläge pro Ergebnis (Sieg/Niederlage/Unentschieden,
  erkennt knappe Spiele), plus rotierende allgemeine Content-Ideen (Reels, Story-Umfragen,
  Interviews, Behind-the-Scenes ...), sodass du bei jedem Aufruf neue Anregungen bekommst.
- **Hashtag-Empfehlung**: Mischung aus Vereins-/Ortstags, ergebnis- und ligaspezifischen
  Tags sowie überregionalen Tischtennis-Hashtags.
- **Direktes Posten**: Über die offizielle Meta Graph API auf Instagram (Business/Creator-Konto)
  und/oder eine Facebook-Seite, sobald Zugangsdaten hinterlegt sind.

## Wichtig zum direkten Posten auf Instagram/Facebook

Automatisiertes Posten ist **nur über die offizielle Meta Graph API** möglich – ein
Login mit normalem Benutzernamen/Passwort und "automatisches Klicken" wird von Instagram
nicht erlaubt und unterstützt diese App bewusst nicht. Für die API brauchst du:

1. Ein **Instagram Business- oder Creator-Konto**, verknüpft mit einer **Facebook-Seite**.
2. Eine **Meta-Developer-App** unter https://developers.facebook.com/ (Produkt "Instagram Graph API"
   bzw. "Facebook Login for Business" hinzufügen).
3. Einen **langlebigen Access Token** mit den Berechtigungen
   `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`.
4. Die **IG User ID** deines Instagram-Kontos sowie die **Facebook Page ID** (beide über den
   Graph API Explorer oder `GET /me/accounts` abrufbar).

Diese Werte trägst du in die `.env` ein (siehe `.env.example`). Ohne diese Konfiguration
funktionieren Content-Ideen und Hashtags trotzdem – nur der "Direkt posten"-Button zeigt
dann eine klare Fehlermeldung, was noch fehlt.

Zusätzlich muss die App **öffentlich erreichbar** sein (`PUBLIC_BASE_URL`), da Instagram/Facebook
das hochgeladene Bild per URL abrufen – rein lokal (`localhost`) funktioniert das Posten nicht,
wohl aber das Generieren von Ideen und Hashtags.

## Setup

```bash
npm install
cp .env.example .env
# .env nach Bedarf ausfüllen
npm start
```

Die App läuft danach auf http://localhost:3000.

## Live hosten (Deploy über GitHub)

GitHub selbst (z. B. GitHub Pages) kann nur statische Dateien ausliefern – diese App
braucht aber einen laufenden Node-Server (API-Routen, Foto-Upload, geheime Zugangsdaten
für Instagram/Facebook). Der einfachste Weg ist daher ein Hosting-Dienst, der sich mit
deinem GitHub-Repo verbindet und bei jedem Push automatisch neu deployed. Diese App ist
für **Render.com** vorbereitet (`render.yaml`, kostenloser Tarif):

1. Repo auf GitHub pushen (bereits erledigt für diesen Branch).
2. Auf https://render.com mit GitHub-Account einloggen und **"New +" → "Blueprint"** wählen.
3. Das Repo `larsbuchner13-cmd/Tischtennis-Social-Media-Studio` auswählen – Render erkennt
   die `render.yaml` automatisch und richtet einen Web-Service ein.
4. Nach dem ersten Deploy im Render-Dashboard unter **Environment** die Variablen ausfüllen:
   - `PUBLIC_BASE_URL` → die von Render vergebene URL (z. B. `https://tsv-schornbach-social-media-studio.onrender.com`)
   - `IG_USER_ID`, `IG_ACCESS_TOKEN`, `FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN` → siehe Abschnitt oben
5. Nach dem Speichern startet Render neu – die App ist danach unter der Render-URL erreichbar.

Jeder weitere `git push` auf diesen Branch (bzw. den in Render verbundenen Branch) löst
automatisch ein neues Deployment aus.

**Hinweis Free-Tier:** Der kostenlose Render-Dienst schläft nach Inaktivität ein und
braucht beim nächsten Aufruf ein paar Sekunden zum Hochfahren. Außerdem hat der Free-Tier
keinen dauerhaften Speicher – hochgeladene Fotos bleiben nur bis zum nächsten Neustart/Deploy
erhalten, was für den Ablauf "Foto hochladen → sofort posten" aber ausreicht.

Alternativen mit demselben Prinzip (GitHub-Repo verbinden, automatisch deployen,
Umgebungsvariablen für Secrets): Railway.app, Fly.io.

## Projektstruktur

```
server/
  index.js            Express-Server & Routen
  src/contentIdeas.js  Caption- & Content-Ideen-Generator
  src/hashtags.js       Hashtag-Empfehlung
  src/socialPost.js     Instagram-/Facebook-Posting über Meta Graph API
public/
  index.html, styles.css, app.js   Frontend (Formular, Vorschläge, Posten)
uploads/               Hochgeladene Spielfotos (lokal, .gitignored)
```
