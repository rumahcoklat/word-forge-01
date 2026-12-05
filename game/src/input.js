// Word Forge — keyboard and mouse input. Keys and clicks become a small set of
// actions the main loop reads once a frame; the loop decides what each action
// means on the current screen, so input never knows the rules.
export const ACTION_CONFIRM = 1; // Enter / Space / click a big button
export const ACTION_PAUSE = 2; // P or Escape
export const ACTION_HINT = 4; // H
export const ACTION_RESTART = 8; // R
export const ACTION_CLEAR = 16; // Backspace / Delete: clear the selection

export function createInput(canvas) {
  let actions = 0;
  const clicks = []; // every pointer-down, in order: a fast double-click must not lose the first one
  const tileKeys = []; // tile index chosen by pressing 1..0, consumed once

  function keyDown(event) {
    const key = event.key;
    if (key === 'Enter' || key === ' ') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (key === 'h' || key === 'H') {
      actions |= ACTION_HINT;
    } else if (key === 'r' || key === 'R') {
      actions |= ACTION_RESTART;
    } else if (key === 'Backspace' || key === 'Delete') {
      actions |= ACTION_CLEAR;
    } else if (/^[1-9]$/.test(key)) {
      tileKeys.push(Number(key) - 1);
    } else if (key === '0') {
      tileKeys.push(9);
    }
  }

  function pointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    clicks.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  canvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('keydown', keyDown);

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function takeClicks() {
    return clicks.splice(0, clicks.length);
  }

  function takeTileKeys() {
    return tileKeys.splice(0, tileKeys.length);
  }

  return { takeActions, takeClicks, takeTileKeys };
}
