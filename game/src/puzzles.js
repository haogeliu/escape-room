// The puzzle chain of the Night Ferry Office.
//
// Three locks hold the door, and each answer is hidden in plain sight:
//   1. brass padlock  <- brass key, behind the vent, opened with the
//      screwdriver from the desk drawer, picked with the pin under the rug
//   2. symbol dial    <- wave, moon, lantern: the stained-glass arch
//      over the window, read left to right
//   3. keypad         <- 0742, when the last ferry sails: the stopped
//      wall clock and the tide chart agree on it
// Items are used by selecting one in the inventory, then clicking a target.

export const ITEMS = {
  pin: { name: 'Bent pin', hint: 'Thin, springy, slightly bent. Made for a small lock.' },
  screwdriver: { name: 'Screwdriver', hint: 'Flat head, worn handle. Four screws somewhere fear it.' },
  brassKey: { name: 'Brass key', hint: 'Heavy, warm from the vent. It smells faintly of padlock.' },
  ferryToken: { name: 'Ferry token', hint: 'One crossing, stamped with a wave. Your way home.' },
};

export const DIAL_SYMBOLS = ['wave', 'moon', 'lantern', 'star', 'anchor', 'bell'];
export const DIAL_ANSWER = ['wave', 'moon', 'lantern'];
export const KEYPAD_ANSWER = '0742';

// Clickable regions of the room, in the 1280x720 logical frame.
export const HOTSPOTS = [
  { id: 'window', label: 'Window & stained glass', x: 296, y: 118, w: 232, h: 268 },
  { id: 'clock', label: 'Stopped clock', x: 556, y: 116, w: 104, h: 104 },
  { id: 'chart', label: 'Tide chart', x: 678, y: 126, w: 128, h: 168 },
  { id: 'shelf', label: 'Bookshelf', x: 96, y: 150, w: 128, h: 330 },
  { id: 'desk', label: 'Desk drawer', x: 368, y: 452, w: 300, h: 118 },
  { id: 'lamp', label: 'Desk lamp', x: 612, y: 330, w: 92, h: 130 },
  { id: 'rug', label: 'Rug', x: 430, y: 566, w: 360, h: 66 },
  { id: 'vent', label: 'Wall vent', x: 700, y: 452, w: 104, h: 84 },
  { id: 'cat', label: 'Office cat', x: 1046, y: 500, w: 130, h: 76 },
  { id: 'padlock', label: 'Lock 1 · brass padlock', x: 838, y: 316, w: 128, h: 96 },
  { id: 'keypad', label: 'Lock 2 · keypad', x: 976, y: 252, w: 62, h: 118 },
  { id: 'dial', label: 'Lock 3 · symbol dial', x: 836, y: 428, w: 168, h: 74 },
  { id: 'door', label: 'The door', x: 824, y: 128, w: 196, h: 428 },
];

export function freshState() {
  return {
    startedAt: null,
    elapsed: 0,
    clicks: 0,
    inventory: [],
    selected: null,
    flags: {
      rugLifted: false, drawerOpen: false, ventOpen: false,
      padlockOpen: false, keypadOpen: false, dialOpen: false,
      escaped: false, lampOn: true,
    },
    keypadEntry: '',
    dial: ['star', 'anchor', 'bell'],
    panel: null, // { kind: 'examine'|'keypad'|'dial'|'help'|'escaped', title, lines }
    message: 'The last ferry sails at dawn. The office door has three locks — and everything you need is in this room.',
    messageAt: 0,
    lastProgressAt: 0,
    hintsUsed: 0,
    shotMode: null,
  };
}

export function locksOpen(state) {
  const f = state.flags;
  return [f.padlockOpen, f.keypadOpen, f.dialOpen].filter(Boolean).length;
}

function say(state, text, sound = 'click') {
  state.message = text;
  return sound;
}

function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  state.selected = item;
  state.lastProgressAt = state.elapsed;
}

function examine(state, title, lines, sound = 'click') {
  state.panel = { kind: 'examine', title, lines };
  return sound;
}

