// The few measures of the ground that the drawing shares.

export const HOLE = 236; // where the hole is, from left to right
export const FLOOR = 560; // of the hall: where everybody has their feet
export const HALL = { x: HOLE, left: -110, right: 582, top: 236, floor: FLOOR }; // where the fall ends

export const SEAT = { x: HOLE, y: FLOOR }; // the stool
export const ASIDE = HOLE - 86; // where whoever is waiting waits
export const HOST = { x: HOLE + 88, y: FLOOR - 6, s: 0.4 }; // the mole
export const BELOW = { x: HOLE + 6, y: FLOOR, w: 284, ay: 0.72, beside: { x: HOLE + 40, w: 215, ay: 0.8 } }; // where the camera looks down there
