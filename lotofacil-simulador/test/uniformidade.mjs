// Roda N sorteios sem interface e confere se todas as dezenas saem com a mesma frequência.
// Uso: node test/uniformidade.mjs [N] [lotofacil|megasena]
import { runDraw } from '../src/physics.js';
import { GAMES } from '../src/games.js';

const N = Number(process.argv[2] || 500);
const g = GAMES[process.argv[3] || 'lotofacil'];
const freq = new Array(g.total + 1).fill(0);
let incompletos = 0, tempo = 0;
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const r = runDraw({ total: g.total, picks: g.picks }, 1000 + i);
  if (!r.complete) incompletos++;
  tempo += r.time;
  for (const n of r.order) freq[n]++;
}
const esperado = (N * g.picks) / g.total;
let chi2 = 0;
for (let n = 1; n <= g.total; n++) chi2 += (freq[n] - esperado) ** 2 / esperado;
// Correção da variância (amostragem sem reposição) para comparar com o
// qui-quadrado de (total − 1) graus de liberdade.
const chi2corr = chi2 / (1 - g.picks / g.total);
const gl = g.total - 1;
const limite = gl * (1 - 2 / (9 * gl) + 1.645 * Math.sqrt(2 / (9 * gl))) ** 3; // Wilson–Hilferty, 5%
console.log(`${g.name} — sorteios: ${N}  incompletos: ${incompletos}  duração média simulada: ${(tempo / N).toFixed(1)} s`);
console.log(`tempo de CPU: ${((Date.now() - t0) / N).toFixed(0)} ms por sorteio`);
console.log('frequências:', freq.slice(1).join(' '));
console.log(`esperado por dezena: ${esperado}  qui² (${gl} gl): ${chi2corr.toFixed(1)}  (limite 5%: ${limite.toFixed(1)})`);
