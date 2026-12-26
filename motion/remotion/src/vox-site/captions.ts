// Legendas palavra por palavra. Tempos provisórios (distribuídos por frase);
// depois da narração final, são substituídos pelos tempos reais da ElevenLabs.
export type Word = { w: string; t: number; k?: boolean };
export type Line = { from: number; to: number; words: Word[] };

const KEY = new Set(['amador.', 'Google,', 'Google', 'concorrente.', 'site', 'WhatsApp', 'confia', 'SITE', '7', 'dias.']);

const line = (from: number, to: number, text: string): Line => {
  const ws = text.split(' ');
  const step = (to - from - 0.25) / ws.length;
  return { from, to, words: ws.map((w, i) => ({ w, t: from + i * step, k: KEY.has(w) })) };
};

export const CAPTIONS: Line[] = [
  line(0.1, 1.3, 'Seu negócio é bom.'),
  line(1.3, 3.2, 'Mas no celular, ele parece amador.'),
  line(3.3, 5.6, 'O cliente pesquisa no Google,'),
  line(5.6, 7.6, 'não acha a sua empresa,'),
  line(7.6, 9.6, 'acha o concorrente.'),
  line(9.6, 12.1, 'E fecha com ele.'),
  line(12.3, 15.0, 'Com site próprio, WhatsApp a um toque'),
  line(15.0, 17.6, 'e presença no Google,'),
  line(17.6, 22.1, 'o cliente encontra, confia e te chama.'),
  line(22.3, 25.6, 'Comenta SITE que eu te mostro'),
  line(25.6, 27.4, 'como ficaria o seu.'),
  line(27.4, 30.0, 'Com garantia de 7 dias.'),
];
