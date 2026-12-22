// Deterministic screenshot poses (?shot=cover|keypad|dial|escape).
// Each pose puts the real game state mid-escape — items found, locks
// opening — so the screenshots are honest renders of play, not mock-ups.
// Normal play (no ?shot=) is completely unaffected.

export function applyShotPose(state, shot) {
  state.shotMode = shot;
  const f = state.flags;

  if (shot === 'cover') {
    // Mid-escape: rug lifted, drawer open, key in hand, chain about to go.
    f.rugLifted = true; f.drawerOpen = true; f.ventOpen = true;
    state.inventory = ['pin', 'screwdriver', 'brassKey'];
    state.selected = 'brassKey';
    state.elapsed = 214; state.clicks = 23;
    state.message = 'Brass key in hand, chain lock next. The window shows the dial order; the clock and chart agree on the keypad.';
  } else if (shot === 'keypad') {
    f.rugLifted = true; f.drawerOpen = true; f.ventOpen = true; f.padlockOpen = true;
    state.inventory = ['pin', 'screwdriver', 'brassKey'];
    state.selected = null;
    state.elapsed = 326; state.clicks = 34;
    state.panel = { kind: 'keypad', title: 'Lock 2 · keypad' };
    state.keypadEntry = '074';
    state.message = 'Chain off. Now the keypad: last ferry 07:42, says the chart — and the stopped clock agrees.';
  } else if (shot === 'dial') {
    f.rugLifted = true; f.drawerOpen = true; f.ventOpen = true;
    f.padlockOpen = true; f.keypadOpen = true;
    state.inventory = ['pin', 'screwdriver', 'brassKey'];
    state.selected = null;
    state.elapsed = 431; state.clicks = 45;
    state.dial = ['wave', 'moon', 'star'];
    state.panel = { kind: 'dial', title: 'Lock 3 · symbol dial' };
    state.message = 'Wave, moon… and the third roundel in the stained glass is a lantern. One wheel to turn.';
  } else if (shot === 'escape') {
    f.rugLifted = true; f.drawerOpen = true; f.ventOpen = true;
    f.padlockOpen = true; f.keypadOpen = true; f.dialOpen = true; f.escaped = true;
    state.inventory = ['pin', 'screwdriver', 'brassKey', 'ferryToken'];
    state.selected = 'ferryToken';
    state.dial = ['wave', 'moon', 'lantern'];
    state.elapsed = 512; state.clicks = 57; state.hintsUsed = 1;
    state.panel = { kind: 'escaped', title: 'You are out' };
    state.message = 'Out before dawn, ferry token in hand. The cat keeps the office.';
  }
  return state;
}
