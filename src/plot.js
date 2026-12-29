// The few measures of the ground that the drawing shares.

export const DEN = { x: 236, y: 330, r: 112 }; // where the fall ends
export const TOP = 176; // the depth where the layers of soil are measured from
export const levelY = (share, scale) => TOP + share * scale; // the depth of a fraction (0 to 1) of the ground

export const FLOOR = DEN.y + 78; // of the den, where you land
export const SEAT = { x: DEN.x + 26, y: DEN.y + 80 }; // the stool
export const BELOW = { x: DEN.x + 9, y: DEN.y + 6, w: 200, ay: 0.665, beside: { w: 154, ay: 0.6 } }; // where the camera looks down there
