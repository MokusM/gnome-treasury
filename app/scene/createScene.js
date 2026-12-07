import { Application, Assets, BlurFilter, Container, Graphics, Sprite } from 'pixi.js';
import gsap from 'gsap';
import { STAGE } from '~/constants/layout';
import { createTextures } from './textures';
import { createLighting } from './lighting';
import { createTorch } from './torch';
import { createHost } from './host';
import { createChest } from './chests';
import { createEffects } from './effects';

function makeGlowTexture(renderer, texture) {
	const holder = new Container();
	const frame = new Graphics().rect(-60, -60, texture.width + 120, texture.height + 120).fill({ color: 0x000000, alpha: 0 });
	const silhouette = new Sprite({ texture, tint: 0xffffff });
	silhouette.filters = [new BlurFilter({ strength: 18, quality: 4 })];
	holder.addChild(frame, silhouette);
	const result = renderer.generateTexture({ target: holder, resolution: 0.5 });
	holder.destroy({ children: true });
	return result;
}

export async function createScene({ element, art, resolution, reduced, small, speed, onPick, onProgress }) {
	const app = new Application();
	await app.init({
		width: STAGE.width,
		height: STAGE.height,
		resolution,
		autoDensity: true,
		antialias: false,
		backgroundColor: 0x07090a,
		preference: 'webgl',
		powerPreference: 'high-performance',
	});
	element.appendChild(app.canvas);
	app.ticker.speed = speed;
	gsap.globalTimeline.timeScale(speed);

	const skip = ['panel', 'bubble', 'button', small ? 'background' : 'background-small'];
	const names = Object.keys(art).filter((name) => !skip.includes(name));
	Assets.setPreferences({ preferWorkers: false, preferCreateImageBitmap: false });
	names.forEach((name) => {
		if (!Assets.cache.has(name)) Assets.add({ alias: name, src: art[name] });
	});
	let loaded;
	try {
		loaded = await Assets.load(names, onProgress);
	} catch (error) {
		app.destroy(true);
		throw error;
	}
	const tex = { ...loaded, background: loaded[small ? 'background-small' : 'background'] };
	tex.blink = loaded['gnome-blink'];

	const quality = reduced ? 0.35 : 1;
	const textures = createTextures();
	const glowTexture = makeGlowTexture(app.renderer, tex['chest-closed']);

	const world = new Container();
	app.stage.addChild(world);

	const lighting = createLighting(tex.background);
	const torch = createTorch(textures, lighting, quality);
	const host = createHost(tex, textures.dot, reduced);
	const fx = createEffects(textures, tex, quality);
	const grid = new Container();
	const chests = Array.from({ length: 9 }, (_, index) => createChest(index, tex, textures, glowTexture));
	chests.forEach((chest) => grid.addChild(chest.cell));

	world.addChild(lighting.mesh, fx.back, grid, host.root, fx.front, torch.root);
	app.stage.addChild(fx.overlay);

	const flyLayer = new Container();
	app.stage.addChild(flyLayer);

	[lighting.mesh, fx.back, host.root, fx.front, torch.root, fx.overlay, flyLayer].forEach((layer) => {
		layer.eventMode = 'none';
	});

	const warm = new Container();
	[...Object.values(tex), ...Object.values(textures)].forEach((texture) => {
		warm.addChild(new Sprite({ texture, alpha: 0.01, width: 4, height: 4 }));
	});
	app.renderer.render({ container: warm });
	warm.destroy();

	let enabled = false;
	let hovered = null;

	function hover(index) {
		if (!enabled) return;
		const chest = chests[index];
		hovered = chest;
		chest.setHover(true);
		host.lookAt(chest.center.x);
	}

	function leave(index) {
		const chest = chests[index];
		chest.setHover(false);
		if (hovered !== chest) return;
		hovered = null;
		if (enabled) host.lookAway();
	}

	function pick(index) {
		if (enabled) onPick(index);
	}

	chests.forEach((chest) => {
		chest.cell.on('pointerover', () => hover(chest.index));
		chest.cell.on('pointerout', () => leave(chest.index));
		chest.cell.on('pointertap', (event) => {
			if (event.button === 0) pick(chest.index);
		});
	});

	app.stage.eventMode = 'static';
	app.stage.hitArea = app.screen;
	app.stage.on('pointermove', (event) => {
		if (!enabled) return;
		chests.forEach((chest) => {
			const dx = event.global.x - chest.center.x;
			const dy = event.global.y - chest.center.y;
			const reach = Math.max(0, 1 - Math.hypot(dx, dy) / 700);
			chest.setLean(Math.max(-1, Math.min(1, dx / 400)) * reach * 0.06);
		});
	});

	app.ticker.add((ticker) => {
		const seconds = Math.min(0.05, ticker.deltaMS / 1000);
		torch.update(seconds);
		lighting.update();
		chests.forEach((chest) => chest.update(seconds, lighting.brightnessAt(chest.center.x, chest.center.y)));
		host.update(seconds, lighting.brightnessAt(1500, 600));
		fx.update(seconds);
	});

	function intro() {
		const tl = gsap.timeline();
		const light = lighting.state;
		light.ambient = 0;
		light.torch = 0;
		light.radius = 160;
		tl.call(() => torch.ignite(), null, 0.3);
		tl.to(torch.state, { power: 1, duration: 0.7, ease: 'power2.out' }, 0.3);
		tl.to(light, { torch: 1, duration: 0.5, ease: 'power2.out' }, 0.35);
		tl.to(light, { radius: 1250, duration: 2.2, ease: 'power2.out' }, 0.35);
		tl.to(light, { ambient: 0.42, duration: 2, ease: 'power1.inOut' }, 0.6);
		const order = [0, 1, 3, 2, 4, 6, 5, 7, 8];
		order.forEach((index, step) => chests[index].appear(1 + step * 0.08));
		tl.add(host.enter(), 1.3);
		tl.to({}, { duration: 0.1 }, 2.6);
		return tl;
	}

	function setEnabled(value) {
		enabled = value;
		if (!value && hovered) {
			hovered.setHover(false);
			hovered = null;
		}
		chests.forEach((chest) => {
			chest.cell.cursor = value ? 'pointer' : 'default';
			if (!value) chest.setLean(0);
		});
	}

	function flyIcon(name, from, to, tint) {
		const icon = new Sprite({ texture: tex[name], anchor: 0.5 });
		const halo = new Sprite({ texture: textures.dot, anchor: 0.5, blendMode: 'add', tint: tint ? 0x9cc4ff : 0xffd27a });
		icon.tint = tint || 0xffffff;
		halo.scale.set(2.4);
		const holder = new Container();
		holder.addChild(halo, icon);
		holder.position.set(from.x, from.y);
		holder.scale.set(0);
		flyLayer.addChild(holder);

		const tl = gsap.timeline({ onComplete: () => holder.destroy({ children: true }) });
		tl.to(holder.scale, { x: 0.8, y: 0.8, duration: 0.45, ease: 'back.out(2.4)' });
		tl.to(holder, { y: from.y - 120, duration: 0.6, ease: 'power2.out' }, 0);
		tl.to(halo, { rotation: 1.2, duration: 1.4 }, 0);
		tl.to(holder, { x: to.x, duration: 0.65, ease: 'power2.in' }, 0.9);
		tl.to(holder, { y: to.y, duration: 0.65, ease: 'back.in(1.2)' }, 0.9);
		tl.to(holder.scale, { x: 0.3, y: 0.3, duration: 0.65, ease: 'power2.in' }, 0.9);
		tl.to(halo, { alpha: 0, duration: 0.3 }, 1.25);
		return tl;
	}

	async function open(index, reward, target) {
		const chest = chests[index];
		setEnabled(false);
		chests.forEach((item) => item !== chest && item.setDim(true));
		host.lookAt(chest.center.x);

		if (reward.kind === 'empty') {
			const tl = chest.openEmpty(fx, lighting, reduced);
			gsap.delayedCall(2.1, () => host.sigh());
			await tl;
			await flyIcon('key', chest.seamPoint(), target, 0x8fa2b6);
		} else {
			const tl = chest.openWin(fx, lighting, reduced);
			gsap.delayedCall(1.4, () => host.cheer());
			await tl;
			await flyIcon(reward.icon, chest.seamPoint(), target);
		}
	}

	async function close(index) {
		const chest = chests[index];
		host.relax();
		chests.forEach((item) => item.setDim(false));
		await chest.close(fx, lighting);
		setEnabled(true);
	}

	function deny(index) {
		chests[index].deny();
	}

	function setResolution(value) {
		app.renderer.resize(STAGE.width, STAGE.height, value);
	}

	function setPaused(paused) {
		if (paused) {
			app.ticker.stop();
			gsap.globalTimeline.pause();
		} else {
			app.ticker.start();
			gsap.globalTimeline.resume();
		}
	}

	function destroy() {
		app.destroy(true, { children: true, texture: false });
	}

	return { intro, open, close, deny, hover, leave, pick, setEnabled, setResolution, setPaused, destroy };
}
