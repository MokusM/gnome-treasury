import { Container, Graphics, Sprite } from 'pixi.js';
import gsap from 'gsap';
import { STAGE } from '~/constants/layout';
import { createEmitter } from './particles';

export function createEffects(textures, art, quality) {
	const back = new Container();
	const front = new Container();
	const overlay = new Container();

	const pillar = new Sprite({ texture: textures.ray, anchor: { x: 0.5, y: 1 }, blendMode: 'add', tint: 0xffd98a, alpha: 0 });
	const core = new Sprite({ texture: textures.ray, anchor: { x: 0.5, y: 1 }, blendMode: 'add', tint: 0xfff4d6, alpha: 0 });
	back.addChild(pillar, core);

	const dust = createEmitter(front, textures.smoke);
	const coins = createEmitter(front, art.coin);
	const sparks = createEmitter(front, textures.spark, 'add');
	const glints = createEmitter(front, textures.dot, 'add');

	const flash = new Sprite({ texture: textures.dot, anchor: 0.5, blendMode: 'add', tint: 0xfff0c8, alpha: 0 });
	front.addChild(flash);

	const cold = new Sprite({ texture: textures.vignette, tint: 0x0a1a2e, alpha: 0 });
	cold.width = STAGE.width;
	cold.height = STAGE.height;
	const white = new Graphics().rect(0, 0, STAGE.width, STAGE.height).fill(0xfff3d8);
	white.alpha = 0;
	white.blendMode = 'add';
	overlay.addChild(cold, white);

	const flow = { motes: 0, moteX: 0, moteY: 0, moteColors: [0xfff1c2, 0xffc451], dust: 0, dustX: 0, dustY: 0, dustWidth: 0 };
	let moteClock = 0;
	let dustClock = 0;

	function count(value) {
		return Math.max(1, Math.round(value * quality));
	}

	function update(seconds) {
		moteClock += seconds * flow.motes * 40 * quality;
		while (moteClock > 1) {
			moteClock -= 1;
			glints.spawn({
				x: flow.moteX + (Math.random() - 0.5) * 120,
				y: flow.moteY - Math.random() * 40,
				vy: -40 - Math.random() * 70,
				sway: 30,
				life: 1.4 + Math.random(),
				scale: [0.08 + Math.random() * 0.1, 0.02],
				alpha: 0.9,
				colors: flow.moteColors,
			});
		}

		dustClock += seconds * flow.dust * 30 * quality;
		while (dustClock > 1) {
			dustClock -= 1;
			dust.spawn({
				x: flow.dustX + (Math.random() - 0.5) * flow.dustWidth,
				y: flow.dustY,
				vx: (Math.random() - 0.5) * 30,
				vy: 30 + Math.random() * 40,
				gravity: 120,
				life: 0.9,
				scale: [0.1, 0.3],
				alpha: 0.5,
				colors: [0xb3a48c, 0x5e5446],
			});
		}

		dust.update(seconds);
		coins.update(seconds);
		sparks.update(seconds);
		glints.update(seconds);
	}

	function shakeDust(x, y, width, amount) {
		flow.dustX = x;
		flow.dustY = y;
		flow.dustWidth = width;
		flow.dust = amount;
	}

	function burst(x, y) {
		flash.position.set(x, y);
		gsap.fromTo(flash, { alpha: quality < 1 ? 0.3 : 1 }, { alpha: 0, duration: 0.6, ease: 'power2.out' });
		gsap.fromTo(flash.scale, { x: 0.5, y: 0.5 }, { x: 7, y: 5, duration: 0.6, ease: 'power3.out' });
		gsap.fromTo(white, { alpha: quality < 1 ? 0.08 : 0.32 }, { alpha: 0, duration: 0.45, ease: 'power2.out' });

		for (let i = 0; i < count(48); i += 1) {
			const size = 0.18 + Math.random() * 0.16;
			coins.spawn({
				x: x + (Math.random() - 0.5) * 60,
				y: y - 10,
				vx: (Math.random() - 0.5) * 620,
				vy: -620 - Math.random() * 520,
				gravity: 1500,
				drag: 0.4,
				life: 1.3 + Math.random() * 0.6,
				scale: [size, size],
				fadeIn: 0.02,
				flip: 10 + Math.random() * 10,
				spin: (Math.random() - 0.5) * 6,
				colors: [0xffffff, 0xffe2a8],
			});
		}

		for (let i = 0; i < count(80); i += 1) {
			const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
			const speed = 200 + Math.random() * 700;
			sparks.spawn({
				x,
				y,
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed,
				gravity: 380,
				drag: 1.6,
				life: 0.7 + Math.random() * 0.8,
				scale: [0.5 + Math.random() * 0.4, 0.05],
				colors: [0xffffff, 0xffd26b, 0xff8a2a],
			});
		}

		pillar.position.set(x, y + 10);
		core.position.set(x, y + 10);
		gsap.killTweensOf([pillar, core, pillar.scale, core.scale]);
		gsap
			.timeline()
			.fromTo(pillar, { alpha: 0 }, { alpha: 0.9, duration: 0.12 })
			.to(pillar, { alpha: 0.4, duration: 1.1, ease: 'power1.out' })
			.to(pillar, { alpha: 0, duration: 1.2, ease: 'power1.in' });
		gsap.fromTo(pillar.scale, { x: 1.5, y: 0.4 }, { x: 4.4, y: 2.2, duration: 0.5, ease: 'power3.out' });
		gsap
			.timeline()
			.fromTo(core, { alpha: 0 }, { alpha: 1, duration: 0.08 })
			.to(core, { alpha: 0, duration: 1.4, ease: 'power2.out' });
		gsap.fromTo(core.scale, { x: 0.6, y: 0.5 }, { x: 1.6, y: 2.4, duration: 0.5, ease: 'power3.out' });

		flow.moteX = x;
		flow.moteY = y;
		flow.moteColors = [0xfff1c2, 0xffc451];
		gsap.fromTo(flow, { motes: 1 }, { motes: 0, duration: 2.6, ease: 'power1.in' });
	}

	function puff(x, y) {
		for (let i = 0; i < count(22); i += 1) {
			const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
			const speed = 60 + Math.random() * 160;
			dust.spawn({
				x: x + (Math.random() - 0.5) * 90,
				y: y + Math.random() * 20,
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed,
				drag: 1.6,
				life: 0.9 + Math.random() * 0.5,
				scale: [0.45, 1.3 + Math.random() * 0.6],
				alpha: 0.42,
				fadeIn: 0.08,
				spin: (Math.random() - 0.5) * 0.8,
				colors: [0xa99c88, 0x5f584e],
			});
		}

		flow.moteX = x;
		flow.moteY = y;
		flow.moteColors = [0xc6dcf0, 0x6c8aa6];
		gsap.fromTo(flow, { motes: 0.35 }, { motes: 0, duration: 2.4 });
	}

	function settle(x, y) {
		for (let i = 0; i < count(12); i += 1) {
			dust.spawn({
				x: x + (Math.random() - 0.5) * 140,
				y: y + (Math.random() - 0.5) * 8,
				vx: (Math.random() - 0.5) * 160,
				vy: -10 - Math.random() * 30,
				drag: 2,
				life: 0.9,
				scale: [0.2, 0.6],
				alpha: 0.4,
				colors: [0xa99c88, 0x5f584e],
			});
		}
	}

	function chill(on) {
		gsap.to(cold, { alpha: on ? 0.5 : 0, duration: on ? 0.8 : 1.2, ease: 'power2.inOut' });
	}

	return { back, front, overlay, update, burst, puff, settle, chill, shakeDust };
}
