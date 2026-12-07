import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import gsap from 'gsap';
import { CHEST_RIM, CHEST_SEAM, GRID, KEYHOLE, cellCenter } from '~/constants/layout';

const WIDTH = 560;
const HEIGHT = 503;

export function createChest(index, art, textures, glowTexture) {
	const center = cellCenter(index);
	const cell = new Container();
	cell.position.set(center.x, center.y);

	const niche = new Sprite({ texture: art.niche, anchor: 0.5 });
	niche.width = GRID.niche;
	niche.height = GRID.niche;

	const shadow = new Sprite({ texture: textures.dot, anchor: 0.5, tint: 0x000000, alpha: 0.7 });
	shadow.position.set(0, GRID.niche * 0.36);
	shadow.scale.set(1.5, 0.28);

	const body = new Container();
	const floor = GRID.niche * 0.38;
	body.position.set(0, floor);
	body.scale.set(GRID.chest / WIDTH);

	const glow = new Sprite({ texture: glowTexture, blendMode: 'add', tint: 0xffc861, alpha: 0 });
	glow.position.set(-WIDTH / 2 - 60, -HEIGHT - 60);

	const closed = new Sprite({ texture: art['chest-closed'], anchor: { x: 0.5, y: 1 } });
	const base = new Sprite({
		texture: new Texture({ source: art['chest-closed'].source, frame: new Rectangle(0, CHEST_SEAM - 4, WIDTH, HEIGHT - CHEST_SEAM + 4) }),
		anchor: { x: 0.5, y: 1 },
		visible: false,
	});
	const lid = new Sprite({
		texture: new Texture({ source: art['chest-closed'].source, frame: new Rectangle(0, 0, WIDTH, CHEST_SEAM) }),
		anchor: { x: 0.5, y: 1 },
		visible: false,
	});
	const lidY = -(HEIGHT - CHEST_SEAM);
	lid.y = lidY;

	const opened = new Sprite({ texture: art['chest-open'], anchor: { x: 0.5, y: 1 }, visible: false });
	const empty = new Sprite({ texture: art['chest-empty'], anchor: { x: 0.5, y: 1 }, visible: false });
	const emptyFront = new Sprite({
		texture: new Texture({ source: art['chest-empty'].source, frame: new Rectangle(0, CHEST_RIM, WIDTH, HEIGHT - CHEST_RIM) }),
		anchor: { x: 0.5, y: 1 },
		visible: false,
	});

	const seam = new Sprite({ texture: textures.line, anchor: 0.5, blendMode: 'add', tint: 0xffd27a, alpha: 0 });
	seam.position.set(0, lidY - 2);
	seam.width = WIDTH * 0.98;
	seam.height = 26;

	const keyhole = new Sprite({ texture: textures.dot, anchor: 0.5, blendMode: 'add', tint: 0xffcf6a, alpha: 0 });
	keyhole.position.set(KEYHOLE.x - WIDTH / 2, KEYHOLE.y - HEIGHT);

	const rays = new Container();
	rays.position.set(0, lidY);
	for (let i = 0; i < 7; i += 1) {
		const ray = new Sprite({ texture: textures.ray, anchor: { x: 0.5, y: 1 }, blendMode: 'add', tint: 0xffdc8f });
		ray.x = (i - 3) * 70 + (Math.random() - 0.5) * 30;
		ray.rotation = (i - 3) * 0.16 + (Math.random() - 0.5) * 0.1;
		ray.scale.set(0.6 + Math.random() * 0.5, 0.5 + Math.random() * 0.4);
		rays.addChild(ray);
	}
	rays.alpha = 0;

	const trollMask = new Graphics().rect(-WIDTH / 2, -HEIGHT - 700, WIDTH, 700 + CHEST_RIM + 60).fill(0xffffff);
	trollMask.visible = false;
	const troll = new Sprite({ texture: art.troll, anchor: { x: 0.5, y: 1 }, visible: false });
	troll.scale.set(430 / art.troll.width);
	troll.mask = trollMask;
	const trollRest = -HEIGHT + CHEST_RIM + troll.height + 10;
	troll.y = trollRest;

	body.addChild(glow, closed, base, opened, empty, troll, trollMask, emptyFront, lid, seam, rays, keyhole);
	cell.addChild(niche, shadow, body);

	cell.eventMode = 'static';
	cell.cursor = 'pointer';
	cell.hitArea = new Rectangle(-GRID.niche / 2, -GRID.niche / 2, GRID.niche, GRID.niche);

	const state = { shake: 0, rattle: 0, hover: 0, lean: 0, dim: 0, lift: 0, pop: 1, appear: 0, lidY: 0 };
	let time = Math.random() * 10;
	let leanTarget = 0;

	function seamPoint() {
		return { x: center.x, y: center.y + floor + lidY * body.scale.y };
	}

	function update(seconds, brightness) {
		time += seconds;
		state.lean += (leanTarget - state.lean) * (1 - Math.exp(-seconds * 7));
		const shake = state.shake;
		const wobble = Math.sin(time * 2.4) * state.hover * 0.012;
		body.x = (Math.random() - 0.5) * 9 * shake;
		body.y = floor - state.lift - state.hover * 8 + (1 - state.appear) * 40;
		body.rotation = (Math.random() - 0.5) * 0.08 * shake + wobble;
		body.skew.x = state.lean;
		const scale = (GRID.chest / WIDTH) * state.pop * (1 + state.hover * 0.05);
		body.scale.set(scale);
		body.alpha = state.appear;
		lid.y = lidY + state.lidY - Math.random() * 16 * state.rattle;
		glow.alpha = state.hover * (0.95 + Math.sin(time * 5) * 0.2);
		shadow.alpha = 0.7 * state.appear;

		const light = Math.max(0.42, Math.min(1, brightness)) * (1 - state.dim * 0.5);
		const value = Math.round(light * 255);
		const tint = (value << 16) | (value << 8) | value;
		closed.tint = tint;
		base.tint = tint;
		lid.tint = tint;
		opened.tint = tint;
		empty.tint = tint;
		emptyFront.tint = tint;
		troll.tint = tint;
		const nicheValue = Math.round(Math.max(0.05, Math.min(1, brightness * 1.1)) * 255);
		niche.tint = (nicheValue << 16) | (nicheValue << 8) | nicheValue;
	}

	function split(on) {
		closed.visible = !on;
		base.visible = on;
		lid.visible = on;
	}

	function reset() {
		gsap.killTweensOf([seam, keyhole, rays, lid]);
		split(false);
		opened.visible = false;
		empty.visible = false;
		emptyFront.visible = false;
		lid.alpha = 1;
		lid.rotation = 0;
		seam.alpha = 0;
		seam.tint = 0xffd27a;
		keyhole.alpha = 0;
		rays.alpha = 0;
		state.lidY = 0;
		state.rattle = 0;
		state.shake = 0;
	}

	function appear(delay) {
		return gsap.to(state, { appear: 1, duration: 0.7, delay, ease: 'back.out(1.6)' });
	}

	function setHover(on) {
		gsap.to(state, { hover: on ? 1 : 0, duration: on ? 0.25 : 0.4, ease: 'power2.out', overwrite: 'auto' });
	}

	function setLean(value) {
		leanTarget = value;
	}

	function setDim(on) {
		gsap.to(state, { dim: on ? 1 : 0, duration: 0.6, ease: 'power2.inOut', overwrite: 'auto' });
	}

	function deny() {
		gsap
			.timeline()
			.to(state, { rattle: 0.5, shake: 0.6, duration: 0.08 })
			.to(state, { rattle: 0, shake: 0, duration: 0.35, ease: 'power2.out' });
	}

	function openWin(fx, lighting, reduced) {
		const tl = gsap.timeline();
		const point = seamPoint();
		state.hover = 0;
		split(true);
		lighting.state.glowX = point.x;
		lighting.state.glowY = point.y;
		lighting.state.glowColor = [1, 0.78, 0.36];

		if (!reduced) {
			tl.to(state, { shake: 1, rattle: 1, duration: 1.1, ease: 'power2.in' }, 0);
			tl.call(() => fx.shakeDust(point.x, center.y + floor - 4, GRID.chest * 0.9, 1), null, 0.1);
		}
		tl.to(state, { lift: 6, duration: 1.1, ease: 'power1.in' }, 0);
		tl.to(keyhole, { alpha: 1, duration: 0.6, ease: 'power2.in' }, 0.2);
		tl.fromTo(keyhole.scale, { x: 0.5, y: 0.5 }, { x: 1.4, y: 1.4, duration: 0.9, ease: 'power2.in' }, 0.2);
		tl.to(seam, { alpha: 1, duration: 0.7, ease: 'power2.in' }, 0.35);
		tl.fromTo(seam, { height: 10 }, { height: 40, duration: 0.8, ease: 'power2.in' }, 0.35);
		tl.to(rays, { alpha: 1, duration: 0.6, ease: 'power2.in' }, 0.55);
		tl.fromTo(rays.scale, { y: 0.2 }, { y: 1.2, duration: 0.6, ease: 'power2.in' }, 0.55);
		tl.to(lighting.state, { glow: 0.6, glowRadius: 380, duration: 1, ease: 'power2.in' }, 0.2);

		tl.call(() => {
			state.shake = 0;
			state.rattle = 0;
			fx.shakeDust(0, 0, 0, 0);
			fx.burst(point.x, point.y);
			base.visible = false;
			opened.visible = true;
			gsap.fromTo(state, { pop: 1.16 }, { pop: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
			gsap.to(state, { lidY: -120, duration: 0.3, ease: 'power2.out' });
			gsap.to(lid, { rotation: -0.35, alpha: 0, duration: 0.3, ease: 'power2.out' });
			gsap.to([seam, keyhole, rays], { alpha: 0, duration: 0.25 });
		}, null, 1.15);
		tl.to(lighting.state, { glow: 1.2, glowRadius: 520, duration: 0.15, ease: 'power2.out' }, 1.15);
		tl.to(lighting.state, { glow: 0.55, glowRadius: 420, duration: 1.4, ease: 'power2.out' }, 1.3);
		tl.to(state, { lift: 0, duration: 0.5, ease: 'power2.out' }, 1.15);
		tl.to({}, { duration: 0.6 }, 1.15);
		return tl;
	}

	function openEmpty(fx, lighting, reduced) {
		const tl = gsap.timeline();
		const point = seamPoint();
		state.hover = 0;
		split(true);
		lighting.state.glowX = point.x;
		lighting.state.glowY = point.y;
		lighting.state.glowColor = [0.45, 0.62, 0.9];
		seam.tint = 0x9cc4ff;

		if (!reduced) {
			tl.to(state, { shake: 0.45, rattle: 0.6, duration: 0.12 }, 0);
			tl.to(state, { shake: 0, rattle: 0, duration: 0.25 }, 0.12);
			tl.to(state, { shake: 0.25, rattle: 0.3, duration: 0.1 }, 0.6);
			tl.to(state, { shake: 0, rattle: 0, duration: 0.3 }, 0.7);
		}
		tl.to(seam, { alpha: 0.45, duration: 0.6 }, 0.4);
		tl.fromTo(seam, { height: 8 }, { height: 18, duration: 0.6 }, 0.4);
		tl.to(lighting.state, { glow: 0.35, glowRadius: 300, duration: 0.8 }, 0.4);
		tl.to(state, { lidY: -22, duration: 0.55, ease: 'sine.inOut' }, 1);
		tl.to(lid, { rotation: -0.07, duration: 0.55, ease: 'sine.inOut' }, 1);

		tl.call(() => {
			fx.puff(point.x, point.y);
			fx.chill(true);
			base.visible = false;
			empty.visible = true;
			emptyFront.visible = true;
			gsap.to(lid, { alpha: 0, duration: 0.2 });
			gsap.to(seam, { alpha: 0, duration: 0.3 });
			gsap.fromTo([empty.skew, emptyFront.skew], { x: 0.03 }, { x: 0, duration: 1.2, ease: 'elastic.out(1, 0.3)' });
		}, null, 1.5);
		tl.to(lighting.state, { glow: 0.2, duration: 1 }, 1.5);

		tl.call(() => {
			troll.visible = true;
			trollMask.visible = true;
		}, null, 1.75);
		tl.fromTo(troll, { y: trollRest }, { y: trollRest - troll.height * 0.92, duration: 0.42, ease: 'back.out(2.2)' }, 1.75);
		if (!reduced) tl.to(troll, { rotation: 0.09, duration: 0.11, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 2.15);
		tl.to(troll, { y: trollRest, rotation: 0, duration: 0.3, ease: 'back.in(2)' }, 3.25);
		tl.call(() => {
			troll.visible = false;
			trollMask.visible = false;
		}, null, 3.6);
		return tl;
	}

	function close(fx, lighting) {
		const tl = gsap.timeline();
		const point = seamPoint();
		tl.to(lighting.state, { glow: 0, duration: 0.6 }, 0);
		tl.call(() => {
			fx.chill(false);
			lid.alpha = 1;
			lid.rotation = 0;
			state.lidY = -40;
		}, null, 0);
		tl.to([opened, empty, emptyFront], { alpha: 0, duration: 0.18 }, 0);
		tl.call(() => {
			opened.visible = false;
			empty.visible = false;
			emptyFront.visible = false;
			opened.alpha = 1;
			empty.alpha = 1;
			emptyFront.alpha = 1;
			base.visible = true;
			seam.tint = 0xffd27a;
		}, null, 0.18);
		tl.to(state, { lidY: 0, duration: 0.45, ease: 'bounce.out' }, 0.05);
		tl.fromTo(state, { pop: 0.94 }, { pop: 1, duration: 0.5, ease: 'back.out(3)' }, 0.18);
		tl.call(() => fx.settle(point.x, center.y + floor - 6), null, 0.3);
		tl.call(reset, null, 0.55);
		return tl;
	}

	return { index, cell, center, state, update, appear, setHover, setLean, setDim, deny, openWin, openEmpty, close, seamPoint };
}
