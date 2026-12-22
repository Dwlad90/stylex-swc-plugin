// Runs the same inputs through two fuzz binaries and counts different bits.
// Usage: node diff.mjs <binary a> <binary b> [count per static]
import { execFileSync } from 'node:child_process';

const [a, b, count = '200000'] = process.argv.slice(2);
const fns = ['acos','acosh','asin','asinh','atan','atan2','atanh','cbrt','cos','cosh','exp','expm1','log','log10','log1p','log2','sin','sinh','tan','tanh'];
// The high words that the ports compare against, with their neighbours.
const H = [0x3E400000,0x3E300000,0x3C900000,0x3C800000,0x3C600000,0x3E200000,0x3FE921FB,0x3FF921FB,0x4002D97C,0x413921FB,0x3FD33333,0x3FE90000,0x3FE59428,0x3FE00000,0x3FEF3333,0x3FF00000,0x3FDC0000,0x3FE60000,0x3FF30000,0x40038000,0x44100000,0x3FD62E42,0x3FD62E43,0x3FF0A2B2,0x40862E42,0x4043687A,0x40360000,0x41B00000,0x40000000,0x3FDA827A,0xBFD2BEC4,0x43400000,0x00100000,0x000FFFFF,0x7FEFFFFF,0x7FF00000,0x3FF6A09E,0x3FE6A09E,0x408633CE,0xC0874910,0x40874910];
const word = () => Math.floor(Math.random() * 2 ** 32);
const hex = (high, low) => (high >>> 0).toString(16).padStart(8, '0') + (low >>> 0).toString(16).padStart(8, '0');
const input = () => {
  if (Math.random() < 0.5) return hex(word(), word());
  const h = H[Math.floor(Math.random() * H.length)] + Math.floor(Math.random() * 5) - 2;
  const sign = Math.random() < 0.5 ? 0 : 0x80000000;
  const low = [0, 1, 0xFFFFFFFF, word()][Math.floor(Math.random() * 4)];
  return hex((h | sign) >>> 0, low);
};
const lines = [];
for (const f of fns) for (let i = 0; i < +count; i++) {
  lines.push(f === 'atan2' ? `${f} ${input()} ${input()}` : `${f} ${input()}`);
}
const text = lines.join('\n') + '\n';
const run = bin => execFileSync(bin, { input: text, maxBuffer: 1 << 30 }).toString().trim().split('\n');
const [left, right] = [run(a), run(b)];
let different = 0;
left.forEach((bits, i) => { if (bits !== right[i]) { different++; if (different <= 5) console.log(lines[i], bits, right[i]); } });
console.log(`${lines.length} inputs, ${different} different`);
process.exitCode = different === 0 ? 0 : 1;
