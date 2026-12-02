// Seasonfall Beds: keyboard and mouse state. Movement keys are
// tracked as a set; clicks and key taps queue one-shot actions.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    click: null,
    taps: [],
  };
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    input.keys.add(key);
    input.taps.push(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.click = { x, y };
  });
  return input;
}

export function moveVector(input) {
  let dx = 0;
  let dy = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) dx -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) dx += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) dy -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) dy += 1;
  return { dx, dy };
}

export function takeTap(input, key) {
  const at = input.taps.indexOf(key);
  if (at < 0) return false;
  input.taps.splice(at, 1);
  return true;
}

export function takeClick(input) {
  const click = input.click;
  input.click = null;
  return click;
}
