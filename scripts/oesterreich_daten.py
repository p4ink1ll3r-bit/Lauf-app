"""Österreich-Daten für die App erzeugen: data/races-at.json und data/plz-at.json.

Quelle sind die privaten Arbeitsdateien in intern/oesterreich/ (races-at.json, plz-at.json,
gemeinden-at.json, checkliste-at.json). Läufe mit offener Frage (Feld _frage, z. B. unklare
Zeitmessung) bleiben draußen, bis der Gründer entschieden hat.

Aufruf:  python3 scripts/oesterreich_daten.py [Pfad zum Ordner mit intern/]
Ohne Pfad wird zuerst $LAUFAPP, dann der Projektordner selbst, dann ../LAUFAPP versucht.
"""
import json, os, re, sys

HIER = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HIER + '/..')
kand = [sys.argv[1]] if len(sys.argv) > 1 else [os.environ.get('LAUFAPP', ''), ROOT, os.path.abspath(ROOT + '/../LAUFAPP')]
QUELLE = next((k for k in kand if k and os.path.exists(k + '/intern/oesterreich/races-at.json')), None)
if not QUELLE:
    sys.exit('intern/oesterreich/races-at.json nicht gefunden (Pfad als Argument angeben)')
IN = QUELLE + '/intern/oesterreich/'
lies = lambda p: json.load(open(p, encoding='utf-8'))
def schreib(p, d): open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))

# ---- „Vor Ort“ und Strecke: die Arbeitsdaten haben eigene Felder, die App zeigt nur extras und course
def ende(t):   # „(2026) Text“ -> „Text (2026)“
    t = str(t).strip().rstrip('.')
    m = re.match(r'\((2026|Stand 2026)\)\s*(.+)', t, re.S)
    return f'{m[2]} ({m[1]})' if m else t
def vor_ort(r):
    teile = []
    if r.get('bag'): teile.append(ende(r['bag']))
    if r.get('min_age'):
        x = ende(r['min_age']); teile.append(x if re.search(r'mindestalter|jahren?\b.*(erlaubt|dürfen|teilnahme|startberechtigt)', x, re.I) else ('Altersklassen: ' if re.match(r'kinder|kids|bambini|knirps|schüler|nachwuchs', x, re.I) else 'Mindestalter: ') + x)
    if r.get('transfer'): teile.append(ende(r['transfer']))
    if r.get('extras'): teile.append(ende(r['extras']))
    if r.get('transit'): teile.append('Anreise: ' + re.sub(r'^Anreise:? ', '', ende(r['transit'])))
    return '; '.join(x[:1].upper() + x[1:] for x in teile)

# ---- Läufe: österreichisches Arbeitsformat in das App-Format
def lauf(r):
    bl = r.get('land'); r = {k: v for k, v in r.items() if k not in ('_frage', 'land', 'bezirk')}; r['land'] = 'AT'; r['bl'] = bl
    for d in (r, r.get('prev') or {}):
        if d.get('fee'): d['fee'] = re.sub(r'(?:€|\bEuro) (\d+(?:,\d\d)?)(?:,-)?', r'\1 €', d['fee'])   # „€ 10“ -> „10 €“, sonst fehlt der ab-Preis
    x = vor_ort(r)
    if x: r['extras'] = x
    if not r.get('course') and r.get('surface'): r['course'] = ende(r['surface'])
    e = r.get('elevation')
    if isinstance(e, dict):   # Höhenmeter als Liste passend zu den Strecken
        l = [int(e[k]) if str(e.get(k, '')).isdigit() else None for k in r['distances']]; r.pop('elevation')
        if any(l): r['elevation'] = l
    return r

AT = lies(IN + 'races-at.json')
frage = [r for r in AT['races'] if r.get('_frage')]
at = [lauf(r) for r in AT['races'] if not r.get('_frage')]
DE = lies(ROOT + '/data/races.json')
doppelt = {r['id'] for r in at} & {r['id'] for r in DE['races']}
assert not doppelt, ('gleiche id in DE und AT', sorted(doppelt)[:5])
schreib(ROOT + '/data/races-at.json', {'updated': AT.get('updated', ''), 'races': at})

# ---- Ortsliste: Gemeinden zuerst (sonst gewinnt bei „Linz“ ein Weiler in Kärnten), Stadtbezirke zusammengefasst, 5. Feld „AT“
norm = lambda s: re.sub(r'\W+', ' ', s.lower()).strip()
GKZ = {(str(c)[:3], norm(n)) for c, n in lies(IN + 'gemeinden-at.json')}
orte = {}
for z, n, la, lo, bez in lies(IN + 'plz-at.json'):
    stadt = '.Bez' in n; n = re.sub(r',\d\d\.Bez.*', '', n).split(' / ')[0].strip(); n = re.sub(r'^St\. ', 'Sankt ', n)
    orte.setdefault((z, n), [z, n, la, lo, 'AT', stadt or (str(bez), norm(n)) in GKZ])
orte[('9500', 'Villach')] = ['9500', 'Villach', 46.61, 13.856, 'AT', True]   # fehlt in der Quelle, dort steht nur 9501
STADT = {norm(re.sub(r'\(.*?\)|-(Land|Umgebung|Stadt)$', '', b['bezirk']).replace('St. ', 'Sankt ')) for b in lies(IN + 'checkliste-at.json')['bezirke']}
A = sorted(orte.values(), key=lambda p: (norm(p[1]) not in STADT, not p[5], not p[0].endswith('0'), p[0], p[1]))
schreib(ROOT + '/data/plz-at.json', [p[:5] for p in A])

print(f'races-at.json: {len(at)} Läufe (ohne {len(frage)} mit offener Frage), Stand {AT.get("updated", "")}')
print(f'plz-at.json: {len(A)} Orte')
