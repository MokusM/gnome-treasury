export const STAGE = { width: 1920, height: 1080 };

export const TORCH = { x: 284, y: 336 };

export const GRID = { x: 482, y: 292, step: 214, niche: 204, chest: 164 };

export const HOST = { x: 1660, y: 1010, scale: 0.74 };

export const CHEST_SEAM = 274;

export const CHEST_RIM = 276;

export const KEYHOLE = { x: 234, y: 314 };

export const BLINK = { x: 270, y: 112 };

export const STAFF_PIVOT = { x: 172, y: 322 };

export const HAND_PIVOT = { x: 640, y: 515 };

export function cellCenter(index) {
	const col = index % 3;
	const row = Math.floor(index / 3);
	return { x: GRID.x + col * GRID.step, y: GRID.y + row * GRID.step };
}
