import { Container, Sprite } from 'pixi.js';
import { TORCH } from '~/constants/layout';
import { createEmitter } from './particles';

export function createTorch(textures, lighting, quality) {
	const root = new Container();
	const smoke = createEmitter(root, textures.smoke);
	const halo = new Sprite({ texture: textures.dot, anchor: 0.5, blendMode: 'add', tint: 0xff8a32, alpha: 0 });
	halo.position.set(TORCH.x, TORCH.y + 6);
	root.addChild(halo);
	const flame = createEmitter(root, textures.dot, 'add');
	const sparks = createEmitter(root, textures.spark, 'add');

	const state = { power: 0 };
	let flameClock = 0;
	let smokeClock = 0;
	let time = 0;

	function noise(t) {
		return Math.sin(t * 7.3) * 0.5 + Math.sin(t * 13.1 + 1.7) * 0.3 + Math.sin(t * 23.7 + 0.4) * 0.2;
	}

	function update(seconds) {
		time += seconds;
		const power = state.power;
		lighting.state.flicker = 0.9 + noise(time) * 0.08 + Math.random() * 0.02;
		halo.alpha = power * (0.55 + noise(time + 3) * 0.08);
		halo.scale.set(2.3 + noise(time * 0.7) * 0.15);

		flameClock += seconds * power * 90 * quality;
		while (flameClock > 1) {
			flameClock -= 1;
			const size = 0.35 + Math.random() * 0.3;
			flame.spawn({
				x: TORCH.x + (Math.random() - 0.5) * 22,
				y: TORCH.y + 10 + Math.random() * 8,
				vx: (Math.random() - 0.5) * 30,
				vy: -110 - Math.random() * 90,
				sway: 40,
				life: 0.45 + Math.random() * 0.35,
				scale: [size, size * 0.25],
				alpha: 0.85,
				fadeIn: 0.15,
				colors: [0xfff2c0, 0xffb347, 0xff6a1c, 0x9c2a0a],
			});
			if (Math.random() < 0.06) {
				sparks.spawn({
					x: TORCH.x + (Math.random() - 0.5) * 16,
					y: TORCH.y - 10,
					vx: (Math.random() - 0.5) * 80,
					vy: -160 - Math.random() * 140,
					gravity: 60,
					sway: 90,
					life: 0.9 + Math.random() * 0.8,
					scale: [0.35, 0.1],
					colors: [0xffe9a8, 0xff8a2a],
				});
			}
		}

		smokeClock += seconds * power * 6 * quality;
		while (smokeClock > 1) {
			smokeClock -= 1;
			smoke.spawn({
				x: TORCH.x + (Math.random() - 0.5) * 10,
				y: TORCH.y - 60,
				vx: 10 + Math.random() * 14,
				vy: -50 - Math.random() * 30,
				sway: 20,
				life: 2.6,
				scale: [0.5, 1.6],
				alpha: 0.18,
				fadeIn: 0.3,
				spin: (Math.random() - 0.5) * 0.6,
				colors: [0x6b5a4a, 0x2e2a26],
			});
		}

		smoke.update(seconds);
		flame.update(seconds);
		sparks.update(seconds);
	}

	function ignite() {
		for (let i = 0; i < 26; i += 1) {
			const angle = Math.random() * Math.PI * 2;
			const speed = 90 + Math.random() * 220;
			sparks.spawn({
				x: TORCH.x,
				y: TORCH.y,
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed - 80,
				gravity: 320,
				life: 0.6 + Math.random() * 0.5,
				scale: [0.45, 0.1],
				colors: [0xffffff, 0xffc35a, 0xff6a1c],
			});
		}
	}

	return { root, state, update, ignite };
}
