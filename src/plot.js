// The few measures of the ground that the drawing shares.

export const HOLE = 236; // where the hole is, from left to right
export const FLOOR = 560; // of the hall: where everybody has their feet
export const HALL = { x: HOLE, left: -110, right: 582, top: 236, floor: FLOOR }; // where the fall ends

export const SEAT = { x: HOLE, y: FLOOR }; // the stool
export const ASIDE = HOLE - 86; // where whoever is waiting waits
export const HOST = { x: HOLE + 88, y: FLOOR - 6, s: 0.4 }; // the mole
// Where the camera looks down there: the floor in the middle of the window, and under it nothing but earth, for the words
export const BELOW = { x: HOLE + 8, y: FLOOR, w: 252, ay: 0.52, beside: { x: HOLE + 14, w: 215, ay: 0.55 } };
