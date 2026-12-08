// Gera um arquivo HTML autônomo por loteria (abre com duplo clique, sem servidor nem internet).
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { GAMES } from './src/games.js';

const template = readFileSync('src/template.html', 'utf8');
for (const g of Object.values(GAMES)) {
  const out = await build({
    entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false,
    legalComments: 'none', define: { __GAME__: JSON.stringify(g.id) },
  });
  const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const vars = { NAME: g.name, COLOR: g.color, COLS: g.cols, TOTAL: g.total, PICKS: g.picks, UICARDS: g.uiCards, PRINTCARDS: g.cardsPerRow > 2 ? 3 : 2 };
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k]).replace('/*__BUNDLE__*/', () => js);
  writeFileSync(`${g.id}-simulador.html`, html);
  console.log(`${g.id}-simulador.html: ${(html.length / 1024).toFixed(0)} KB`);
}