// One click on a room hotspot. Returns the sound to play.
export function interact(state, id) {
  const f = state.flags;
  const sel = state.selected;
  state.clicks += 1;

  switch (id) {
    case 'window':
      return examine(state, 'The window', [
        'Rain on the glass, the harbour beyond, and the ferry riding at',
        'anchor with her lamps lit. She will not wait past dawn.',
        '',
        'Above the panes, three stained-glass roundels glow in a row:',
        'a WAVE, a MOON and a LANTERN — left to right, in that order.',
        'Someone put them there to be remembered.',
      ]);
    case 'clock':
      return examine(state, 'The stopped clock', [
        'The office clock stopped long ago, hands frozen at 7:42.',
        'Nobody winds it. Nobody needs to: the whole harbour runs',
        'on the ferry, and the ferry sails when she sails.',
        '',
        'Still — 7:42 is oddly specific for a dead clock.',
      ]);
    case 'chart':
      return examine(state, 'Tide chart & ferry board', [
        'LAST FERRY — 07:42. First ferry — when the tide allows.',
        'Underneath, in the harbourmaster\'s hand:',
        '',
        '"Door code is when she sails. Dial is what the window shows.',
        ' Key sleeps behind the vent. Do not feed the cat after midnight."',
        '',
        'A clue, hidden in plain sight, where only staff would look.',
      ]);
    case 'shelf':
      return examine(state, 'Bookshelf', [
        'Tide tables, knot manuals, a novel with the last page torn out,',
        'and a brass ship\'s bell that rings if you so much as breathe.',
        'You leave the bell alone. Mostly.',
      ], 'bell');
    case 'lamp':
      f.lampOn = !f.lampOn;
      return say(state, f.lampOn
        ? 'The lamp hums back to life. The room feels smaller and safer.'
        : 'Lamp off. Moonlight does the work now — the stained glass glows brighter.');
    case 'cat':
      return say(state, 'The office cat opens one eye, judges you, and goes back to sleep on the warm vent pipe.', 'cat');
    case 'rug':
      if (!f.rugLifted) {
        f.rugLifted = true;
        give(state, 'pin');
        return say(state, 'Under the rug\'s corner: a bent pin, dropped by whoever locked up. Taken — it is selected in your inventory.', 'pickup');
      }
      return say(state, 'Dust, a ferry timetable from last spring, and nothing else under the rug.');
    case 'desk':
      if (f.drawerOpen) return say(state, 'The drawer holds string, sealing wax and a smell of cedar. The screwdriver was the prize.');
      if (sel === 'pin') {
        f.drawerOpen = true;
        give(state, 'screwdriver');
        return examine(state, 'The desk drawer', [
          'The bent pin finds the drawer lock\'s one weakness. Click.',
          'Inside, under the tide tables: a flat-head screwdriver.',
          '',
          'Taken — it is selected in your inventory. Four screws',
          'somewhere in this room are about to have a bad evening.',
        ], 'drawer');
      }
      return say(state, state.inventory.includes('pin')
        ? 'Locked. Select the bent pin in your inventory, then click the drawer.'
        : 'The desk drawer is locked with a small, smug keyhole. Something thin might persuade it.');
    case 'vent':
      if (f.ventOpen) return say(state, 'The vent gapes open, screws in a neat row. The brass key already rides in your pocket.');
      if (sel === 'screwdriver') {
        f.ventOpen = true;
        give(state, 'brassKey');
        return examine(state, 'Behind the vent', [
          'Four screws, one by one. The grille swings down — and there,',
          'taped inside the duct where only staff would hide it,',
          'hangs a heavy brass key.',
          '',
          'Taken. The padlock on the door just became a formality.',
        ], 'screw');
      }
      return say(state, state.inventory.includes('screwdriver')
        ? 'Four flat-head screws. Select the screwdriver, then click the vent.'
        : 'A wall vent, held by four flat-head screws. It rattles, hollowly, like something hangs inside.');
    case 'padlock':
      if (f.padlockOpen) return say(state, 'The chain hangs loose. One lock down.');
      if (sel === 'brassKey') {
        f.padlockOpen = true;
        state.lastProgressAt = state.elapsed;
        return say(state, 'The brass key turns like it was oiled yesterday. CLUNK — the chain slithers to the floor. Lock 1 of 3 open.', 'unlock');
      }
      return say(state, state.inventory.includes('brassKey')
        ? 'Select the brass key in your inventory, then click the padlock.'
        : 'Lock 1: a brass padlock on a heavy chain. It wants its own key — the harbourmaster hides it where staff would look.');
    case 'keypad':
      if (f.keypadOpen) return say(state, 'The keypad glows green. Lock 2 of 3 open.');
      state.panel = { kind: 'keypad', title: 'Lock 2 · keypad' };
      state.keypadEntry = '';
      return 'beep';
    case 'dial':
      if (f.dialOpen) return say(state, 'The three dials rest at wave, moon, lantern. Lock 3 of 3 open.');
      state.panel = { kind: 'dial', title: 'Lock 3 · symbol dial' };
      return 'tick';
    case 'door': {
      const open = locksOpen(state);
      if (open === 3) {
        f.escaped = true;
        if (!state.inventory.includes('ferryToken')) state.inventory.push('ferryToken');
        state.panel = { kind: 'escaped', title: 'You are out' };
        return 'creak';
      }
      const shut = [
        !f.padlockOpen && 'the brass padlock',
        !f.keypadOpen && 'the keypad',
        !f.dialOpen && 'the symbol dial',
      ].filter(Boolean).join(', ');
      return say(state, `The door gives a centimetre, then holds: ${shut} still shut. ${open} of 3 locks open.`, 'clunk');
    }
    default:
      return 'click';
  }
}

