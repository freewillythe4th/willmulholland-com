export function renderBars(container, rows) {
  container.replaceChildren();
  for (const { name, pct, count, color } of rows) {
    const row = document.createElement('div');
    row.className = 'bar';
    const label = document.createElement('span');
    label.textContent = name;
    const value = document.createElement('strong');
    value.textContent = count === undefined ? `${pct}%` : `${count} · ${pct}%`;
    const track = document.createElement('div');
    track.className = 'track';
    const fill = document.createElement('div');
    fill.style.width = `${pct}%`;
    if (color) fill.style.setProperty('--bar-color', color);
    track.setAttribute('aria-hidden', 'true');
    track.append(fill);
    row.append(label, value, track);
    container.append(row);
  }
  if (!rows.length) container.textContent = 'No answers yet.';
}
