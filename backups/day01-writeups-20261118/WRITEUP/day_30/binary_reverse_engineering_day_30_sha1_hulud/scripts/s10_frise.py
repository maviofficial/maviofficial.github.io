"""s10_frise.py : la frise de mes essais sur SHA1-Hulud, dans l'ordre réel (fig 05).

Chaque étape est notée : essai raté, rabbit hole, piste, réussite. Les données sont ici,
en clair, pour que l'image se régénère à l'identique.

    python s10_frise.py [dossier_sortie]
"""
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "img"
OUT.mkdir(parents=True, exist_ok=True)

ETAPES = [  # (genre, texte court)
    ("rate", "10 flags\nau pif"),
    ("rate", "strings :\n1985 chaînes,\n0 « flag »"),
    ("rate", "UTF-16 ?\nUPX ? .NET ?\nrien"),
    ("piste", "XOR →\n« What is\nthe flag? »"),
    ("rabbit", "1er script XOR :\n~100 faux\npositifs"),
    ("piste", "entropie →\n4 SHA-1 qui se\ndéchiffrent"),
    ("rate", "forcer sete al :\nréaffiche\nmon entrée"),
    ("ok", "VM + débogueur :\nflag A\n(passe 15)"),
    ("rabbit", "mes 0xCC\nsont hachés :\nclés faussées"),
    ("rate", "émulation :\n49 passes\nau lieu de 16"),
    ("rate", "empreinte\nmachine\ndifférente"),
    ("rabbit", "relayer ma\nvraie machine :\nincohérent"),
    ("ok", "empreinte\n0x37C1… :\ntout se lit"),
    ("rabbit", "« 3 variantes » :\ne3b0c442 =\nfichier vide"),
    ("rabbit", "« recalculer\nles SHA-1 » :\nidentiques"),
    ("piste", "tables à −0xA8 :\nrelire dans\nle code"),
    ("ok", "flag B\n(passe 2)"),
]
COUL = {"rate": "#ff3b3b", "rabbit": "#ffb000", "piste": "#39d0ff", "ok": "#00ff41"}
NOM = {"rate": "essai raté", "rabbit": "rabbit hole", "piste": "piste", "ok": "réussite"}

plt.rcParams.update({"font.family": "DejaVu Sans Mono", "figure.facecolor": "#000", "axes.facecolor": "#000",
                     "savefig.facecolor": "#000", "figure.dpi": 150, "savefig.bbox": "tight"})
fig, ax = plt.subplots(figsize=(17, 5.6))
n = len(ETAPES)
ax.plot([-.6, n - .4], [0, 0], color="#1d6b33", lw=2, zorder=1)
for i, (genre, texte) in enumerate(ETAPES):
    c = COUL[genre]
    haut = i % 2 == 0
    y = 1.0 if haut else -1.0
    ax.plot([i, i], [0, y * .55], color=c, lw=1.2, zorder=2)
    ax.scatter([i], [0], s=150 if genre == "ok" else 90, color=c, zorder=3, edgecolors="#000", linewidths=1.5)
    ax.text(i, y * .62, texte, ha="center", va="bottom" if haut else "top", fontsize=8.3, color=c, linespacing=1.25)
    ax.text(i, -.09 if haut else .09, f"{i + 1:02d}", ha="center", va="top" if haut else "bottom", fontsize=7.5, color="#2fa84f")
for k, (g, nom) in enumerate(NOM.items()):
    ax.scatter([k * 3.2], [-2.05], s=70, color=COUL[g])
    ax.text(k * 3.2 + .25, -2.05, nom, va="center", fontsize=9, color="#b9f5c8")
ax.set_xlim(-.8, n - .2)
ax.set_ylim(-2.35, 2.25)
ax.axis("off")
ax.set_title("Mes essais sur SHA1-Hulud, dans l'ordre : la plupart ne donnent rien, et c'est normal",
             loc="left", color="#7dffa0", fontsize=11.5)
fichier = OUT / "05_frise_essais.png"
fig.savefig(fichier)
plt.close(fig)
from PIL import Image  # noqa: E402
Image.open(fichier).convert("RGB").quantize(colors=48).save(fichier, optimize=True)
print(f"{fichier.name}  {Image.open(fichier).size}  {fichier.stat().st_size} o  ({n} étapes)")
