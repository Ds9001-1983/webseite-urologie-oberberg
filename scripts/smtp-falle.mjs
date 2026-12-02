/**
 * Mini-SMTP-Server für lokale Tests: nimmt jede Mail an und legt sie als .eml ab.
 * Kein TLS, keine Anmeldung – nur für 127.0.0.1.
 *   CLI:    node scripts/smtp-falle.mjs [port=2525] [ordner=.smtp-falle]
 *   Modul:  const falle = await starteSmtpFalle(2526, ".smtp-falle/x"); … await falle.close();
 * Erste Zeile jeder Datei: "X-Rcpt: <empfaenger>" (Komma-getrennt).
 */
import net from "node:net";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export function starteSmtpFalle(port, ordner) {
  mkdirSync(ordner, { recursive: true });
  let zaehler = 0;
  const verbindungen = new Set();
  const server = net.createServer((sock) => {
    verbindungen.add(sock);
    sock.on("close", () => verbindungen.delete(sock));
    sock.setEncoding("latin1");
    let puffer = "";
    let imData = false;
    let daten = "";
    let empfaenger = [];
    const sende = (zeile) => sock.write(`${zeile}\r\n`);
    sende("220 smtp-falle bereit");
    sock.on("data", (stueck) => {
      puffer += stueck;
      let ende;
      while ((ende = puffer.indexOf("\r\n")) >= 0) {
        const zeile = puffer.slice(0, ende);
        puffer = puffer.slice(ende + 2);
        if (imData) {
          if (zeile === ".") {
            imData = false;
            zaehler += 1;
            mkdirSync(ordner, { recursive: true }); // Tests leeren den Ordner zwischendurch
            writeFileSync(
              join(ordner, `${Date.now()}-${zaehler}.eml`),
              `X-Rcpt: ${empfaenger.join(",")}\r\n${daten}`,
              "latin1"
            );
            daten = "";
            empfaenger = [];
            sende("250 OK");
          } else {
            daten += `${zeile.startsWith("..") ? zeile.slice(1) : zeile}\r\n`;
          }
          continue;
        }
        const befehl = zeile.slice(0, 4).toUpperCase();
        if (befehl === "EHLO") {
          sende("250-smtp-falle");
          sende("250 8BITMIME");
        } else if (befehl === "HELO") sende("250 smtp-falle");
        else if (befehl === "MAIL" || befehl === "RSET" || befehl === "NOOP") sende("250 OK");
        else if (befehl === "RCPT") {
          const adresse = zeile.slice(8).trim();
          empfaenger.push(adresse);
          // Testhilfe: Empfänger "langsam@…" simuliert einen trägen Mailserver (25 s Verzögerung)
          if (adresse.includes("langsam@")) setTimeout(() => sende("250 OK"), 25000);
          else sende("250 OK");
        } else if (befehl === "DATA") {
          imData = true;
          sende("354 Ende mit <CRLF>.<CRLF>");
        } else if (befehl === "QUIT") {
          sende("221 Tschuess");
          sock.end();
        } else sende("502 nicht unterstuetzt");
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () =>
      resolve({
        close: () =>
          new Promise((fertig) => {
            for (const s of verbindungen) s.destroy();
            server.close(() => fertig());
          }),
      })
    );
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 2525);
  const ordner = process.argv[3] ?? ".smtp-falle";
  await starteSmtpFalle(port, ordner);
  console.log(`smtp-falle auf 127.0.0.1:${port} → ${ordner}`);
}
