// Keyboard and mouse input for Gobble Dash. One job: turn raw events into
// named intents the game reads once per frame (jump, slide, dash, hide,
// start, restart, pause, mute) and keep a live set of held movement keys.

export function createInput(canvas, callbacks) {
  const held = new Set();
  const pressed = new Set();
  let mouseClicked = false;
  let mouseX = 0;
  let mouseY = 0;

  const GAME_KEYS = [
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ',
    'a', 'd', 'w', 's', 'A', 'D', 'W', 'S',
  ];

  function onKeyDown(event) {
    if (GAME_KEYS.includes(event.key)) event.preventDefault();
    if (!event.repeat) pressed.add(event.key);
    held.add(event.key);
    if (event.key === ' ' || event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
      callbacks.onJump();
    }
    if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
      callbacks.onSlideOrHide();
    }
    if (event.key === 'Shift') callbacks.onDash();
    if (event.key === 'Enter') callbacks.onConfirm();
    if (event.key === 'p' || event.key === 'P') callbacks.onPause();
    if (event.key === 'm' || event.key === 'M') callbacks.onMute();
    if (event.key === 'h' || event.key === 'H') callbacks.onHelp();
  }

  function onKeyUp(event) {
    held.delete(event.key);
  }

  function onMouseDown(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    mouseClicked = true;
    callbacks.onClick(mouseX, mouseY);
  }

  function onBlur() {
    held.clear();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    held,
    pressed,
    get mouseClicked() { return mouseClicked; },
    get mouseX() { return mouseX; },
    get mouseY() { return mouseY; },
    moveLeft() {
      return held.has('ArrowLeft') || held.has('a') || held.has('A');
    },
    moveRight() {
      return held.has('ArrowRight') || held.has('d') || held.has('D');
    },
    jumpHeld() {
      return held.has(' ') || held.has('ArrowUp') || held.has('w') || held.has('W');
    },
    slideHeld() {
      return held.has('ArrowDown') || held.has('s') || held.has('S');
    },
    // Called at the end of every frame: one-shot presses do not leak into the next frame.
    endFrame() {
      pressed.clear();
      mouseClicked = false;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('mousedown', onMouseDown);
    },
  };
}
