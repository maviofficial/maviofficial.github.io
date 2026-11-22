"""s06_diff_variantes.py : compare deux variantes octet par octet, section par section.

    python s06_diff_variantes.py A.exe B.exe
"""
import sys

from commun import PE

a, b = PE(sys.argv[1]), PE(sys.argv[2])
total = sum(x != y for x, y in zip(a.d, b.d))
print(f"{total} octets différents sur {len(a.d)} ({100 * total / len(a.d):.1f} %)")
for (nom, va, vs, ro, rs), (_, _, vs2, _, _) in zip(a.sections, b.sections):
    n = sum(x != y for x, y in zip(a.d[ro:ro + rs], b.d[ro:ro + rs]))
    print(f"  {nom:8} {n:6} octets différents   taille virtuelle {vs:#x} -> {vs2:#x}")
# où sont passées les tables de A dans B ?
for nom, rva in (("T1", 0x87E60), ("R1", 0x87E78), ("T2", 0x87F08), ("R2", 0x87F20)):
    motif = a.lire(rva, 16)
    _, va, _, ro, rs = b.section(".rdata")
    o = b.d[ro:ro + rs].find(motif)
    print(f"  table {nom} : A rva {rva:#x} -> B rva {va + o:#x}  (décalage {va + o - rva:+#x})")
