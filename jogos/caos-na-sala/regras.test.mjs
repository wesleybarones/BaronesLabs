import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const script = id => html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`))[1];
const { CARTAS, R, FAIXAS, ENFEITES, PODIO, VITORIAS, LANTERNAS } = new Function(`${script('cartas')}\n${script('regras')}\nreturn { CARTAS, R, FAIXAS, ENFEITES, PODIO, VITORIAS, LANTERNAS };`)();
const semente = (s = 1) => () => (s = (s * 16807) % 2147483647) / 2147483647;

test('nomes: de 4 a 10, sem vazio nem repetido', () => {
  assert.equal(R.validarNomes(['Ana', 'Bia', 'Caio']).ok, false);
  assert.deepEqual(R.validarNomes([' Ana ', 'Bia', '', 'Caio', 'Duda']).nomes, ['Ana', 'Bia', 'Caio', 'Duda']);
  assert.equal(R.validarNomes(['Ana', 'ana ', 'Caio', 'Duda']).ok, false);
  assert.equal(R.validarNomes([...'abcdefghij']).ok, true);
  assert.equal(R.validarNomes([...'abcdefghijk']).ok, false);
});

test('ordem: blocos com os seis e nunca dois iguais seguidos', () => {
  for (let s = 1; s < 300; s++) for (const total of [8, 12]) {
    const o = R.montarOrdem(total, semente(s));
    assert.equal(o.length, total);
    for (let b = 0; b < total; b += 6) { const x = o.slice(b, b + 6); assert.equal(new Set(x).size, x.length); }
    for (let i = 1; i < total; i++) assert.notEqual(o[i], o[i - 1]);
  }
});

test('ordem: só com os jogos ligados', () => {
  for (let s = 1; s < 200; s++) for (const tipos of [['bomba'], ['bomba', 'mimica'], ['impostor', 'mimica', 'provavel']]) {
    const o = R.montarOrdem(8, semente(s), tipos, 'bomba');
    assert.equal(o.length, 8); assert.deepEqual([...new Set(o)].sort(), [...tipos].sort());
    if (tipos.length > 1) { assert.notEqual(o[0], 'bomba'); for (let i = 1; i < 8; i++) assert.notEqual(o[i], o[i - 1]); }
  }
  assert.deepEqual(R.jogosLigados([]), R.TIPOS); assert.deepEqual(R.jogosLigados(['xadrez', 'mimica']), ['mimica']); assert.deepEqual(R.jogosLigados(undefined), R.TIPOS);
});

test('mão na cabeça: duelos e sinais', () => {
  for (let s = 1; s < 300; s++) {
    for (let n = 4; n <= 10; n++) {
      const d = R.sortearDuelos(n, semente(s)), t = d.flat(); assert.equal(d.length, Math.ceil(n / 2)); assert.equal(new Set(t).size, n); assert.ok(d.every(([a, b]) => a !== b));
    }
    const v = R.sinaisDuelo(semente(s)), total = v.slice(0, -1).reduce((a, x) => a + x.ms, 0);
    assert.equal(v.at(-1).cor, 'verde'); assert.equal(v.filter(x => x.cor === 'verde').length, 1); assert.equal(v[0].cor, 'vermelho'); assert.ok(total >= 1500 && total < 25000);
    assert.ok(v.slice(0, -1).every(x => x.ms >= 900), 'sem piscar rápido');
  }
  assert.deepEqual(R.pontosDuelos(5, [1, 3, 1]), [0, 2, 0, 1, 0]);
});

test('última rodada vale o dobro', () => {
  assert.deepEqual(R.valerDobro([1, 0, 2], 7, 8), [2, 0, 4]); assert.deepEqual(R.valerDobro([1, 0, 2], 6, 8), [1, 0, 2]);
});

test('o que sou eu: pontos e chegada em quem já tinha o jogo', () => {
  assert.deepEqual([0, 1, 2, 3].map(a => R.pontosEu(4, 2, a)), [[0, 0, 0, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 2, 0]]);
  assert.deepEqual(R.jogosSalvos({ jogos: ['bomba', 'mimica'] }), ['bomba', 'mimica', 'eu', 'duelo']); assert.deepEqual(R.jogosSalvos({ jogos: ['bomba'], conhece: ['bomba', 'impostor', 'mimica', 'provavel', 'eu'] }), ['bomba', 'duelo']); assert.deepEqual(R.jogosSalvos({ jogos: ['bomba'], conhece: R.TIPOS }), ['bomba']);
  assert.deepEqual(R.jogosSalvos(null), R.TIPOS);
});

test('baralho: não repete até acabar e depois recomeça', () => {
  const r = semente(7), base = ['a', 'b', 'c', 'd'];
  let usados = [], saiu = [];
  for (let i = 0; i < 4; i++) { const x = R.sacar(base, [], usados, r); usados = x.usados; saiu.push(x.carta); }
  assert.deepEqual([...saiu].sort(), base);
  const de_novo = R.sacar(base, [], usados, r);
  assert.ok(base.includes(de_novo.carta));
  assert.notEqual(de_novo.carta, saiu[3]);
  assert.equal(de_novo.usados.length, 1);
});

test('baralho: cartas da família aparecem cerca de metade das vezes', () => {
  const r = semente(3), base = CARTAS.mimica;
  let n = 0;
  for (let i = 0; i < 2000; i++) if (R.sacar(base, ['nossa'], [], r).carta === 'nossa') n++;
  assert.ok(n > 850 && n < 1150, `${n}`);
});

test('baralho: impostor usa a palavra como chave', () => {
  const base = [{ p: 'Pizza', c: 'Comida' }, { p: 'Uber', c: 'Transporte' }];
  assert.equal(R.sacar(base, [], ['Pizza'], semente()).carta.p, 'Uber');
});

test('temas do impostor: filtra, mistura e nunca fica sem palavra', () => {
  const base = CARTAS.impostor, fam = [{ p: 'Fusca do vô', c: 'Objetos' }, { p: 'Tia Lu', c: 'Lendas' }];
  const temas = [...new Set(base.map(c => c.c))];
  assert.equal(temas.length, 12);
  for (const t of temas) assert.ok(R.filtrarTemas(base, [], [t]).base.length >= 15, t);
  assert.ok(R.filtrarTemas(base, fam, ['Comida', 'Bichos']).base.every(c => ['Comida', 'Bichos'].includes(c.c)));
  assert.deepEqual(R.filtrarTemas(base, fam, ['Objetos']).familia.map(c => c.p), ['Fusca do vô']);
  assert.deepEqual(R.filtrarTemas(base, fam, [R.FAMILIA]), { base: [], familia: fam });
  assert.equal(R.filtrarTemas(base, fam, []).base.length, base.length);
  assert.equal(R.filtrarTemas(base, [], [R.FAMILIA]).base.length, base.length);
});

test('tema pequeno recomeça sozinho e aguenta uma carta só', () => {
  const r = R.sacar([], [{ p: 'X', c: 'Y' }], ['Pizza', 'X'], semente());
  assert.equal(r.carta.p, 'X');
  assert.deepEqual(r.usados, ['Pizza', 'X']);
});

test('bomba: 25 a 60 s, ou 40 a 65 s com 7 ou mais', () => {
  for (const [n, a, b] of [[4, 25, 60], [6, 25, 60], [7, 40, 65], [10, 40, 65]]) {
    assert.equal(R.duracaoBomba(n, () => 0), a);
    assert.ok(R.duracaoBomba(n, () => 0.9999) <= b && R.duracaoBomba(n, () => 0.9999) > b - 1);
  }
  assert.deepEqual(R.pontosBomba(4, 2), [1, 1, 0, 1]);
});

test('impostor: quantidade e pontos', () => {
  for (const [n, q] of [[4, 1], [6, 1], [7, 2], [10, 2]]) for (let s = 1; s < 50; s++) {
    const i = R.sortearImpostores(n, semente(s));
    assert.equal(new Set(i).size, q);
    assert.ok(i.every(x => x >= 0 && x < n));
  }
  assert.deepEqual(R.pontosImpostor(4, [1], 1), [1, 0, 1, 1]);
  assert.deepEqual(R.pontosImpostor(4, [1], 0), [0, 2, 0, 0]);
  assert.deepEqual(R.pontosImpostor(7, [1, 5], null), [0, 2, 0, 0, 0, 2, 0]);
  assert.deepEqual(R.pontosImpostor(7, [1, 5], 5), [1, 0, 1, 1, 1, 0, 1]);
});

test('mímica e mais provável', () => {
  assert.deepEqual(R.pontosMimica(4, 0, [2, 2, 3]), [3, 0, 2, 1]);
  assert.deepEqual(R.pontosMimica(4, 0, []), [0, 0, 0, 0]);
  assert.deepEqual(R.pontosProvavel(5, [0, 4]), [1, 0, 0, 0, 1]);
});

test('classificação com empate', () => {
  assert.deepEqual(R.classificar([3, 5, 5, 1]).map(x => [x.i, x.lugar]), [[1, 1], [2, 1], [0, 3], [3, 4]]);
});

test('cartas: quantidade mínima, sem repetidas, sem travessão', () => {
  const min = { bomba: 140, impostor: 80, mimica: 80, provavel: 160, eu: 200, mico: 160 };
  for (const [k, m] of Object.entries(min)) {
    const t = CARTAS[k].map(c => R.chave(c));
    assert.ok(t.length >= m, `${k}: ${t.length}`);
    assert.equal(new Set(t.map(x => x.toLowerCase())).size, t.length, k);
    assert.ok(t.every(x => !/[—–]/.test(x)), k);
  }
  const porTema = {}; for (const c of CARTAS.eu) { assert.ok(c.p && c.c); porTema[c.c] = (porTema[c.c] || 0) + 1; }
  assert.ok(Object.keys(porTema).length >= 10 && Object.values(porTema).every(x => x >= 18), JSON.stringify(porTema));
  for (const c of CARTAS.impostor) { // a pista é uma palavra só e não entrega a resposta
    assert.match(c.d, /^[\p{L}]+$/u, c.p); assert.ok(c.p && c.c && !c.p.toLowerCase().includes(c.d.toLowerCase()), c.p); assert.notEqual(c.d, c.c);
  }
});

test('pódio: frases pela colocação, sem repetir', () => {
  const de = Object.fromEntries(Object.entries(PODIO).flatMap(([k, v]) => v.map(x => [x[0], k])));
  const todas = [...Object.values(PODIO).flat(), ...ENFEITES];
  assert.equal(new Set(Object.values(PODIO).flat().map(x => x[0])).size, Object.values(PODIO).flat().length);
  for (const x of todas) { assert.equal(x.length, 2); assert.ok(x[0].length <= 24 && x[1].length <= 72 && !/[—–]/.test(x.join('')), x.join()); }
  for (const v of Object.values(PODIO)) assert.ok(v.length >= 12);
  assert.ok(VITORIAS.length >= 15 && LANTERNAS.length >= 20); assert.ok([...VITORIAS, ...LANTERNAS].every(x => !/[—–]/.test(x)));
  for (let n = 4; n <= 10; n++) for (let s = 1; s < 60; s++) {
    const rng = semente(s * 31 + n), pts = Array.from({ length: n }, () => Math.floor(rng() * 12)), t = R.darTitulos(pts, PODIO, ENFEITES, [], rng);
    assert.equal(new Set(t.map(x => x.titulo)).size, n);
    const max = Math.max(...pts), min = Math.min(...pts); if (max === min) continue;
    t.forEach((x, i) => { if (pts[i] === max) assert.equal(de[x.titulo], 'ouro'); else if (pts[i] === min) assert.equal(de[x.titulo], 'lanterna'); else assert.ok(!['ouro', 'lanterna'].includes(de[x.titulo])); });
    const feitos = Object.fromEntries(FAIXAS.map(f => [f[0], pts.map(() => Math.floor(rng() * 3))])), d = R.darFeitos(pts, feitos, FAIXAS, rng);
    const cheios = d.filter(Boolean); assert.equal(new Set(cheios).size, cheios.length); assert.ok(!/undefined/.test(d.join()));
  }
  assert.deepEqual(R.darTitulos([9, 7, 5, 4, 3, 2, 1], PODIO, ENFEITES, [], semente()).map(x => de[x.titulo]), ['ouro', 'quase', 'bronze', 'meio', 'meio', 'baixo', 'lanterna']);
  // quem venceu não leva zoeira, e dois com o mesmo feito não recebem a mesma frase
  assert.deepEqual(R.darFeitos([5, 1, 1, 0], { explodiu: [3, 0, 0, 0] }, FAIXAS, semente()), ['', '', '', '']);
  const r = R.darFeitos([5, 4, 1, 0], { descobriu: [3, 3, 0, 0] }, FAIXAS, semente()); assert.match(r[0], /descobriu quem era 3 vezes/); assert.equal(r[1], '');
  // o que saiu nas partidas anteriores fica para o fim
  const ditas = LANTERNAS.slice(0, -1); assert.equal(R.frescas(LANTERNAS, ditas, semente())[0], LANTERNAS.at(-1));
});
