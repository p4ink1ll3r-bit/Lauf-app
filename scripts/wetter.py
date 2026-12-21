"""Wetter für die App: schreibt app/data/wetter.json (Vorhersage für Läufe der nächsten 10 Tage)
und app/data/wetter_typisch.json (typisches Wetter am Lauftag aus data/klima.json).

Läuft bei jeder Veröffentlichung (deploy.yml), mehrmals täglich. Das Handy fragt dadurch nie selbst einen Wetterdienst.
Klappt der Abruf bei einem Lauf nicht, bleibt dessen letzter Stand von der Website erhalten, mit seiner alten Uhrzeit.

Aufruf: python3 scripts/wetter.py [--alt ADRESSE_DER_LETZTEN_wetter.json]
Quelle: Deutscher Wetterdienst über Bright Sky (api.brightsky.dev)."""
import datetime as dt, json, math, os, sys, time, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

KENNUNG = {"User-Agent": "Mozilla/5.0 (compatible; RaceHuntPruefung)"}
ROOT = os.environ.get("LAUFAPP") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUS = os.path.join(ROOT, "app", "data")
ZONE = ZoneInfo("Europe/Berlin")
VORAUS = 10      # so viele Tage reicht die Vorhersage
HALTBAR = 36     # Stunden, so lange wird ein alter Stand noch gezeigt
MAX_KM = 60      # weiter entfernte Stationen sagen nichts mehr über den Laufort


def hol(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=KENNUNG), timeout=30) as r:
        return json.loads(r.read())


def km(a, b, c, d):
    x = math.radians(d - b) * math.cos(math.radians((a + c) / 2))
    return 6371 * math.hypot(x, math.radians(c - a))


def symbol(s):
    """Ein Symbol je Stunde."""
    i = (s.get("icon") or "").replace("-day", "").replace("-night", "")
    regen = s.get("precipitation") or 0
    if i in ("thunderstorm", "hail"):
        return "storm"
    if i in ("snow", "sleet"):
        return "snow"
    if i == "rain":
        return "rain" if regen >= 0.5 else "shower"
    if i == "fog":
        return "fog"
    w = s.get("cloud_cover")
    if w is None:
        return {"clear": "sun", "partly-cloudy": "part"}.get(i, "cloud")
    return "sun" if w < 25 else "part" if w < 75 else "cloud"


def tagessymbol(std):
    """Ein Symbol für den ganzen Tag, aus den Stunden von 7 bis 19 Uhr."""
    s = [symbol(x) for x in std]
    if "storm" in s:
        return "storm"
    if s.count("snow") >= 2:
        return "snow"
    nass = s.count("rain") + s.count("shower")
    if nass >= 5:
        return "rain"
    if nass >= 2:
        return "shower"
    if s.count("fog") > len(s) / 2:
        return "fog"
    w = [x["cloud_cover"] for x in std if x.get("cloud_cover") is not None]
    m = sum(w) / len(w) if w else 100
    return "sun" if m < 25 else "part" if m < 75 else "cloud"


def gefuehlt(t, wind):
    """Windchill, gilt nur bis 10 °C und ab 5 km/h. Sonst keine Angabe."""
    if t is None or wind is None or t > 10 or wind < 5:
        return None
    return round(13.12 + 0.6215 * t - 11.37 * wind ** 0.16 + 0.3965 * t * wind ** 0.16)


def rund(x, n=0):
    return None if x is None else round(x, n) if n else round(x)


def vorhersage(r, heute, jetzt):
    tag = dt.date.fromisoformat(r["date"])
    von, bis = max(heute, tag - dt.timedelta(3)), min(heute + dt.timedelta(VORAUS), tag + dt.timedelta(3))
    q = urllib.parse.urlencode({"lat": round(r["lat"], 3), "lon": round(r["lon"], 3), "date": von.isoformat(),
                                "last_date": (bis + dt.timedelta(1)).isoformat(), "tz": "Europe/Berlin"})
    j = hol("https://api.brightsky.dev/weather?" + q)
    tage = {}
    for s in j["weather"]:
        if s.get("temperature") is not None:
            tage.setdefault(s["timestamp"][:10], []).append(s)
    ende = r.get("end") or r["date"]
    aus = {"stand": jetzt.isoformat(timespec="minutes"), "tage": [], "std": {}}
    for d in sorted(tage):
        std = tage[d]
        if not von.isoformat() <= d <= bis.isoformat() or len(std) < 20:
            continue
        hell = [x for x in std if 7 <= int(x["timestamp"][11:13]) <= 19]
        p = [x["precipitation_probability"] for x in std if x.get("precipitation_probability") is not None]
        t = [x["temperature"] for x in std]
        aus["tage"].append([d, tagessymbol(hell), rund(max(t)), rund(min(t)), max(p) if p else None])
        if r["date"] <= d <= ende:
            # Stunde, Symbol, Grad, Regenrisiko %, Regen mm, Wind, Böen, gefühlt
            aus["std"][d] = [[int(x["timestamp"][11:13]), symbol(x), rund(x["temperature"]), x.get("precipitation_probability"),
                              rund(x.get("precipitation"), 1), rund(x.get("wind_speed")), rund(x.get("wind_gust_speed")),
                              gefuehlt(x["temperature"], x.get("wind_speed"))] for x in std]
    if r["date"] not in [x[0] for x in aus["tage"]]:
        return None
    q = [s for s in j.get("sources", []) if s.get("observation_type") == "forecast"]
    if q:
        n = min(q, key=lambda s: s["distance"])
        if n["distance"] > MAX_KM * 1000:
            return None
        aus["ort"] = [n["station_name"].title(), round(n["distance"] / 1000)]
    return aus


