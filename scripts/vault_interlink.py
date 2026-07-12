#!/usr/bin/env python3
"""Deterministically interlink the FundSim iCloud Obsidian vault:
- a hub/MOC layer ("99 - Maps/") whose hubs link every note + each other
- an AUTO-CONNECTIONS block appended to every note (chrono session chains + IDF topical links + folder hub)
All wikilinks use full vault-relative paths (exact, collision-proof). Idempotent via HTML-comment markers."""
import os, re, glob, math, sys
from collections import defaultdict, Counter

VAULT = "/Users/nishkaldachepelly/Library/Mobile Documents/iCloud~md~obsidian/Documents/Fundsim/Fundsim"
MAPS = "99 - Maps"
MS, ME = "<!-- AUTO-CONNECTIONS:START -->", "<!-- AUTO-CONNECTIONS:END -->"
os.chdir(VAULT)

files = [p for p in glob.glob("**/*.md", recursive=True)
         if not p.startswith(".obsidian") and not p.startswith(MAPS)]

def parse(p):
    txt = open(p, errors="replace").read()
    fm = {}
    m = re.match(r'^---\n(.*?)\n---\n', txt, re.S)
    body = txt
    if m:
        for line in m.group(1).splitlines():
            mm = re.match(r'([\w-]+):\s*(.*)', line)
            if mm: fm[mm.group(1)] = mm.group(2).strip().strip('"\'')
        body = txt[m.end():]
    return txt, fm, body

notes = {}
for p in files:
    txt, fm, body = parse(p)
    h1 = re.search(r'^#\s+(.+)', body, re.M)
    title = (fm.get('title') or (h1.group(1) if h1 else os.path.basename(p)[:-3])).strip()
    folder = p.split('/')[0] if '/' in p else '(root)'
    headings = re.findall(r'^#{1,3}\s+(.+)$', body, re.M)[:10]
    notes[p] = {'title': title, 'fm': fm, 'folder': folder, 'headings': headings,
                'date': fm.get('date', ''), 'project': fm.get('project', '')}

STOP = set("the a an of to and or in on for with is are be was were this that it as at by from into your you our we us i me my so do does done has have had will would can could not no yes if then else when what which who how why all any can't real conversation session turn user fund fundsim fundsimulate note notes md com www http https code file files line lines new add added fix fixed update use used using make made get got set need want like just now here there".split())

def toks(p):
    n = notes[p]
    s = ' '.join([n['title']] + n['headings'] + [n['fm'].get('tags', ''), n['fm'].get('project', ''), re.sub(r'^\d+\s*-\s*', '', n['folder'])])
    words = re.findall(r"[a-zA-Z][a-zA-Z0-9'+-]{2,}", s.lower())
    return set(w for w in words if w not in STOP)

TOK = {p: toks(p) for p in notes}
df = Counter()
for p in TOK:
    for t in TOK[p]: df[t] += 1
N = len(notes)
idf = {t: math.log(N / (1 + df[t])) for t in df}
COMMON = {t for t in df if df[t] > 0.40 * N}

def score(a, b):
    sh = (TOK[a] & TOK[b]) - COMMON
    return sum(idf[t] for t in sh)

related = {}
for p in notes:
    cand = []
    for q in notes:
        if q == p: continue
        sc = score(p, q)
        if sc <= 0.5: continue
        bonus = 0.0 if notes[q]['folder'] == notes[p]['folder'] else 1.2
        cand.append((sc + bonus, q))
    cand.sort(reverse=True, key=lambda x: x[0])
    related[p] = [q for _, q in cand[:4]]

# chronological session chain
def dkey(p):
    d = notes[p]['date']
    mm = re.search(r'(\d{4}-\d{2}-\d{2})', os.path.basename(p))
    return (d or (mm.group(1) if mm else "9999"), os.path.basename(p))
sess = sorted([p for p in notes if notes[p]['folder'].startswith('12 - Sessions')], key=dkey)
chain = {}
for i, p in enumerate(sess):
    chain[p] = (sess[i-1] if i > 0 else None, sess[i+1] if i < len(sess)-1 else None)

