"""commun.py : lecture d'un PE sans jamais l'exécuter (utilisé par tous les scripts du writeup)."""
import struct
from pathlib import Path


class PE:
    def __init__(self, chemin):
        self.chemin = Path(chemin)
        self.d = self.chemin.read_bytes()
        e = struct.unpack_from("<I", self.d, 0x3C)[0]
        n = struct.unpack_from("<H", self.d, e + 6)[0]
        opt = struct.unpack_from("<H", self.d, e + 20)[0]
        self.base = struct.unpack_from("<Q", self.d, e + 24 + 24)[0]
        self.entree = struct.unpack_from("<I", self.d, e + 24 + 16)[0]
        self.sections = []                                   # (nom, rva, taille virtuelle, offset fichier, taille brute)
        for i in range(n):
            o = e + 24 + opt + 40 * i
            vs, va, rs, ro = struct.unpack_from("<IIII", self.d, o + 8)
            self.sections.append((self.d[o:o + 8].rstrip(b"\0").decode(), va, vs, ro, rs))

    def section(self, nom):
        return next(s for s in self.sections if s[0] == nom)

    def lire(self, rva, n):
        """Octets à une RVA (l'en-tête est à la RVA 0)."""
        if rva < 0x1000:
            return self.d[rva:rva + n]
        for _, va, vs, ro, rs in self.sections:
            if va <= rva < va + max(vs, rs):
                return self.d[ro + rva - va:ro + rva - va + n]
        raise ValueError(f"RVA {rva:#x} hors sections")


def entier(x):
    return int(x, 0)