def typisch(laeufe):
    pfad = os.path.join(ROOT, "data", "klima.json")
    if not os.path.exists(pfad):
        return None
    k = json.load(open(pfad, encoding="utf-8"))
    st, d0, orte, aus = k["stationen"], dt.date(2024, 1, 1), {}, {}
    for r in laeufe:
        o = (r["lat"], r["lon"])
        if o not in orte:
            nah = sorted(((km(*o, s["la"], s["lo"]), s) for s in st), key=lambda x: x[0])[:5]
            nah = [x for x in nah if x[0] <= MAX_KM]
            # Bergstationen nicht für Orte im Tal nehmen: Station mit stark abweichender Höhe überspringen
            mitte = sorted(x[1]["h"] for x in nah)[len(nah) // 2] if nah else 0
            orte[o] = next((x for x in nah if abs(x[1]["h"] - mitte) <= 200), None)
        if orte[o]:
            m, t = int(r["date"][5:7]), int(r["date"][8:10])
            weg, s = orte[o]
            aus[r["id"]] = s["w"][(dt.date(2024, m, t) - d0).days] + [s["n"], round(weg)]
    return {"jahre": k["jahre"], "laeufe": aus}


def schreiben(name, inhalt):
    p = os.path.join(AUS, name)
    with open(p + ".neu", "w", encoding="utf-8") as f:
        json.dump(inhalt, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(p + ".neu", p)
    print(name, len(inhalt["laeufe"]), "Läufe,", os.path.getsize(p) // 1024, "KB")


def main():
    jetzt = dt.datetime.now(ZONE)
    heute = jetzt.date()
    os.makedirs(AUS, exist_ok=True)
    alle = json.load(open(os.path.join(ROOT, "data", "races.json"), encoding="utf-8"))["races"]
    at = os.path.join(ROOT, "data", "races-at.json")   # Österreich liegt in einer eigenen Datei
    if os.path.exists(at):
        alle += json.load(open(at, encoding="utf-8"))["races"]
    alle = [r for r in alle if r.get("lat") and r.get("lon") and (r.get("end") or r["date"]) >= heute.isoformat()]

    t = typisch(alle)
    if t:
        schreiben("wetter_typisch.json", t)

    alt = {}
    if "--alt" in sys.argv:
        try:
            alt = hol(sys.argv[sys.argv.index("--alt") + 1])["laeufe"]
        except Exception as e:
            print("Kein alter Stand:", e)
    grenze = (heute + dt.timedelta(VORAUS)).isoformat()
    neu, fehler, hintereinander = {}, 0, 0
    for r in alle:
        if r["date"] > grenze or r["date"] < heute.isoformat():
            continue
        w = None
        if hintereinander < 5:  # Dienst offenbar gestört: nicht weiter anklopfen
            try:
                w = vorhersage(r, heute, jetzt)
                hintereinander = 0
            except Exception as e:
                fehler += 1
                hintereinander += 1
                print("Kein Wetter für", r["id"], "-", e)
            time.sleep(0.3)
        if not w and r["id"] in alt:
            a = alt[r["id"]]
            if jetzt - dt.datetime.fromisoformat(a["stand"]) < dt.timedelta(hours=HALTBAR):
                w = a
        if w:
            neu[r["id"]] = w
    schreiben("wetter.json", {"stand": jetzt.isoformat(timespec="minutes"), "laeufe": neu})
    if fehler:
        print(fehler, "Abrufe fehlgeschlagen")


if __name__ == "__main__":
    main()
