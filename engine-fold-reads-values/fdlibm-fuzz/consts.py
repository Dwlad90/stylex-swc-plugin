import re,glob,struct
L='/Users/vladislavbuinovski/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/libm-0.2.16/src/math/'
known=set()
for f in glob.glob(L+'*.rs'):
    s=open(f).read()
    for m in re.finditer(r'0x([0-9a-fA-F]{8})\s*,\s*0x([0-9a-fA-F]{8})',s):
        known.add(int(m.group(1)+m.group(2),16))
    for m in re.finditer(r'(?<![\w.])(-?\d+\.\d+(?:[eE][-+]?\d+)?)',s):
        try: known.add(struct.unpack('>Q',struct.pack('>d',float(m.group(1))))[0])
        except: pass
    for m in re.finditer(r'0x([0-9a-fA-F]{16})',s): known.add(int(m.group(1),16))
P='/Users/vladislavbuinovski/Projects/Facebook/stylex-swc-plugin.git/bugfix/crates/stylex-evaluator/src/evaluate/engine_fold/math/'
for f in [P+'fdlibm.rs']+glob.glob(P+'fdlibm/*.rs'):
    for i,line in enumerate(open(f),1):
        for m in re.finditer(r'from_bits\(0x([0-9A-F_]+)\)',line):
            v=int(m.group(1).replace('_',''),16)
            if v not in known:
                print('UNKNOWN',f.split('/')[-1],i,hex(v),struct.unpack('>d',struct.pack('>Q',v))[0])
print('done',len(known))
