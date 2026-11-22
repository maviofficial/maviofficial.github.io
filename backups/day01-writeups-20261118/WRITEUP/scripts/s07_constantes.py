"""s07_constantes.py : relit toutes les constantes du chiffrement dans le CODE du vérificateur
(hulud/generique.py), sans adresse supposée. Les routines SHA-1 sont repérées par signature.

    python s07_constantes.py A.exe [B.exe]
"""
import re
import struct
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))       # …/09_SHA1_HULUD_PAS_A_PAS
from hulud.generique import extraire  # noqa: E402

from commun import PE  # noqa: E402

for chemin in sys.argv[1:]:
    pe = PE(chemin)
    _, va, _, ro, rs = pe.section(".text")
    t = pe.d[ro:ro + rs]
    sig = re.escape(b"\x48\xbd" + struct.pack("<Q", 0x5F2AC71D93B8E604))
    routines = {va + t.rfind(b"\x53\x55\x56\x57", max(0, m.start() - 0x20), m.start()) for m in re.finditer(sig, t)}
    c = extraire(pe.d, routines)
    print(f"== {pe.chemin.name}")
    for k, v in vars(c).items():
        if isinstance(v, int):
            v = hex(v)
        elif k in ("t1", "t2", "mix_mul", "sha_etapes"):
            v = [hex(x) for x in v]
        print(f"  {k:10} {v}")
