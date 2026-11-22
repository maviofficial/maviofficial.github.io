"""s04_desasm.py : désassemble n octets à une RVA (Capstone, lecture seule).

    python s04_desasm.py A.exe 0x59CD2 0x21
"""
import sys

from capstone import CS_ARCH_X86, CS_MODE_64, Cs

from commun import PE, entier

pe = PE(sys.argv[1])
rva, n = entier(sys.argv[2]), entier(sys.argv[3])
for i in Cs(CS_ARCH_X86, CS_MODE_64).disasm(pe.lire(rva, n), pe.base + rva):
    print(f"{i.address:x}:  {i.bytes.hex(' '):<24} {i.mnemonic:6} {i.op_str}")
