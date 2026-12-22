import {execFileSync} from 'child_process';
const fns=['acos','acosh','asin','asinh','atan','atan2','atanh','cbrt','cos','cosh','exp','expm1','log','log10','log1p','log2','sin','sinh','tan','tanh'];
const dv=new DataView(new ArrayBuffer(8));
const hex=x=>{dv.setFloat64(0,x);return dv.getBigUint64(0).toString(16).padStart(16,'0')};
const fromBits=b=>{dv.setBigUint64(0,b);return dv.getFloat64(0)};
const H=[0x3E400000,0x3E300000,0x3C900000,0x3C800000,0x3C600000,0x3E200000,0x3FE921FB,0x3FF921FB,0x4002D97C,0x413921FB,0x3FD33333,0x3FE90000,0x3FE59428,0x3FE00000,0x3FEF3333,0x3FF00000,0x3FDC0000,0x3FE60000,0x3FF30000,0x40038000,0x44100000,0x3FD62E42,0x3FD62E43,0x3FF0A2B2,0x40862E42,0x4043687A,0x40360000,0x41B00000,0x40000000,0x3FDA827A,0xBFD2BEC4,0x43400000,0x00100000,0x000FFFFF,0x7FEFFFFF,0x7FF00000,0x3FF6A09E,0x3FE6A09E,0x408633CE,0xC0874910,0x40874910];
const xs=[];
for(const h of H) for(let d=-2;d<=2;d++) for(let k=0;k<40;k++){const hh=(h+d)>>>0;const lo=k<3?[0,1,0xFFFFFFFF][k]:Math.floor(Math.random()*2**32);for(const s of [0,0x80000000]) xs.push(fromBits(BigInt(((hh|s)>>>0))<<32n|BigInt(lo)))}
// near multiples of pi/2 (medium + large reduction)
for(let n=1;n<5000;n++){const v=n*Math.PI/2;for(let u=-3;u<=3;u++){dv.setFloat64(0,v);xs.push(fromBits(dv.getBigUint64(0)+BigInt(u)))}}
xs.push(6381956970095103*2**797,-6381956970095103*2**797,5.319372648326541e+255,1e22,1e300,2**1023);
for(let i=0;i<3000;i++){xs.push(709.43+Math.random()*0.36);xs.push(-(708+Math.random()*38));}
const lines=[],exp=[];
for(const f of fns) for(const a of xs){const b=xs[Math.floor(Math.random()*xs.length)]; if(f==='atan2'){lines.push(`${f} ${hex(a)} ${hex(b)}`);exp.push([f,a,b,Math.atan2(a,b)])} else {lines.push(`${f} ${hex(a)}`);exp.push([f,a,null,Math[f](a)])}}
const out=execFileSync('./fz-after',{input:lines.join('\n')+'\n',maxBuffer:1<<30}).toString().trim().split('\n');
const stats={},samples={};
out.forEach((h,i)=>{const [f,a,b,e]=exp[i];stats[f]??=[0,0];stats[f][0]++;const eh=Number.isNaN(e)?'7ff8000000000000':hex(e); if(h!==eh){stats[f][1]++;(samples[f]??=[]).length<4&&samples[f].push([a,b,e,fromBits(BigInt('0x'+h))])}});
for(const f of fns) console.log(f,stats[f],JSON.stringify(samples[f]??[]));
// hypot & pow sanity
let hb=0;for(let i=0;i<20000;i++){const a=(Math.random()-0.5)*10**(Math.random()*20-10),b=(Math.random()-0.5)*10**(Math.random()*20-10),c=(Math.random()-0.5)*3;
 const vals=[a,b,c];let max=0;const abs=vals.map(v=>{const x=Math.abs(v);if(x>max)max=x;return x});let s=0,comp=0;for(const x of abs){const n=x/max;const sm=n*n-comp;const p=s+sm;comp=(p-s)-sm;s=p}
 if(!Object.is(Math.sqrt(s)*max,Math.hypot(a,b,c)))hb++;}
console.log('hypot model mismatches',hb);
let pb=0;for(let i=0;i<200000;i++){const a=fromBits(BigInt(Math.floor(Math.random()*2**32))<<32n|BigInt(Math.floor(Math.random()*2**32)));if(Number.isNaN(a))continue;if(!Object.is(Math.pow(a,2),a*a))pb++;const s=a===-Infinity?Infinity:Math.sqrt(a+0);if(!Object.is(Math.pow(a,0.5),s))pb++;}
console.log('pow 2/0.5 model mismatches',pb, Object.is(Math.pow(-0,0.5),0), Math.pow(-Infinity,0.5));
