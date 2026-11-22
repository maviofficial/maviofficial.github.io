"""s08_figures.py : les 4 figures du writeup, calculées sur les vrais binaires (lecture seule).

    python s08_figures.py A.exe B.exe [dossier_sortie]

fig 01 : différences A/B par Kio · fig 02 : entropie de .text annotée
fig 03 : résultat de l'inversion de chaque passe (valeurs issues de poc.py)
fig 04 : 4 SHA-1 (modèles mesurés par l'émulateur) sur la même entrée
"""
import math
import random
import struct
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.patches import Rectangle  # noqa: E402

F = Path(__file__).resolve().parents[2]                    # …/09_SHA1_HULUD_PAS_A_PAS (paquet hulud)
sys.path.insert(0, str(F))
from hulud.emulateur import sha1_variante  # noqa: E402

OUT = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).resolve().parents[1] / "img"
OUT.mkdir(parents=True, exist_ok=True)
A, B = Path(sys.argv[1]), Path(sys.argv[2])
a, b = A.read_bytes(), B.read_bytes()

ENCRE, DOUX, GRILLE = "#d7ffe0", "#8fd6a5", "#1d4a2a"
BLEU, ORANGE, VERT, ROUGE, VIOLET, GRIS = "#00ff41", "#ffb000", "#00ff41", "#ff3b3b", "#39d0ff", "#1d6b33"
VIDE = "#0c2414"
FOND = "#000000"
plt.rcParams.update({"font.family": "DejaVu Sans Mono", "axes.facecolor": FOND, "figure.facecolor": FOND, "text.color": ENCRE, "font.size": 10, "axes.edgecolor": GRILLE, "axes.labelcolor": DOUX,
                     "xtick.color": DOUX, "ytick.color": DOUX, "axes.spines.top": False, "axes.spines.right": False,
                     "figure.dpi": 150, "savefig.bbox": "tight", "savefig.facecolor": FOND})


def sections(d):
    o = struct.unpack_from("<I", d, 0x3C)[0]
    n = struct.unpack_from("<H", d, o + 6)[0]
    opt = struct.unpack_from("<H", d, o + 20)[0]
    s = []
    for i in range(n):
        p = o + 24 + opt + 40 * i
        vs, va, rs, ro = struct.unpack_from("<IIII", d, p + 8)
        s.append((d[p:p + 8].rstrip(b"\0").decode(), va, vs, ro, rs))
    return s


SEC = sections(a)
COUL_SEC = {".text": "#0b7a2c", ".rdata": "#8a5f00", ".data": "#0b7a2c", ".pdata": "#1d6b80", ".reloc": GRIS}

# ---------------------------------------------------------------- 1. carte des différences A / B
bloc = 1024
n = len(a) // bloc + 1
diffs = [sum(x != y for x, y in zip(a[i * bloc:(i + 1) * bloc], b[i * bloc:(i + 1) * bloc])) / bloc * 100 for i in range(n)]
fig, ax = plt.subplots(figsize=(11, 3.2))
for nom, va, vs, ro, rs in SEC:
    if rs:
        ax.add_patch(Rectangle((ro / 1024, -12), rs / 1024, 8, color=COUL_SEC.get(nom, GRIS), alpha=.85, lw=0))
        if rs > 20000:
            ax.text((ro + rs / 2) / 1024, -8, nom, ha="center", va="center", color="#000000", fontsize=9, weight="bold")
ax.bar([i + .5 for i in range(n)], diffs, width=1, color="#00ff41", lw=0)
ax.set_xlim(0, len(a) / 1024)
ax.set_ylim(-13, 112)
ax.set_xlabel("position dans le fichier (Kio)")
ax.set_ylabel("% d'octets différents\n(blocs de 1 Kio)")
ax.axhline(0, color=GRILLE, lw=.8)
ax.annotate("zone des routines SHA-1 : un morceau chiffré\nde 80 à 104 octets tous les 0x2C0 change (autres clés)", xy=(120, 18), xytext=(60, 60),
            arrowprops=dict(arrowstyle="->", color=DOUX), color=ENCRE, fontsize=9)
