"""s01_identite.py : empreinte SHA-256, en-tête PE et sections de chaque binaire donné.

    python s01_identite.py A.exe [B.exe ...]
"""
import hashlib
import sys

from commun import PE

for chemin in sys.argv[1:]:
    pe = PE(chemin)
    print(f"{hashlib.sha256(pe.d).hexdigest()}  {len(pe.d)} octets  {pe.chemin.name}")
    print(f"  ImageBase {pe.base:#x}   entrée RVA {pe.entree:#x}   e_lfanew {pe.d[0x3C]:#x}")
    for nom, va, vs, ro, rs in pe.sections:
        print(f"  {nom:8} rva {va:#07x}  virt {vs:#07x}  brut {rs:#07x}")
