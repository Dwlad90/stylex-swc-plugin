import fs from 'fs';
const D='/Users/vladislavbuinovski/Projects/Facebook/stylex-swc-plugin.git/bugfix/crates/stylex-evaluator/src/evaluate/engine_fold/math/fdlibm/tests/';
const env={FRAC_PI_2:Math.PI/2,PI:Math.PI,'f64::INFINITY':Infinity,'f64::NEG_INFINITY':-Infinity,'f64::MAX':Number.MAX_VALUE,'f64::MIN_POSITIVE':2.2250738585072014e-308,'f64::NAN':NaN,'f64::EPSILON':Number.EPSILON};
const ev=s=>{s=s.trim();for(const[k,v]of Object.entries(env))s=s.split(k).join('('+v+')');s=s.replace(/_f64/g,'').replace(/f64::from_bits\((0x[0-9A-Fa-f_]+)\)/g,(m,h)=>{const b=new DataView(new ArrayBuffer(8));b.setBigUint64(0,BigInt(h.replace(/_/g,'')));return '('+b.getFloat64(0)+')'});try{return Function('return '+s)()}catch{return undefined}};
let tot=0,bad=0;
for(const f of fs.readdirSync(D)){const src=fs.readFileSync(D+f,'utf8');
 for(const m of src.matchAll(/const (\w+)_ROWS: &\[\(f64, f64\)\] = &\[(.*?)\];/gs)){
  const fn=m[1].toLowerCase(); if(!Math[fn]) {console.log('skip',fn);continue}
  for(const r of m[2].matchAll(/\(([^,()]+(?:\([^)]*\))?[^,()]*),\s*([^()]+?|[^,]*\([^)]*\)[^,]*)\),/g)){
   const x=ev(r[1]),y=ev(r[2]); if(x===undefined||y===undefined){continue}
   tot++; const g=Math[fn](x); if(!Object.is(g,y)){bad++;console.log(fn,r[1],'expect',y,'node',g)}}}}
console.log('total',tot,'mismatch',bad);
