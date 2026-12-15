// levels.js — the three hand-built scenes of Lantern Quay: Twin Tales.
// Each level ships two painterly plates of the same place (a = as it was,
// b = as it is now). A difference is a big, fair, object-shaped change:
// coordinates are fractions of the plate, radius is the click tolerance
// and the size of the brass ring drawn when the difference is found.

export const LEVELS = [
  {
    id: "harbor",
    title: "Lantern Quay at Dusk",
    short: "The Quay",
    a: "./assets/harbor-a.jpg",
    b: "./assets/harbor-b.jpg",
    seconds: 180,
    intro: "Five things changed on the quay while the tide came in.",
    differences: [
      { id: "sun", label: "The setting sun has vanished", x: 0.625, y: 0.285, r: 0.075 },
      { id: "sail", label: "The right sail turned ember red", x: 0.845, y: 0.51, r: 0.115 },
      { id: "boat", label: "The left fishing boat sailed away", x: 0.315, y: 0.565, r: 0.145 },
      { id: "rope", label: "The dock rope coil is gone", x: 0.405, y: 0.845, r: 0.095 },
      { id: "roof", label: "The cottage roof turned teal", x: 0.145, y: 0.395, r: 0.105 },
    ],
  },
  {
    id: "market",
    title: "Moonrise Market",
    short: "The Market",
    a: "./assets/market-a.jpg",
    b: "./assets/market-b.jpg",
    seconds: 195,
    intro: "Five things changed between one lantern and the next.",
    differences: [
      { id: "crescent", label: "The crescent moon slipped away", x: 0.675, y: 0.095, r: 0.065 },
      { id: "awning-left", label: "The left awning turned teal", x: 0.14, y: 0.385, r: 0.125 },
      { id: "awning-right", label: "The right awning turned violet", x: 0.905, y: 0.385, r: 0.115 },
      { id: "fullmoon", label: "A full moon rose over the street", x: 0.618, y: 0.465, r: 0.06 },
      { id: "lantern", label: "The far-right lantern went out", x: 0.958, y: 0.512, r: 0.055 },
    ],
  },
  {
    id: "meadow",
    title: "Pumpkin Meadow Morning",
    short: "The Meadow",
    a: "./assets/meadow-a.jpg",
    b: "./assets/meadow-b.jpg",
    seconds: 210,
    intro: "Five things changed before breakfast in the meadow.",
    differences: [
      { id: "sun", label: "The morning sun has vanished", x: 0.815, y: 0.075, r: 0.085 },
      { id: "barn", label: "The barn was painted deep blue", x: 0.885, y: 0.474, r: 0.095 },
      { id: "rowboat", label: "The rowboat drifted off the pond", x: 0.76, y: 0.676, r: 0.085 },
      { id: "roof", label: "The cottage roof turned green", x: 0.135, y: 0.439, r: 0.115 },
      { id: "sunflowers", label: "The sunflowers were picked", x: 0.11, y: 0.86, r: 0.13 },
    ],
  },
];
