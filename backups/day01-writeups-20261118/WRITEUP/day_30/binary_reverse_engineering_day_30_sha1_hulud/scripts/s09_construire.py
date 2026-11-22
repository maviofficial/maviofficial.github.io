"""s09_construire.py : assemble la page du writeup à partir de son gabarit.

Rien n'est recopié à la main dans la page : ce script remplace, dans source/writeup_mavi.gabarit.html,
    {{CODE:fichier.py}}         -> le code source du script, tel quel (échappé HTML)
    {{RUN:script.py args…}}     -> la sortie RÉELLE du script, exécuté maintenant (A et B remplacés)
    {{LOG:sorties/poc_A.log}}   -> un journal enregistré (sortie de poc.py)
    {{IMG:fichier.png}}         -> l'image de img/, intégrée en data URI

    python s09_construire.py chemin/vers/A.exe chemin/vers/B.exe

Les binaires sont seulement LUS par les scripts ; aucun n'est exécuté.
"""
import base64
import html
import os
import re
import shlex
import subprocess
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent
A, B = sys.argv[1], sys.argv[2]
env = dict(os.environ, PYTHONIOENCODING="utf-8")


def code(m):
    return html.escape((ICI / m.group(2).strip()).read_text(encoding="utf-8").rstrip())


def run(m):
    args = [x.replace("$A", A).replace("$B", B) for x in shlex.split(m.group(2))]
    r = subprocess.run([sys.executable, str(ICI / args[0]), *args[1:]], capture_output=True, text=True,
                       encoding="utf-8", env=env, cwd=ICI)
    if r.returncode:
        raise SystemExit(f"échec de {args[0]} :\n{r.stderr}")
    sortie = r.stdout.rstrip().replace(A, "A.exe").replace(B, "B.exe")
    print(f"  RUN {m.group(2):45} {len(sortie.splitlines())} lignes")
    return html.escape(sortie)


def log(m):
    t = (RACINE / m.group(2).strip()).read_text(encoding="utf-8").rstrip()
    return html.escape(t)


def img(m):
    return "data:image/png;base64," + base64.b64encode((RACINE / "img" / m.group(2).strip()).read_bytes()).decode()


def invite(utilisateur, signe, chemin):
    """Invite façon Kali sur deux lignes : ┌──(m㉿vi)-[~/sha1-hulud] / └─$"""
    return (f'<span class="k1"><span class="u">┌──({utilisateur}㉿vi)-[</span><span class="p">{chemin}</span>'
            f'<span class="u">]</span></span><span class="u">└─{signe}</span>')


FAIRE = {"CODE": code, "RUN": run, "LOG": log, "IMG": img}
gabarit = (RACINE / "source" / "writeup_mavi.gabarit.html").read_text(encoding="utf-8")
# avant tout : fragments inclus et invites (ce sont des morceaux du gabarit, pas du contenu inséré)
gabarit = re.sub(r"\{\{INCLUDE:([^}]+)\}\}", lambda m: (RACINE / m.group(1).strip()).read_text(encoding="utf-8"), gabarit)
gabarit = re.sub(r"\{\{PROMPT_R(?::([^}]+))?\}\}", lambda m: invite("root", "#", m.group(1) or "~/sha1-hulud"), gabarit)
gabarit = re.sub(r"\{\{PROMPT_M(?::([^}]+))?\}\}", lambda m: invite("m", "$", m.group(1) or "~/sha1-hulud"), gabarit)
gabarit = gabarit.replace("{{PROMPT_M_COURT}}", "m㉿vi $")
# un seul passage : le texte inséré (par exemple le code de ce script) n'est jamais relu
page = re.sub(r"\{\{(CODE|RUN|LOG|IMG):([^}]+)\}\}",
              lambda m: FAIRE[m.group(1)](m), gabarit)
sortie = RACINE / "writeup_mavi_sha1_hulud.html"
sortie.write_text(page, encoding="utf-8")
print(f"écrit {sortie} ({len(page) // 1024} Kio)")
