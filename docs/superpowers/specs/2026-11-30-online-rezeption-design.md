# Online-Rezeption: Rezept und Überweisung anfordern

Stand: 30.11.2026 · Status: Entwurf zur Freigabe durch Dennis · Vorbild: praxis-denklingen.de (Widget von DocMedico)

## Ziel

Bestandspatienten der Urologie Oberberg fordern Folgerezepte und Überweisungen online an, statt anzurufen. Jede Anfrage
kommt als E-Mail im Postfach info@urologie-oberberg.de an, das nur die Rezeption liest. Termine, Absagen und Akutfälle
gehören nicht dazu, Termine laufen weiter über Doctolib.

**Erfolg heißt:**
- Ein Patient schafft eine Anfrage am Handy in unter 2 Minuten.
- Die Rezeption hat alle Angaben in einer Mail und muss nur in Ausnahmefällen zurückrufen.
- Auf der Website und in den Logs bleiben keine Gesundheitsdaten liegen.

## Festgelegt (Dennis, 30.11.2026)

| Punkt | Entscheidung |
|---|---|
| Zielgruppe | Nur Bestandspatienten. Neupatienten bekommen einen Hinweis mit Telefon und Doctolib. |
| Rezepte | Nur Folgerezepte für Medikamente, die die Praxis schon verordnet hat. Für ein neues Medikament kommt der Hinweis auf einen Termin. |
| Fotos | Optional, höchstens 1 Foto pro Medikament. Ob er eins anhängt, entscheidet der Patient. |
| Bestätigung | Auf der Seite, dazu eine neutrale E-Mail ohne medizinischen Inhalt. |
| Ort | Eigene Seite `/online-rezeption`, auf der Startseite ein Abschnitt direkt unter dem Hero (Variante A). |
| Bearbeitung | „Ab dem nächsten Werktag“ ist von der Praxis bestätigt. |
| Privatrezept | Abholung in der Praxis ab dem nächsten Werktag. |
| Auftragsverarbeitung | Der AVV mit Alfahosting liegt vor (Dennis). Den von Vercel gibt es über deren Nutzungsbedingungen. |
| Urlaub | Ein Schalter im Code pausiert die Online-Rezeption, Dennis lässt ihn bei Bedarf umstellen. |

## Startseite

- **Neuer Abschnitt „Online-Rezeption“ direkt unter dem Hero:**
  - Text: „Folgerezept oder Überweisung bequem online anfordern – für Patientinnen und Patienten, die bereits bei uns in Behandlung sind.“
  - Zwei Karten, die direkt in den passenden Ablauf führen: `/online-rezeption?anliegen=rezept` und `?anliegen=ueberweisung`.
- **Navigation:** neuer Menüpunkt „Online-Rezeption“.
- **Bei pausierter Online-Rezeption** zeigt der Abschnitt den Pausenhinweis statt der Karten.

## Seite `/online-rezeption`

**Aufbau:**
- Kopf und Fuß wie die übrigen Unterseiten (`SubpageHeader`, `SubpageFooter`).
- Die Schritte laufen nach dem Muster des Bewerbungs-Funnels (`ApplicationFunnel`).
- Ohne Parameter zeigt die Seite zuerst die Wahl „Rezept“ oder „Überweisung“.

**Auf jedem Schritt sichtbar ist der Notfallhinweis:**
> Bei akuten Beschwerden rufen Sie uns bitte an. Außerhalb der Sprechzeiten: 116117, im Notfall: 112.

### Ablauf „Rezept anfordern“

1. **„Waren Sie schon bei uns in Behandlung?“**
   - Ja: weiter.
   - Nein: Hinweis „Dieser Service gilt nur für Patientinnen und Patienten, die bereits bei uns waren.“ mit Telefon und Doctolib.
2. **„Wurde Ihnen das Medikament bereits von uns verordnet?“**
   - Ja: weiter.
   - Nein: Hinweis „Für ein neues Medikament brauchen wir einen Termin.“ mit Telefon und Doctolib.
3. **Versicherung und Karte**, eine Auswahl aus drei. Der gewählte Hinweis erscheint später auf der Danke-Seite.
   - Gesetzlich, Karte in diesem Quartal bei uns eingelesen: „Ihr E-Rezept liegt ab dem nächsten Werktag auf Ihrer Gesundheitskarte. Sie können es in jeder Apotheke einlösen.“
   - Gesetzlich, Karte in diesem Quartal noch nicht eingelesen: „Bitte kommen Sie ab dem nächsten Werktag mit Ihrer Gesundheitskarte in die Praxis.“
   - Privat versichert: „Ihr Privatrezept liegt ab dem nächsten Werktag in der Praxis zur Abholung bereit.“
4. **Medikamente**, 1 bis 3 Einträge über „+ weiteres Medikament“. Pro Eintrag:
   - Name mit Wirkstärke* (Beispiel „Tamsulosin 0,4 mg“, höchstens 120 Zeichen)
   - Packungsgröße (z. B. „N3“ oder „100 Stück“, höchstens 40 Zeichen)
   - Anzahl Packungen (1–3)
   - Foto (optional, 1 Stück)
