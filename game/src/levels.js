// Level definitions: three scenes, exactly seven designed-in differences each.
// Coordinates are in panel space (604 x 620); the same spot is marked on both
// panels. `r` is the generous click radius around the changed detail.

export const PANEL_W = 604;
export const PANEL_H = 620;
export const LEVEL_SECONDS = 180;
export const HINTS_PER_LEVEL = 3;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor at Dusk',
    tagline: 'Fishing boats, tea steam and the first lanterns of the evening.',
    differences: [
      { id: 'moon', x: 508, y: 76, r: 44, label: 'the moon changed phase' },
      { id: 'flag', x: 322, y: 176, r: 40, label: 'the rooftop flag changed color' },
      { id: 'bulb', x: 405, y: 137, r: 38, label: 'one string bulb went dark' },
      { id: 'window', x: 148, y: 286, r: 38, label: 'a harbor window went dark' },
      { id: 'sail', x: 348, y: 402, r: 46, label: 'the sail lost its stripe' },
      { id: 'sign', x: 118, y: 452, r: 52, label: 'the tea sign gained a letter' },
      { id: 'cat', x: 508, y: 532, r: 46, label: 'the dock cat wandered off' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    tagline: 'Noodle steam, paper lanterns and stalls that never quite close.',
    differences: [
      { id: 'lantern', x: 468, y: 94, r: 42, label: 'a paper lantern is missing' },
      { id: 'sign', x: 302, y: 158, r: 52, label: 'the noodle sign lost a letter' },
      { id: 'awning', x: 158, y: 228, r: 54, label: 'the awning stripes changed color' },
      { id: 'star', x: 66, y: 322, r: 40, label: 'the hanging star changed color' },
      { id: 'fruit', x: 128, y: 404, r: 48, label: 'oranges became apples' },
      { id: 'hat', x: 302, y: 446, r: 44, label: 'the shopper changed hats' },
      { id: 'cat', x: 458, y: 548, r: 46, label: 'a cat slipped under the stall' },
    ],
  },
  {
    id: 'lighthouse',
    name: 'Lighthouse Cove',
    tagline: 'First light over the cove, and the keeper is already awake.',
    differences: [
      { id: 'gull', x: 322, y: 118, r: 42, label: 'one gull flew away' },
      { id: 'stripe', x: 476, y: 224, r: 48, label: 'a lighthouse stripe changed color' },
      { id: 'pine', x: 58, y: 292, r: 46, label: 'a pine tree is missing' },
      { id: 'smoke', x: 202, y: 318, r: 44, label: 'the chimney smoke vanished' },
      { id: 'window', x: 148, y: 398, r: 40, label: 'the cottage window went dark' },
      { id: 'pennant', x: 268, y: 452, r: 42, label: 'the boat pennant changed color' },
      { id: 'seal', x: 372, y: 540, r: 48, label: 'the seal slipped into the sea' },
    ],
  },
];
