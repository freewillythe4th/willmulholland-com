const ink = '#1F1511';
const soft = '#5C4F47';
const blue = '#2563EB';
const serif = '"Instrument Serif", serif';
const sans = 'Inter, sans-serif';

export async function downloadCard(name, type, rows) {
  const brain = new Image();
  brain.src = '/images/quiz-network.svg';
  const fonts = [`400 148px ${serif}`, `italic 54px ${serif}`, `400 34px ${sans}`, `700 30px ${sans}`];
  await Promise.all([brain.decode(), ...fonts.map(font => document.fonts.load(font))]);
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F2EDE3';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, 1012, 1282);
  ctx.drawImage(brain, 780, 55, 230, 210);

  function line(text, x, y, font, colour = ink, width = 900) {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y, width);
  }
  function wrap(text, y, font, height, colour) {
    ctx.font = font;
    let current = '';
    for (const word of text.split(' ')) {
      const next = current ? `${current} ${word}` : word;
      if (ctx.measureText(next).width > 900) {
        line(current, 90, y, font, colour);
        current = word;
        y += height;
      } else current = next;
    }
    line(current, 90, y, font, colour);
  }
  ctx.letterSpacing = '4px';
  line('INTELLIGENT GROWTH', 90, 129, `700 26px ${sans}`);
  ctx.letterSpacing = '0px';
  const owner = `${name}’s AI Marketer Archetype`;
  ctx.font = `400 34px ${sans}`;
  if (ctx.measureText(owner).width > 680) {
    line(`${name}’s`, 90, 204, ctx.font, soft, 670);
    line('AI Marketer Archetype', 90, 249, ctx.font, soft);
  } else line(owner, 90, 249, ctx.font, soft);
  line(type.name, 84, 399, `400 148px ${serif}`, blue);
  wrap(type.tagline, 476, `400 36px ${sans}`, 46, ink);
  ctx.fillStyle = '#EBE5D8';
  ctx.fillRect(72, 571, 936, 230);
  ctx.fillStyle = blue;
  ctx.fillRect(72, 571, 6, 230);
  wrap(`“${type.cardQuote}”`, 650, `italic 52px ${serif}`, 59, ink);

  rows.forEach(({ name: label, pct, color }, i) => {
    const y = 893 + i * 87;
    line(label, 90, y, `${i ? 400 : 700} 30px ${sans}`, color);
    ctx.fillStyle = '#EBE5D8';
    ctx.fillRect(367, y - 21, 510, 20);
    ctx.fillStyle = color;
    ctx.fillRect(367, y - 21, 510 * pct / 100, 20);
    ctx.textAlign = 'right';
    line(`${pct}%`, 990, y, `700 30px ${sans}`, color);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = ink;
  ctx.fillRect(90, 1212, 900, 2);
  line('intelligentgrowth.app/quiz', 90, 1272, `700 28px ${sans}`);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `intelligent-growth-${type.id}-report-card.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
