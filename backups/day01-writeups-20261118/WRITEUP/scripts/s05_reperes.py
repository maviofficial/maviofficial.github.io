"""s05_reperes.py : retrouve par SIGNATURE les repères du binaire (aucune adresse supposée).

  - routines SHA-1 auto-déchiffrantes : « push rbx/rbp/rsi/rdi … movabs rbp, 0x5F2AC71D93B8E604 »
  - boucles de preuve de travail     : « cmp r9, N ; je … ; mov r10, rcx ; shr r10, 32 ; imul r10, r8 »
  - points du vérificateur           : signatures de hulud/capture.py

    python s05_reperes.py A.exe [B.exe]
"""
import re
import struct
import sys

from commun import PE

SHA = re.escape(b"\x48\xbd" + struct.pack("<Q", 0x5F2AC71D93B8E604))
POW = rb"\x49\x81\xf9(....)(?:\x74.|\x0f\x84....)\x49\x89\xca\x49\xc1\xea\x20\x4d\x0f\xaf\xd0"
VERIF = {"début de passe": rb"\x0f\x29\xbd\x10\x07\x00\x00\x31\xc0\x48\x83\xf8\x10",
         "[IT]": rb"\xe8....\xa8\x01\x0f\x84....\x89\xd3",
         "[CMP] acc |= A^B^C": rb"\x40\x30\xf3\x30\xd3\x08\x9d",
         "décision": rb"\x88\x08\x80\x38\x00\x0f\x84"}

for chemin in sys.argv[1:]:
    pe = PE(chemin)
    _, va, vs, ro, rs = pe.section(".text")
    t = pe.d[ro:ro + rs]
    print(f"== {pe.chemin.name}")
    for m in re.finditer(SHA, t):
        debut = t.rfind(b"\x53\x55\x56\x57", max(0, m.start() - 0x20), m.start())
        print(f"  SHA-1 auto-déchiffrante   {pe.base + va + debut:#x}")
    for m in re.finditer(POW, t, re.S):
        print(f"  preuve de travail         {pe.base + va + m.start():#x}  ({struct.unpack('<I', m.group(1))[0]:,} tours)")
    for nom, motif in VERIF.items():
        pos = [m.start() for m in re.finditer(motif, t, re.S)]
        print(f"  {nom:25} {', '.join(hex(pe.base + va + p) for p in pos)}")
