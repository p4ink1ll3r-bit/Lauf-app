# Race Hunt als iPhone-App bauen (Mac mit Xcode)

Die App selbst liegt in `app/`. Capacitor packt sie in ein iPhone-Projekt (`ios/`). Laufdaten, Teilen-Links und Kalenderdateien holt die iPhone-App von der Website (https://p4ink1ll3r-bit.github.io/Lauf-app/). Die zuletzt geladenen Laufdaten speichert sie auf dem iPhone und zeigt sie beim nächsten Start sofort; ohne Netz gilt dieser Stand (beim allerersten Start die mitgelieferte Kopie).

Seit App v87 nutzt die iPhone-App vier Capacitor-Bausteine: Standort (`@capacitor/geolocation`), Teilen (`@capacitor/share`), Mitteilungen (`@capacitor/local-notifications`) und Einstellungsspeicher (`@capacitor/preferences`). `npm install` holt sie, `npm run ios` trägt sie ins Xcode-Projekt ein.

## Einmalig auf dem Mac einrichten

1. **Node.js** installieren (LTS-Version von https://nodejs.org).
2. **Xcode** öffnen, einmal starten lassen (installiert Zusatzkomponenten), unter *Xcode → Settings → Accounts* mit der Apple-ID anmelden, die im Apple Developer Program ist.
3. **Projekt holen** im Terminal:
   ```
   git clone https://github.com/p4ink1ll3r-bit/Lauf-app.git
   cd Lauf-app
   npm install
   ```

## Jedes Mal, wenn eine neue Fassung in den Store soll

1. Im Terminal im Ordner `Lauf-app`:
   ```
   git pull
   npm run ios
   npm run ios:oeffnen
   ```
   `npm run ios` kopiert die aktuellen Laufdaten in die App und überträgt alles ins Xcode-Projekt. `npm run ios:oeffnen` öffnet Xcode.
2. In Xcode links **App** anklicken → Reiter **Signing & Capabilities** → bei *Team* dein Entwicklerkonto wählen. Die *Bundle Identifier* ist `de.racehunt.app` (nur beim ersten Mal nötig).
3. Reiter **General**: *Version* (z. B. 1.0) und *Build* (jedes Hochladen eine Zahl höher: 1, 2, 3 …) setzen.
4. Oben als Ziel **Any iOS Device (arm64)** wählen, dann Menü **Product → Archive**.
5. Wenn das Archiv fertig ist, öffnet sich der *Organizer*: **Distribute App → App Store Connect → Upload**.
6. In **App Store Connect** (https://appstoreconnect.apple.com) erscheint der Build nach etwa 15–30 Minuten unter *TestFlight*. Dort kannst du ihn auf deinem iPhone testen (App „TestFlight“), bevor du ihn zur Prüfung einreichst.

## Zum Ausprobieren ohne Hochladen

In Xcode oben ein iPhone-Simulator (z. B. „iPhone 16“) auswählen und auf ▶ klicken. Oder dein iPhone per Kabel anschließen und als Ziel wählen (beim ersten Mal auf dem iPhone unter *Einstellungen → Datenschutz → Entwicklermodus* einschalten).

## Prüfliste im Simulator bzw. auf dem iPhone (Stand v87)

1. **Startbild:** iPhone auf Hell und auf Dunkel stellen (Einstellungen → Anzeige & Helligkeit), App jeweils ganz schließen und neu öffnen: kurz erscheint der Race-Hunt-Schriftzug passend hell bzw. dunkel, kein Capacitor-Logo, kein weißer oder dunkler Blitz.
2. **Nur Hochformat:** iPhone drehen, die App bleibt im Hochformat.
3. **Standort:** „Meinen Standort nutzen“ antippen → genau **eine** Frage von iOS mit unserem Text („Race Hunt nutzt deinen Standort nur auf deinem Gerät …“), **keine** zweite Frage „localhost möchte …“. Danach steht „Mein Standort (bei …)“. Im Simulator den Ort über *Features → Location* setzen.
4. **Mitteilungen:** einen Lauf mit Herz merken → iOS fragt einmal, ob Race Hunt Mitteilungen senden darf. In den App-Einstellungen gibt es dann „Mitteilungen aufs iPhone“ (An/Aus). Zum schnellen Test: in Xcode die Uhrzeit nicht verstellen, sondern einen Lauf merken, dessen Meldeschluss bald ist, und prüfen, dass die Mitteilung zur geplanten Zeit kommt; Antippen der Mitteilung öffnet den Lauf.
5. **Teilen:** auf einer Laufseite „Teilen“ → das iPhone-Teilen-Menü erscheint (AirDrop, Nachrichten, WhatsApp …). Abbrechen schließt es ohne weiteres Fenster.
6. **Offline:** App einmal mit Netz öffnen, dann Flugmodus an, App ganz schließen und neu öffnen → Läufe sind sofort da.
7. **Gemerkte Läufe bleiben:** ein paar Läufe merken, App schließen, neu öffnen → alles noch da. „Alles zurücksetzen“ in den Einstellungen löscht sie wirklich (auch die geplanten Mitteilungen).
8. **Schutzregel (seit v88):** Läufe erscheinen, auf einer Laufseite der nächsten Tage lädt das Wetter, „Teilen“ und „Fehler melden“ funktionieren. Bleibt die App leer oder reagiert etwas nicht, liegt es wahrscheinlich an der Schutzregel (Content-Security-Policy in `app/index.html`) – dann Claude Bescheid geben.

## Für den Store-Eintrag (App Store Connect)

- Name: Race Hunt · Untertitel: „find your next race“
- Kategorie: Sport (zweite: Gesundheit & Fitness oder Reisen)
- Datenschutz-URL: https://p4ink1ll3r-bit.github.io/Lauf-app/datenschutz.html
- Support-URL: https://p4ink1ll3r-bit.github.io/Lauf-app/support.html (Hilfe & Kontakt)
- Alle weiteren Texte (Beschreibung, Schlüsselwörter, Altersfreigabe, Datenschutzangaben, Prüfer-Hinweis): `docs/APP_STORE_TEXTE.md` (liegt nur lokal bzw. im privaten Abgleich)
- App-Datenschutz („Datenschutzangaben“): keine Erfassung für Tracking; erfasst werden nur Texte, die Nutzer in Meldungen/Feedback selbst schreiben („Sonstige vom Nutzer erstellte Inhalte“, nicht mit der Person verknüpft, Zweck: App-Funktionalität)
- Händlerangaben (EU, Digital Services Act): Anschrift, Telefonnummer, E-Mail – werden öffentlich angezeigt
- Screenshots: 6,9-Zoll-iPhone (z. B. iPhone 16 Pro Max im Simulator, Cmd+S speichert ein Bildschirmfoto)
