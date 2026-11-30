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

	function spawn(options) {
		const particle = new Particle({ texture, anchorX: 0.5, anchorY: 0.5, alpha: 0 });
		container.addParticle(particle);
		items.push({
			particle,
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
	}

	function update(seconds) {
		for (let i = items.length - 1; i >= 0; i -= 1) {
			const item = items[i];
			item.age += seconds;
			const t = item.age / item.life;

			if (t >= 1) {
				container.removeParticle(item.particle);
				items.splice(i, 1);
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
		}
	}

	return { container, spawn, update, get count() { return items.length; } };
}
