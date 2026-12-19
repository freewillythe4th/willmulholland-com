const ink = '#0E2252';
const soft = '#5B6680';
const yellow = '#FDE047';
const serif = '"Instrument Serif", serif';
const sans = 'Inter, sans-serif';

export async function downloadCard(name, type, rows) {
  const brain = new Image();
  brain.src = '/images/quiz-network.svg';
  const fonts = [`400 148px ${serif}`, `italic 148px ${serif}`, `400 34px ${sans}`, `700 30px ${sans}`];
  await Promise.all([brain.decode(), ...fonts.map(font => document.fonts.load(font))]);
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 1080, 422);
  ctx.drawImage(brain, 772, 22, 242, 220);

  function line(text, x, y, font, colour = ink, width = 900) {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y, width);
  }
  function wrap(text, y, font, height, colour, width = 900) {
    ctx.font = font;
    const lines = [];
    let current = '';
    for (const word of text.split(' ')) {
      const next = current ? `${current} ${word}` : word;
      if (ctx.measureText(next).width > width) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    lines.push(current);
    lines.forEach((text, i) => line(text, (1080 - width) / 2, y + (i - (lines.length - 1) / 2) * height, font, colour, width));
  }
  ctx.letterSpacing = '4px';
  line('INTELLIGENT GROWTH', 90, 92, `700 26px ${sans}`, '#FFFFFF');
  ctx.letterSpacing = '0px';
  const owner = `${name}’s AI Marketer Archetype`;
  ctx.font = `400 34px ${sans}`;
  if (ctx.measureText(owner).width > 680) {
    line(`${name}’s`, 90, 163, ctx.font, '#D6DEF2', 670);
    line('AI Marketer Archetype', 90, 206, ctx.font, '#D6DEF2');
  } else line(owner, 90, 206, ctx.font, '#D6DEF2');
  const prefix = type.name.startsWith('The ') ? 'The ' : '';
  const display = `400 142px ${serif}`;
  const emphasis = `italic 142px ${serif}`;
  ctx.font = display;
  const offset = ctx.measureText(prefix).width;
  line(prefix, 84, 348, display, '#FFFFFF');
  line(type.name.slice(prefix.length), 84 + offset, 348, emphasis, yellow, 900 - offset);
  wrap(type.tagline, 510, `400 36px ${sans}`, 46, ink);
  ctx.fillStyle = '#FFF8D6';
  ctx.beginPath();
  ctx.roundRect(72, 576, 936, 224, [0, 12, 12, 0]);
  ctx.fill();
  ctx.fillStyle = yellow;
  ctx.fillRect(72, 576, 6, 224);
  wrap(`“${type.cardQuote}”`, 705, `italic 50px ${serif}`, 57, ink, 856);

  rows.forEach(({ name: label, pct, color }, i) => {
    const y = 893 + i * 87;
    line(label, 90, y, `${i ? 400 : 700} 30px ${sans}`, i ? soft : ink);
    ctx.fillStyle = '#EEF1F7';
    ctx.fillRect(367, y - 21, 510, 20);
    ctx.fillStyle = color;
    ctx.fillRect(367, y - 21, 510 * pct / 100, 20);
    ctx.textAlign = 'right';
    line(`${pct}%`, 990, y, `700 30px ${sans}`, ink);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#DCE2EE';
  ctx.fillRect(90, 1212, 900, 2);
  line('intelligentgrowth.app/quiz', 90, 1272, `700 28px ${sans}`, '#1E40AF');
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `intelligent-growth-${type.id}-report-card.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
