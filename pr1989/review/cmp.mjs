import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const R='/Users/vladislavbuinovski/Projects/Facebook/stylex-swc-plugin.git/stylexjs/crates/stylex-rs-compiler';
const babel = require(require.resolve('@stylexjs/babel-plugin',{paths:[R]}));
const dist = require(R+'/dist/index.js');
const T = require(R+'/dist/transform').default ?? require(R+'/dist/transform');
const gate = require(R+'/dist/process-stylex-rules/fast-path-gate.js');
const coll = require(R+'/dist/process-stylex-rules/collation.js');
const c = (k,v)=>[k,{ltr:'',rtl:null,constKey:k,constVal:v},0];
const s = (k,ltr,p,rtl=null)=>[k,{ltr,rtl},p];
const cases = {
  basic: [c('xm','@media (min-width: 768px)'), s('a','.a{color:red}',3000), s('b','var(--xm){.b.b{color:red}}',6000)],
  guardSecond: [c('xm','@media (min-width: 768px)'), s('a','.a{color:red}',100), s('z','.z{color:red}',301), s('b','var(--xm){var(--xm){.b.b{color:red}}}',3100)],
  guardSecond2: [c('xm','@media (min-width: 768px)'), c('xs','@supports (x:y)'), s('a','.a{color:red}',100),s('z','.z{color:red}',250), s('b','var(--xs){var(--xm){.b.b{color:red}}}',3100)],
  belowShare: [c('xm','@media x'), s('a','.a{color:red}',1), s('v','var(--xm){:root{--v:1}}',0.2)],
  nan: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',NaN)],
  inf: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',Infinity)],
  neg: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',-5)],
  frac: [c('xm','@media x'),c('xc','@container y'), s('a','.a{color:red}',400.1), s('b','var(--xm){var(--xc){.b{color:red}}}',6000.3), s('d','.d{color:red}',400.3)],
  exactShare: [c('xm','@media x'), s('a','.a{color:red}',100), s('b','var(--xm){.b{color:red}}',3000), s('d','.d{color:red}',300)],
  layerColon: [c('xl','@layer a:b'), s('a','.a{color:red}',3000), s('b','var(--xl){.b{color:red}}',6000),s('d','.d{color:red}',5000)],
  compound: [c('xl','@scope a:hover:focus'), s('a','.a{color:red}',3000), s('b','var(--xl){.b{color:red}}',6000),s('d','.d{color:red}',5000)],
  pseudoEl: [c('xl','@scope a::before'), s('a','.a{color:red}',3000), s('b','var(--xl){.b{color:red}}',6000)],
  chain: [c('xm','@media x'), c('xn','var(--xm)'), s('a','.a{color:red}',3000), s('b','var(--xn){.b{color:red}}',6000)],
  space: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm) {.b{color:red}}',6000)],
  notAt: [c('xm','media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',6000)],
  num: [c('xm',5), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',6000)],
  undecl: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xq){.b{color:red}}',6000)],
  dup: [c('xm','plain'), c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',6000)],
  rtl: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{margin-left:1px}}',6000,'var(--xm){.b{margin-right:1px}}')],
  strPrio: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}','6000')],
  inner: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','.b{width:var(--xm)}var(--xm){.c{color:red}}',6000)],
  atOnly: [c('xm','@'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',6000)],
  big: [c('xm','@media x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',1e20),s('d','.d{color:red}',1e20)],
  minusZero: [c('xm','@media x'), s('b','var(--xm){.b{color:red}}',-0),s('d','.d{color:red}',0)],
  supportsCase: [c('xm','@SUPPORTS x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',6000),s('d','.d{color:red}',5000)],
  dashDash: [c('xm','@--x'), s('a','.a{color:red}',3000), s('b','var(--xm){.b{color:red}}',6000)],
  cvars: [c('x-m_1','@container x'), s('a','.a{color:red}',3000), s('b','var(--x-m_1){.b{color:red}}',6000),s('d','.d{color:red}',3301)],
};
let collation = coll.nativeCollationOf(T.collationDataVersion());
for (const cfg of [false, true, {useLayers:true}, {useLegacyClassNamesSort:true}]) for (const [n, rules] of Object.entries(cases)) {
  let a, b, nat;
  try { a = babel.processStylexRules(structuredClone(rules), cfg); } catch(e) { a = 'THROW '+e.message; }
  try { b = dist.processStylexRules(structuredClone(rules), cfg); } catch(e) { b = 'THROW '+e.message; }
  try { const input = gate.nativeInputOf(structuredClone(rules), cfg, collation); nat = input===null?'GATED':T.processStylexRulesNative(input.texts,input.lengths,input.kinds,input.priorities,input.config); } catch(e){ nat='THROW '+e.message; }
  const natTag = nat==null?'NULL':nat==='GATED'?'GATED':(nat===a?'same':'DIFF');
  console.log(JSON.stringify(cfg), n, a===b?'OK':'DIVERGE', 'native:', natTag);
  if (a!==b || natTag==='DIFF') { console.log(' babel:',JSON.stringify(a)); console.log(' rs   :',JSON.stringify(b)); if(natTag==='DIFF') console.log(' nat  :',JSON.stringify(nat)); }
}
