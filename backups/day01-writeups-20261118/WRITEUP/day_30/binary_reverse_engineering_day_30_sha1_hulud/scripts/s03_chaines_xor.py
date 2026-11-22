"""s03_chaines_xor.py : retrouve les messages cachés en deux tableaux XOR dans .rdata.

Le code du vérificateur charge chaque message comme deux tableaux consécutifs de même
longueur (lea …, lea …+n) puis les combine par XOR. On cherche, dans .rdata, toute paire
de tableaux consécutifs ILLISIBLES seuls (sinon ce sont des chaînes Rust ordinaires)
dont le XOR donne du texte imprimable.

    python s03_chaines_xor.py A.exe
"""
import sys

from commun import PE

pe = PE(sys.argv[1])
_, va, vs, ro, rs = pe.section(".rdata")
d = pe.d[ro:ro + rs]


def lisible(b):
    return sum(32 <= c < 127 for c in b) / len(b)


vus = []
for n in range(12, 40):
    for o in range(0, len(d) - 2 * n):
        g, h = d[o:o + n], d[o + n:o + 2 * n]
        x = bytes(a ^ b for a, b in zip(g, h))
        if lisible(x) == 1 and x.count(b" ") >= 2 and x[:1].isalpha() and lisible(g) < .7 and lisible(h) < .7:
            if any(p <= o < p + m for p, m in vus):
                continue
            vus.append((o, 2 * n))
            print(f"rva {va + o:#x} ⊕ rva {va + o + n:#x}  ({n} o) -> {x.decode()!r}")
