// Translate device events into canvas-relative aim, fire, and pause actions.
// Gameplay decides when actions are allowed and what a shot hits.
export function createInput({canvas, canFire, onFire, onPause}) {
  let aim = null;
  let heldPointerId = null;

  const actions = {
    aim(point) { aim = point; },
    fire() { if (aim && canFire()) onFire(aim); },
    pause() { clearHeld(); onPause(); },
  };

  function clearHeld() {
    heldPointerId = null;
    aim = null;
  }

  function pointerDown(event) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || heldPointerId !== null || !canFire()) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    event.preventDefault();
    heldPointerId = event.pointerId;
    actions.aim({x, y});
    actions.fire();
  }

  function pointerEnd(event) {
    if (event.pointerId === heldPointerId) heldPointerId = null;
  }

  function visibilityChange() {
    if (document.hidden) clearHeld();
  }

  canvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('pointerup', pointerEnd);
  window.addEventListener('pointercancel', pointerEnd);
  window.addEventListener('blur', clearHeld);
  document.addEventListener('visibilitychange', visibilityChange);

  return {...actions, clearHeld};
}