5. **Ihre Daten** (Block „Kontakt“, siehe unten)
6. **Angaben prüfen:** Zusammenfassung mit „Ändern“-Links je Abschnitt, dann „Anfrage absenden“.
7. **Danke-Seite:** „Ihre Anfrage ist bei uns eingegangen.“ und der Hinweis aus Schritt 3.

### Ablauf „Überweisung anfordern“

1. **„Waren Sie schon bei uns in Behandlung?“** Gleich wie beim Rezept.
2. **„Welche Überweisung brauchen Sie?“*** Freitext, höchstens 500 Zeichen. Beispiel: „Radiologie, MRT der Prostata“.
3. **„Grund bzw. Beschwerden“*** Freitext, höchstens 1.000 Zeichen.
4. **Ihre Daten** (Block „Kontakt“).
5. **Angaben prüfen**, dann absenden.
6. **Danke-Seite:** „Sie können die Überweisung ab dem nächsten Werktag in der Praxis abholen. Bitte bringen Sie Ihre Versichertenkarte mit.“

### Block „Kontakt“ (beide Abläufe)

- **Kästchen „Ich frage für eine andere Person an (z. B. mein Kind)“.** Wer es anhakt, sieht zusätzlich „Ihr Name“*. Die Felder darunter gelten dann für den Patienten.
- **Felder:**
  - Vorname*, Nachname*
  - Geburtsdatum* (TT.MM.JJJJ, muss in der Vergangenheit liegen)
  - Telefon*: Pflicht, weil Rückfragen telefonisch laufen
  - E-Mail*: nur für die neutrale Bestätigung