ax.annotate("reste du code : seules les adresses\nvers .rdata changent (décalage −0xA8)", xy=(330, 6), xytext=(300, 45),
            arrowprops=dict(arrowstyle="->", color=DOUX), color=ENCRE, fontsize=9)
ax.annotate(".rdata décalée de 0xA8 :\nles mêmes données, un cran plus loin", xy=(503, 92), xytext=(255, 96), color=ENCRE, fontsize=9,
            arrowprops=dict(arrowstyle="->", color=DOUX))
ax.set_title("A (858f053c…) contre B (4493141e…) : 109 388 octets différents sur 632 320",
             loc="left", color=ENCRE, fontsize=11)
fig.savefig(OUT / "01_diff_variantes.png")
plt.close(fig)

# ---------------------------------------------------------------- 2. entropie de .text annotée
t = next(s for s in SEC if s[0] == ".text")
txt = a[t[3]:t[3] + t[4]]
fen = 512


def H(x):
    c = [0] * 256
    for v in x:
        c[v] += 1
    return -sum(k / len(x) * math.log2(k / len(x)) for k in c if k)


xs = [(t[1] + i) / 0x1000 for i in range(0, len(txt) - fen, fen // 2)]
ys = [H(txt[i:i + fen]) for i in range(0, len(txt) - fen, fen // 2)]
fig, ax = plt.subplots(figsize=(11, 3.6))
ax.fill_between(xs, ys, color=BLEU, alpha=.12, lw=0)
ax.plot(xs, ys, color=BLEU, lw=.9)
ax.set_ylim(3, 8.6)
ax.set_xlim(xs[0], xs[-1])
ax.set_xlabel("RVA dans .text (×0x1000)")
ax.set_ylabel("entropie (bits/octet)")
ax.axvspan(0x1, 0x3B, color=ORANGE, alpha=.08, lw=0)
ax.text(0x1E, 7.9, "zone des 4 routines SHA-1 auto-déchiffrantes\n(code déroulé, morceaux chiffrés)", ha="center",
        color=ORANGE, fontsize=9, weight="bold")
marques = [(0x1080, "SHA-1\nstandard", ORANGE), (0x10840, "SHA-1\nW[t-9]", ORANGE), (0x1DFC0, "SHA-1\nCh inversée", ORANGE),
           (0x2B840, "SHA-1\nboîte noire", ORANGE), (0x4194D, "PoW 1", ROUGE), (0x481DB, "PoW 2", ROUGE),
           (0x57BBA, "vérificateur", VERT), (0x637DF, "callback\nTLS", VIOLET), (0x65BAA, "VEH", VIOLET),
           (0x7A5C4, "entrée", ENCRE)]
for i, (rva, nom, c) in enumerate(marques):
    ax.axvline(rva / 0x1000, color=c, lw=1.1, ls="--")
    ax.text(rva / 0x1000 + .4, 3.25 + (i % 2) * .75, nom, color=c, fontsize=8, va="bottom")
ax.set_title("Carte de .text (variante A) : où se trouve quoi", loc="left", color=ENCRE, fontsize=11)
fig.savefig(OUT / "02_carte_text.png")
plt.close(fig)

# ---------------------------------------------------------------- 3. les passes du vérificateur
PASSES = {
    "A  (858f053c…)": [(3, "x"), (2, "x"), (4, "x"), (2, "x"), (1, "x"), (2, "x"), (3, "x"), (3, "x"), (3, "x"),
                       (2, "leurre"), (4, "x"), (2, "x"), (1, "x"), (2, "x"), (3, "message"), (3, "flag")],
    "B  (4493141e…)": [(6, "x"), (5, "x"), (3, "flag"), (2, "x"), (2, "leurre"), (3, "message"), (3, "x"), (6, "x"),
                       (5, "x"), (3, "x"), (2, "x"), (2, "x"), (3, "x"), (3, "x")],
}
STYLE = {"x": (VIDE, DOUX, ""), "leurre": (ORANGE, "#000000", "flag{n0t_md5_h45h}"),
         "message": (VIOLET, "#000000", "another castle"), "flag": (VERT, "#000000", "flag{32 hex}")}
fig, ax = plt.subplots(figsize=(11, 2.6))
for ligne, (nom, ps) in enumerate(PASSES.items()):
    y = 1 - ligne
    for k, (nb, genre) in enumerate(ps):
        fond, encre, _ = STYLE[genre]
        ax.add_patch(Rectangle((k + .04, y - .4), .92, .8, color=fond, lw=0))
        ax.text(k + .5, y + .14, f"P{k}", ha="center", va="center", fontsize=8.5, color=encre, weight="bold")
        ax.text(k + .5, y - .17, f"n={nb}", ha="center", va="center", fontsize=7.5, color=encre)
    ax.text(-.25, y, nom, ha="right", va="center", fontsize=10, color=ENCRE, weight="bold")
from matplotlib.patches import Patch  # noqa: E402
ax.legend(handles=[Patch(color=ORANGE, label="faux flag : flag{n0t_md5_h45h}"),
                   Patch(color=VIOLET, label="faux message : your flag is in another castle, sorry!"),
                   Patch(color=VERT, label="vrai flag : flag{<32 hex>}"),
                   Patch(color=VIDE, label="illisible une fois inversé")],
          loc="upper center", bbox_to_anchor=(.5, -.02), ncol=2, frameon=False, fontsize=8.5, labelcolor=ENCRE)
ax.set_xlim(-3.6, 16.2)
ax.set_ylim(-.55, 1.5)
ax.axis("off")
ax.set_title("Les passes du vérificateur (n = nombre de blocs de 16 octets du texte attendu)",
             loc="left", color=ENCRE, fontsize=10)
fig.savefig(OUT / "03_passes.png")
plt.close(fig)

# ---------------------------------------------------------------- 4. les 4 SHA-1 : mêmes entrées, sorties sans rapport
alea = random.Random(2026)
h = tuple(alea.getrandbits(32) for _ in range(5))
w = tuple(alea.getrandbits(32) for _ in range(16))
VAR = [("standard (0x1080)", dict()), ("W[t-9] (0x10840)", dict(prise=9)), ("Ch inversée (0x1DFC0)", dict(ch_echange=True)),
       ("boîte noire (0x2B840)", dict(rot_b=2, fin_ch=20))]
ref = sha1_variante(h, w)
bits_ref = "".join(f"{x:032b}" for x in ref)
fig, axs = plt.subplots(len(VAR), 1, figsize=(11, 2.9), sharex=True)
for ax, (nom, p) in zip(axs, VAR):
    out = sha1_variante(h, w, **p)
    bits = "".join(f"{x:032b}" for x in out)
    for i, (u, v) in enumerate(zip(bits, bits_ref)):
        ax.add_patch(Rectangle((i, 0), .92, 1, color=(ROUGE if u != v else VIDE) if p else (BLEU if u == "1" else VIDE), lw=0))
    nd = sum(u != v for u, v in zip(bits, bits_ref))
    ax.set_xlim(0, 160)
    ax.set_ylim(0, 1)
    ax.set_yticks([])
    ax.set_ylabel(nom, rotation=0, ha="right", va="center", fontsize=9, color=ENCRE)
    ax.text(161, .5, "160 bits de sortie" if not p else f"{nd}/160 bits différents", va="center", fontsize=8.5,
            color=DOUX if not p else ROUGE)
    for s in ax.spines.values():
        s.set_visible(False)
axs[-1].set_xticks([0, 32, 64, 96, 128, 160])
axs[-1].set_xticklabels(["a", "b", "c", "d", "e", ""])
axs[0].set_title("Même entrée, 4 SHA-1 : rouge = bit différent du standard", loc="left", color=ENCRE, fontsize=10)
fig.savefig(OUT / "04_sha1_variantes.png")
plt.close(fig)
# palette réduite : le vert sur noir n'a besoin que de peu de couleurs (fichiers ~4x plus légers)
from PIL import Image  # noqa: E402
for f in sorted(OUT.glob("0*.png")):
    Image.open(f).convert("RGB").quantize(colors=48).save(f, optimize=True)
    print(f"{f.name:24} {Image.open(f).size}  {f.stat().st_size} o")
