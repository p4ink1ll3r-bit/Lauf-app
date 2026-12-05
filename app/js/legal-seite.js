// Datenschutz- und Impressum-Seite: Text aus legal.js einsetzen (eigene Datei, damit die Schutzregel keine eingebetteten Skripte erlauben muss)
document.getElementById("txt").innerHTML = LEGAL[document.body.dataset.legal] || "";