- **Nachricht an die Praxis:** freiwillig, höchstens 500 Zeichen.
- **Einwilligung*** (Checkbox):
  > Ich willige ein, dass meine Angaben einschließlich Gesundheitsdaten zur Bearbeitung meiner Anfrage per E-Mail an die
  > Praxis übermittelt und dort verarbeitet werden. Die Einwilligung kann ich jederzeit widerrufen. Mehr in der
  > [Datenschutzerklärung](/datenschutz#online-rezeption).
- **Weitere Hinweistexte unter dem Formular:**
  - „Wir bearbeiten Anfragen während der Sprechzeiten. Anfragen vom Wochenende bearbeiten wir am Montag.“
  - „Über die Ausstellung eines Rezepts entscheidet die Ärztin oder der Arzt. Die Online-Anfrage ersetzt keinen Arztbesuch.“

## Fotos

- **Verkleinern im Browser:** Ein gewähltes Foto rechnet der Browser auf höchstens 1.600 px an der langen Seite herunter und speichert es als JPG mit Qualität 0,8. Das ergibt etwa 250–500 KB.
  - Das Original verlässt das Gerät nicht.
  - Beim Neuberechnen fallen die Bilddaten weg, auch der GPS-Standort.
- **Vorschau:** Der Patient sieht das verkleinerte Bild und kann es ersetzen oder entfernen.
- **Fehlerfall:** Kann der Browser ein Bild nicht lesen, etwa HEIC am Desktop, erscheint „Bitte ein Foto im Format JPG oder PNG wählen.“
- **Grenzen, die der Server erneut prüft:** nur JPG, höchstens 1,5 MB pro Bild, 3 Bilder und 4 MB pro Anfrage. Vercel nimmt pro Anfrage höchstens 4,5 MB an.

## Technik und Datenfluss

```
Browser ──HTTPS──▶ POST /api/online-rezeption (Vercel-Funktion, Region fra1, nichts gespeichert)
                     ├─SMTP 465/SSL──▶ Alfahosting ──▶ Postfach info@urologie-oberberg.de (Anfrage inkl. Fotos)
                     └─SMTP 465/SSL──▶ Alfahosting ──▶ E-Mail des Patienten (neutrale Bestätigung)
```

- **Route `src/app/api/online-rezeption/route.ts`:**
  - `runtime = "nodejs"`, Region `fra1` für alle Funktionen über `vercel.json`
  - nimmt `multipart/form-data` entgegen
- **Prüfregeln in einem eigenen Baustein `src/lib/online-rezeption/validierung.ts`:**
  - reine Funktionen ohne Abhängigkeiten
  - dieselben Regeln gelten im Browser für Fehlermeldungen und auf dem Server
- **Mailbaustein `src/lib/mail.ts`:** Die SMTP-Anbindung wird aus `api/bewerbung/route.ts` herausgelöst.
  - Er nutzt die bestehenden Variablen `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER` und `SMTP_PASS`.
  - Die Bewerbungsroute nutzt ihn danach ebenfalls und verhält sich unverändert.
- **Neue, optionale Variablen:**
  - `REZEPTION_TO`, Standard `info@urologie-oberberg.de`
  - `REZEPTION_FROM`, Standard: die Absenderadresse der Bewerbungen
- **Mail an die Praxis:**
  - Betreff: „Online-Rezeption: Rezept – Nachname, Vorname“ bzw. „… Überweisung …“
  - Inhalt: Klartext und eine HTML-Tabelle mit Anliegen, Patient, ggf. Anfragender, Kontakt, Versicherung bzw. Karte, Medikamente oder Überweisung und Beschwerden, Nachricht, Zeitpunkt, Einwilligung „erteilt“.
  - Fotos als JPG-Anhang, benannt „Medikament-1.jpg“ usw.
  - **Kein Reply-To auf den Patienten.** Die Rezeption ruft zurück.
- **Mail an den Patienten:**
  - Betreff: „Ihre Anfrage bei der Urologie Oberberg“
  - Text: „Vielen Dank, Ihre Anfrage ist bei uns eingegangen. Bei Rückfragen melden wir uns telefonisch.“ dazu ein Hinweis, dass die Mail automatisch versendet wurde.
  - keine Angaben zu Medikament, Überweisung oder Beschwerden
- **Fehlerfälle:**
  - **Mail an die Praxis schlägt fehl:** Antwort 502. Der Patient sieht „Leider hat das nicht geklappt. Bitte rufen Sie uns an: 02262 / 93081.“ Seine Eingaben bleiben stehen.
  - **Nur die Bestätigung schlägt fehl:** Die Anfrage gilt als angekommen.
- **Logs:** Geloggt werden nur Anliegen und Ergebnis, etwa `[online-rezeption] rezept versendet` oder `… fehlgeschlagen: EAUTH`. Niemals Namen, Inhalte oder Adressen.
- **Spam-Schutz ohne Cookies und Captcha:**
  - ein unsichtbares Fallenfeld
  - eine Mindestzeit von 5 s zwischen Seitenaufruf und Absenden
  - die Längen- und Größengrenzen oben
  - Treffer werden still verworfen und bekommen dieselbe Danke-Antwort.
- **Browserspeicher:** Eingaben stehen nur im React-State, nicht in `localStorage` oder `sessionStorage`.
- **Pausenschalter:** `onlineRezeption: { aktiv: boolean, pausenhinweis: string }` in `src/lib/site.ts`.
  - Bei `aktiv: false` zeigen Startseite und `/online-rezeption` den Hinweis mit Telefon.
  - Die Route lehnt dann mit 503 ab.
- **Barrierefreiheit (BFSG/WCAG 2.1 AA):**
  - Beim Schrittwechsel springt der Fokus auf die Überschrift des Schritts.
  - Fehlermeldungen sind per `aria-describedby` mit den Feldern verknüpft, mit einer Sammelmeldung über `aria-live`.
  - Alles ist per Tastatur bedienbar.
  - Kontraste wie im restlichen Auftritt.

## Rechtliches

- **Datenschutzerklärung, neuer Abschnitt „Online-Rezeption“ (Anker `#online-rezeption`):**
  - Zweck und verarbeitete Daten (inkl. Gesundheitsdaten und Fotos)
  - Rechtsgrundlage Art. 9 Abs. 2 lit. a und h DSGVO
  - Empfänger: Vercel als Auftragsverarbeiter (Region Frankfurt, nur Durchleitung) und Alfahosting (Postfach)
  - keine Speicherung auf der Website, die Aufbewahrung in der Praxis folgt der ärztlichen Dokumentationspflicht
  - Bestätigungsmail und Widerruf
- **Bei der Gelegenheit in der Datenschutzerklärung:**
  - Der veraltete Abschnitt „Kontaktformular“ fällt weg. Das Formular gibt es seit Juli 2026 nicht mehr.
  - Ein Abschnitt „Hosting (Vercel)“ kommt hinzu, er fehlt bisher.
- **Keine Rechtsberatung:** Die Texte sind ein sorgfältiger Entwurf. Wenn die Praxis einen Datenschutzbeauftragten hat, sollte er sie gegenlesen.

## Prüfung vor dem Livegang

1. **Tests der Prüfregeln** mit `node --test`, ohne neues Paket. Abgedeckt sind Pflichtfelder, Längen, Geburtsdatum, E-Mail, Zahl der Medikamente und Bildgrenzen.
2. **Lokaler Ende-zu-Ende-Test** mit einem Test-Mailserver:
   - Rezept mit 3 Medikamenten und Fotos
   - Überweisung
   - Fehlerweg (SMTP aus)
   - Fallenfeld
   - Pausenschalter
3. **`npm run a11y`** um `/online-rezeption` erweitert: axe-Prüfung, kompletter Durchlauf per Tastatur, Fokus beim Schrittwechsel.
4. **Build, Typen und Lint grün.**
5. **Eine echte Testanfrage** an info@urologie-oberberg.de mit dem Betreff „TEST – bitte ignorieren“. Sie geht erst nach Dennis' Okay raus.

## Nicht Teil dieses Auftrags

- Termine, Terminabsagen und Akutfälle (bleiben bei Doctolib und am Telefon)
- Ende-zu-Ende-Verschlüsselung der Mails
- Speicherung der Anfragen in einer Datenbank
- Neupatienten-Anmeldung
- die neue Praxisadresse nach dem Umzug: eigener Auftrag, sobald die Adresse feststeht
