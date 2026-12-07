import { Particle, ParticleContainer } from 'pixi.js';

function mix(from, to, t) {
	const r = ((from >> 16) & 255) + ((((to >> 16) & 255) - ((from >> 16) & 255)) * t);
	const g = ((from >> 8) & 255) + ((((to >> 8) & 255) - ((from >> 8) & 255)) * t);
	const b = (from & 255) + (((to & 255) - (from & 255)) * t);
	return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

function colorAt(colors, t) {
	if (colors.length === 1) return colors[0];
	const position = t * (colors.length - 1);
	const index = Math.min(colors.length - 2, Math.floor(position));
	return mix(colors[index], colors[index + 1], position - index);
}

export function createEmitter(parent, texture, blendMode = 'normal') {
	const container = new ParticleContainer({
		texture,
		blendMode,
		dynamicProperties: { position: true, vertex: true, rotation: true, color: true },
	});
	parent.addChild(container);
	const items = [];
	const free = [];
	let dirty = false;

	function spawn(options) {
		const item = free.pop() ?? { particle: new Particle({ texture, anchorX: 0.5, anchorY: 0.5 }) };
		item.particle.alpha = 0;
		Object.assign(item, {
			x: options.x,
			y: options.y,
			vx: options.vx ?? 0,
			vy: options.vy ?? 0,
			gravity: options.gravity ?? 0,
			drag: options.drag ?? 0,
			age: 0,
			life: options.life ?? 1,
			from: options.scale?.[0] ?? 1,
			to: options.scale?.[1] ?? 1,
			alpha: options.alpha ?? 1,
			fadeIn: options.fadeIn ?? 0.1,
			rotation: options.rotation ?? 0,
			spin: options.spin ?? 0,
			flip: options.flip ?? 0,
			phase: Math.random() * Math.PI * 2,
			sway: options.sway ?? 0,
			colors: options.colors ?? [0xffffff],
		});
		items.push(item);
		container.particleChildren.push(item.particle);
		dirty = true;
	}

	function update(seconds) {
		const particles = container.particleChildren;
		let alive = 0;

		for (let i = 0; i < items.length; i += 1) {
			const item = items[i];
			item.age += seconds;
			const t = item.age / item.life;

			if (t >= 1) {
				free.push(item);
				continue;
			}

			const damping = 1 - item.drag * seconds;
			item.vx *= damping;
			item.vy = item.vy * damping + item.gravity * seconds;
			item.x += item.vx * seconds + Math.sin(item.phase + item.age * 4) * item.sway * seconds;
			item.y += item.vy * seconds;
			item.rotation += item.spin * seconds;

			const scale = item.from + (item.to - item.from) * t;
			const fade = Math.min(1, t / item.fadeIn) * (1 - t * t);
			const particle = item.particle;
			particle.x = item.x;
			particle.y = item.y;
			particle.rotation = item.rotation;
			particle.scaleX = item.flip ? scale * Math.cos(item.phase + item.age * item.flip) : scale;
			particle.scaleY = scale;
			particle.alpha = item.alpha * fade;
			particle.tint = colorAt(item.colors, t);

			items[alive] = item;
			particles[alive] = particle;
			alive += 1;
		}

		if (alive !== items.length) {
			items.length = alive;
			particles.length = alive;
			dirty = true;
		}

		if (dirty) {
			container.update();
			dirty = false;
		}
	}

	return { spawn, update };
}
