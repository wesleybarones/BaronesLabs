// Converte uma fonte OTF/TTF para o formato typeface.json usado pelo Text3D (three.js)
const opentype = require('opentype.js');
const fs = require('fs');
const [,, entrada, saida] = process.argv;
const buf = fs.readFileSync(entrada); const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const scale = (1000 * 100) / ((font.unitsPerEm || 2048) * 72);
const chars = ' abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ.,:;!?%+-–…"“”\'()/&@#*';
const glyphs = {};
for (const ch of chars) {
  const g = font.charToGlyph(ch);
  if (!g) continue;
  let o = '';
  for (const c of g.path.commands) {
    const r = (v) => Math.round(v * scale);
    if (c.type === 'M') o += `m ${r(c.x)} ${r(c.y)} `;
    else if (c.type === 'L') o += `l ${r(c.x)} ${r(c.y)} `;
    else if (c.type === 'Q') o += `q ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} `;
    else if (c.type === 'C') o += `b ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} `;
  }
  glyphs[ch] = { ha: Math.round(g.advanceWidth * scale), x_min: Math.round((g.xMin||0) * scale), x_max: Math.round((g.xMax||0) * scale), o };
}
const out = {
  glyphs, familyName: "Inter Black", ascender: Math.round(font.ascender * scale), descender: Math.round(font.descender * scale),
  underlinePosition: Math.round((font.tables.post.underlinePosition||0) * scale), underlineThickness: Math.round((font.tables.post.underlineThickness||0) * scale),
  boundingBox: { yMin: Math.round(font.tables.head.yMin * scale), xMin: Math.round(font.tables.head.xMin * scale), yMax: Math.round(font.tables.head.yMax * scale), xMax: Math.round(font.tables.head.xMax * scale) },
  resolution: 1000,
};
fs.writeFileSync(saida, JSON.stringify(out));
console.log('glyphs', Object.keys(glyphs).length);
