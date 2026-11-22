"""s02_hexdump.py : hexdump à une RVA (adresses affichées en VA).

    python s02_hexdump.py A.exe 0x1080 0x30
"""
import sys

from commun import PE, entier

pe = PE(sys.argv[1])
rva, n = entier(sys.argv[2]), entier(sys.argv[3])
b = pe.lire(rva, n)
for i in range(0, len(b), 16):
    l = b[i:i + 16]
    print(f"{pe.base + rva + i:016x}  {' '.join(f'{x:02x}' for x in l):<47}  "
          f"{''.join(chr(x) if 32 <= x < 127 else '.' for x in l)}")
