"""Typisches Wetter: holt einmal im Jahr die Tageswerte der DWD-Wetterstationen (letzte 10 volle Jahre)
und schreibt data/klima.json. Für jede Station und jeden Kalendertag: mittleres Maximum, mittleres Minimum,
Zahl der Jahre mit Regen (ab 1 mm) und Zahl der Jahre mit Werten.

Aufruf: python3 scripts/klima.py        (dauert einige Minuten, nur im Januar nötig)
Quelle: Deutscher Wetterdienst, opendata.dwd.de, Tageswerte KL (CC BY 4.0), hier gemittelt."""
import datetime as dt, io, json, os, re, sys, time, urllib.request, zipfile

BASIS = "https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/daily/kl/"
KENNUNG = {"User-Agent": "Mozilla/5.0 (compatible; RaceHuntPruefung)"}
ROOT = os.environ.get("LAUFAPP") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = os.path.join(ROOT, "data", "klima.json")


def hol(url):
    for versuch in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=KENNUNG), timeout=60) as r:
                return r.read()
        except OSError:
            if versuch == 2:
                raise
            time.sleep(5)


def tage_des_jahres():
    d = dt.date(2024, 1, 1)  # Schaltjahr: 366 Tage, auch der 29.02.
    return [(d + dt.timedelta(i)).strftime("%m%d") for i in range(366)]


def station_lesen(rohdaten, jahre):
    """Gibt je Kalendertag [max, min, Regenjahre, Jahre] zurück oder None, wenn die Reihe zu lückenhaft ist."""
    z = zipfile.ZipFile(io.BytesIO(rohdaten))
    name = next(n for n in z.namelist() if n.startswith("produkt_klima_tag"))
    zeilen = z.read(name).decode("latin1").splitlines()
    kopf = [s.strip() for s in zeilen[0].split(";")]
    iD, iR, iX, iN = (kopf.index(k) for k in ("MESS_DATUM", "RSK", "TXK", "TNK"))
    sammel = {}
    for z1 in zeilen[1:]:
        f = [s.strip() for s in z1.split(";")]
        if len(f) < len(kopf) - 1 or int(f[iD][:4]) not in jahre:
            continue
        sammel.setdefault(f[iD][4:], []).append([None if float(f[i]) < -900 else float(f[i]) for i in (iX, iN, iR)])
    aus = []
    for t in tage_des_jahres():
        w = sammel.get(t, [])
        hoch, tief, regen = ([x[i] for x in w if x[i] is not None] for i in (0, 1, 2))
        mindest = 2 if t == "0229" else 7
        if min(len(hoch), len(tief), len(regen)) < mindest:
            return None
        aus.append([round(sum(hoch) / len(hoch)), round(sum(tief) / len(tief)), sum(1 for x in regen if x >= 1), len(regen)])
    return aus


def main():
    ende = dt.date.today().year - 1
    jahre = set(range(ende - 9, ende + 1))
    verzeichnis = hol(BASIS + "historical/").decode("latin1")
    dateien = {m[1]: (m[0], m[2], m[3]) for m in re.finditer(r"(?<=href=\")tageswerte_KL_(\d{5})_(\d{8})_(\d{8})_hist\.zip", verzeichnis)}
    liste = hol(BASIS + "historical/KL_Tageswerte_Beschreibung_Stationen.txt").decode("latin1").splitlines()[2:]
    stationen, ohne = [], 0
    passend = []
    for z in liste:
        m = re.match(r"\s*(\d+)\s+(\d{8})\s+(\d{8})\s+(-?\d+)\s+([\d.]+)\s+([\d.]+)\s+(.{41})", z)
        if m and m[1].zfill(5) in dateien:
            datei, von, bis = dateien[m[1].zfill(5)]
            if von <= f"{ende - 7}0101" and bis >= f"{ende}1201":
                passend.append((datei, int(m[4]), float(m[5]), float(m[6]), m[7].strip()))
    for i, (datei, hoehe, la, lo, name) in enumerate(passend, 1):
        try:
            werte = station_lesen(hol(BASIS + "historical/" + datei), jahre)
        except Exception as e:
            print("Fehler bei", name, e, file=sys.stderr)
            werte = None
        if werte:
            stationen.append({"n": name, "h": hoehe, "la": round(la, 3), "lo": round(lo, 3), "w": werte})
        else:
            ohne += 1
        if i % 50 == 0:
            print(f"{i}/{len(passend)}", flush=True)
        time.sleep(0.2)
    if len(stationen) < 250:
        sys.exit(f"Nur {len(stationen)} Stationen gelesen, data/klima.json bleibt wie sie ist.")
    neu = ZIEL + ".neu"
    with open(neu, "w", encoding="utf-8") as f:
        f.write('{"jahre":"%d–%d","quelle":"Deutscher Wetterdienst, Tageswerte KL, gemittelt","stationen":[\n' % (ende - 9, ende))
        f.write(",\n".join(json.dumps(s, ensure_ascii=False, separators=(",", ":")) for s in stationen))
        f.write("\n]}\n")
    os.replace(neu, ZIEL)
    print(f"{len(stationen)} Stationen geschrieben, {ohne} zu lückenhaft, {os.path.getsize(ZIEL) // 1024} KB")


if __name__ == "__main__":
    main()