def alias(p):
    t = notes[p]['title'].replace('|', '/').replace('[', '(').replace(']', ')')
    return (t[:70] + '…') if len(t) > 71 else t

def link(p, lbl=None):
    return f"[[{p[:-3]}|{lbl or alias(p)}]]"

# ---- hub layer ----
folders = sorted(set(n['folder'] for n in notes.values()))
os.makedirs(MAPS, exist_ok=True)
def hubfile(f): return f"{MAPS}/{f.replace('/', '-')} — Map.md"
master = f"{MAPS}/_Master Map.md"

# hub topical neighbours (folder-level): link hubs sharing vocabulary
folder_tokens = defaultdict(Counter)
for p in notes:
    for t in TOK[p]-COMMON: folder_tokens[notes[p]['folder']][t]+=1
def folder_related(f, k=4):
    base=set(folder_tokens[f])
    sc=[]
    for g in folders:
        if g==f: continue
        sh=base & set(folder_tokens[g])
        sc.append((sum(idf.get(t,0) for t in sh), g))
    sc.sort(reverse=True)
    return [g for s,g in sc[:k] if s>0]

written = 0
for f in folders:
    notes_in = sorted([p for p in notes if notes[p]['folder'] == f], key=dkey if f.startswith('12') else (lambda p: notes[p]['title'].lower()))
    lines = [f"---", f"title: {f} — Map", f"type: moc", f"tags: [map, auto-connections]", f"---", "",
             f"# 🗺 {f} — Map", "",
             f"Hub for the **{len(notes_in)}** notes in `{f}`. Part of [[{master[:-3]}|the Master Map]].", ""]
    if f.startswith('12 - Sessions'):
        lines.append("Sessions in chronological order:\n")
        for p in notes_in:
            d = dkey(p)[0]
            lines.append(f"- `{d}` · {link(p)}")
    else:
        for p in notes_in:
            lines.append(f"- {link(p)}")
    fr = folder_related(f)
    if fr:
        lines += ["", "## Related maps", ""] + [f"- [[{hubfile(g)[:-3]}|{g} — Map]]" for g in fr]
    open(hubfile(f), "w").write("\n".join(lines) + "\n")
    written += 1

# master
ml = ["---", "title: Master Map", "type: moc", "tags: [map, auto-connections, home]", "---", "",
      "# 🧭 Master Map", "", f"Every cluster in the vault. {len(notes)} notes across {len(folders)} folders, all interlinked.", ""]
for f in folders:
    cnt = sum(1 for p in notes if notes[p]['folder'] == f)
    ml.append(f"- [[{hubfile(f)[:-3]}|{f} — Map]] — {cnt} notes")
open(master, "w").write("\n".join(ml) + "\n")
written += 1

# ---- per-note AUTO-CONNECTIONS ----
def block_for(p):
    out = ["## Connections", ""]
    out.append(f"- 🗺 Map: [[{hubfile(notes[p]['folder'])[:-3]}|{notes[p]['folder']} — Map]]")
    if p in chain:
        pv, nx = chain[p]
        nav = []
        if pv: nav.append(f"⏮ {link(pv)}")
        if nx: nav.append(f"⏭ {link(nx)}")
        if nav: out.append("- " + " · ".join(nav))
    rel = related.get(p, [])
    if rel:
        out.append("- 🔗 Related: " + " · ".join(link(q) for q in rel))
    return MS + "\n" + "\n".join(out) + "\n" + ME

def upsert(path, block):
    txt = open(path, errors="replace").read()
    if MS in txt and ME in txt:
        txt = re.sub(re.escape(MS) + r'.*?' + re.escape(ME), lambda m: block, txt, flags=re.S)
    else:
        txt = txt.rstrip() + "\n\n" + block + "\n"
    open(path, "w").write(txt)

for p in notes:
    upsert(p, block_for(p))
    written += 1

print(f"wrote {written} files: {len(folders)} folder hubs + 1 master + {len(notes)} notes")
print(f"sessions chained: {len(sess)}")
