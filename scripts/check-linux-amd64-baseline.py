#!/usr/bin/env python3
"""Reject amd64 release executables whose ELF notes require a newer CPU ISA.

GOAMD64 does not constrain the C startup objects linked into a CGO executable.
This check complements the pinned baseline builder and target-like execution;
it does not infer the instruction set of arbitrary unmarked machine code.
"""
import argparse
from pathlib import Path
import struct
import sys


def check(data):
    if len(data) < 64 or data[:7] != b'\x7fELF\x02\x01\x01':
        raise ValueError('expected a complete little-endian ELF64 executable')
    kind, machine, version = struct.unpack_from('<HHI', data, 16)
    if kind not in (2, 3) or machine != 62 or version != 1:
        raise ValueError('expected a Linux amd64 executable')
    offset = struct.unpack_from('<Q', data, 32)[0]
    entry_size, count = struct.unpack_from('<HH', data, 54)
    if entry_size != 56 or not 0 < count < 65535 or offset < 64:
        raise ValueError('unsupported ELF program headers')
    if offset + count * entry_size > len(data):
        raise ValueError('truncated ELF program headers')
    ranges = set()
    for index in range(count):
        pos = offset + index * entry_size
        segment_type = struct.unpack_from('<I', data, pos)[0]
        if segment_type not in (4, 0x6474e553):  # PT_NOTE / PT_GNU_PROPERTY
            continue
        start, size = struct.unpack_from('<Q', data, pos + 8)[0], struct.unpack_from('<Q', data, pos + 32)[0]
        if start + size > len(data):
            raise ValueError('truncated ELF note segment')
        ranges.add((start, size))
    for start, size in ranges:
        end = start + size
        while start < end:
            if end - start < 12:
                raise ValueError('truncated ELF note header')
            name_size, desc_size, note_type = struct.unpack_from('<III', data, start)
            name_start = start + 12
            desc_start = name_start + ((name_size + 3) & ~3)
            next_note = desc_start + ((desc_size + 3) & ~3)
            if next_note > end:
                raise ValueError('truncated ELF note data')
            if note_type == 5 and data[name_start:name_start + name_size] == b'GNU\0':
                prop = desc_start
                prop_end = desc_start + desc_size
                while prop < prop_end:
                    if prop_end - prop < 8:
                        raise ValueError('truncated GNU property header')
                    prop_type, prop_size = struct.unpack_from('<II', data, prop)
                    value_start = prop + 8
                    next_prop = value_start + ((prop_size + 7) & ~7)
                    if next_prop > prop_end:
                        raise ValueError('truncated GNU property data')
                    if prop_type == 0xc0008002:  # GNU_PROPERTY_X86_ISA_1_NEEDED
                        if prop_size != 4:
                            raise ValueError('invalid required x86 ISA property')
                        needed = struct.unpack_from('<I', data, value_start)[0]
                        if needed & ~1:
                            raise ValueError(f'required x86 ISA mask 0x{needed:x} exceeds x86-64 baseline; rebuild with the pinned baseline builder')
                    prop = next_prop
            start = next_note


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('binaries', nargs='+', type=Path)
    args = parser.parse_args()
    for path in args.binaries:
        try:
            check(path.read_bytes())
        except (OSError, ValueError) as error:
            print(f'{path.name}: {error}', file=sys.stderr)
            return 1
        print(f'{path.name}: ELF required CPU ISA is compatible with x86-64 baseline')
    return 0


if __name__ == '__main__':
    sys.exit(main())