export function pressKeypad(state, key) {
  if (key === 'C') { state.keypadEntry = ''; return 'beep'; }
  if (key === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); return 'beep'; }
  if (state.keypadEntry.length >= 4) return 'denied';
  state.keypadEntry += key;
  if (state.keypadEntry.length < 4) return 'beep';
  if (state.keypadEntry === KEYPAD_ANSWER) {
    state.flags.keypadOpen = true;
    state.lastProgressAt = state.elapsed;
    state.panel = null;
    state.message = 'Four green lights. Somewhere inside the door a bolt slides home — open. Lock 2 of 3 open.';
    return 'unlock';
  }
  state.keypadEntry = '';
  state.message = 'Red flash, flat buzz. Not that time. When does she sail?';
  return 'denied';
}

export function turnDial(state, index, dir) {
  const at = DIAL_SYMBOLS.indexOf(state.dial[index]);
  state.dial[index] = DIAL_SYMBOLS[(at + dir + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length];
  if (state.dial.join() === DIAL_ANSWER.join()) {
    state.flags.dialOpen = true;
    state.lastProgressAt = state.elapsed;
    state.panel = null;
    state.message = 'Wave, moon, lantern — the dial bolt draws back with a deep, satisfied thunk. Lock 3 of 3 open.';
    return 'unlock';
  }
  return 'tick';
}

// A hint that only ever names the next step, never the whole chain.
export function nextHint(state) {
  const f = state.flags;
  if (f.escaped) return 'You are already out. The ferry is that way.';
  if (!f.rugLifted) return 'Hint: things dropped in offices roll under rugs. Lift a corner.';
  if (!f.drawerOpen) return 'Hint: select the bent pin, then click the desk drawer.';
  if (!f.ventOpen) return 'Hint: the screwdriver fits the wall vent\'s four screws. Select it, then click the vent.';
  if (!f.padlockOpen) return 'Hint: select the brass key, then click the padlock on the door.';
  if (!f.dialOpen) return 'Hint: the stained glass over the window shows three symbols, left to right. Set the door dial to match.';
  if (!f.keypadOpen) return 'Hint: the keypad wants when she sails — the stopped clock and the tide chart agree.';
  return 'Hint: all three locks are open. Click the door.';
}
