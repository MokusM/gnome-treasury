import { Texture } from 'pixi.js';

function paint(width, height, draw) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	draw(canvas.getContext('2d'), width, height);
	return Texture.from(canvas);
}

function radial(context, size, stops) {
	const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
	stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
	context.fillStyle = gradient;
	context.fillRect(0, 0, size, size);
}

export function createTextures() {
	const dot = paint(128, 128, (context, size) =>
		radial(context, size, [
			[0, 'rgba(255,255,255,1)'],
			[0.25, 'rgba(255,255,255,0.65)'],
			[0.6, 'rgba(255,255,255,0.15)'],
			[1, 'rgba(255,255,255,0)'],
		]),
	);

	const spark = paint(32, 32, (context, size) =>
		radial(context, size, [
			[0, 'rgba(255,255,255,1)'],
			[0.35, 'rgba(255,255,255,0.8)'],
			[1, 'rgba(255,255,255,0)'],
		]),
	);

	const smoke = paint(128, 128, (context, size) => {
		for (let i = 0; i < 14; i += 1) {
			const x = size / 2 + (Math.random() - 0.5) * size * 0.4;
			const y = size / 2 + (Math.random() - 0.5) * size * 0.4;
			const r = size * (0.18 + Math.random() * 0.2);
			const gradient = context.createRadialGradient(x, y, 0, x, y, r);
			gradient.addColorStop(0, 'rgba(255,255,255,0.22)');
			gradient.addColorStop(1, 'rgba(255,255,255,0)');
			context.fillStyle = gradient;
			context.fillRect(0, 0, size, size);
		}
	});

	const ray = paint(64, 512, (context, width, height) => {
		const vertical = context.createLinearGradient(0, height, 0, 0);
		vertical.addColorStop(0, 'rgba(255,255,255,1)');
		vertical.addColorStop(0.5, 'rgba(255,255,255,0.35)');
		vertical.addColorStop(1, 'rgba(255,255,255,0)');
		context.fillStyle = vertical;
		context.fillRect(0, 0, width, height);
		context.globalCompositeOperation = 'destination-in';
		const horizontal = context.createLinearGradient(0, 0, width, 0);
		horizontal.addColorStop(0, 'rgba(255,255,255,0)');
		horizontal.addColorStop(0.5, 'rgba(255,255,255,1)');
		horizontal.addColorStop(1, 'rgba(255,255,255,0)');
		context.fillStyle = horizontal;
		context.fillRect(0, 0, width, height);
	});

	const line = paint(256, 32, (context, width, height) => {
		const horizontal = context.createLinearGradient(0, 0, width, 0);
		horizontal.addColorStop(0, 'rgba(255,255,255,0)');
		horizontal.addColorStop(0.15, 'rgba(255,255,255,1)');
		horizontal.addColorStop(0.85, 'rgba(255,255,255,1)');
		horizontal.addColorStop(1, 'rgba(255,255,255,0)');
		context.fillStyle = horizontal;
		context.fillRect(0, 0, width, height);
		context.globalCompositeOperation = 'destination-in';
		const vertical = context.createLinearGradient(0, 0, 0, height);
		vertical.addColorStop(0, 'rgba(255,255,255,0)');
		vertical.addColorStop(0.5, 'rgba(255,255,255,1)');
		vertical.addColorStop(1, 'rgba(255,255,255,0)');
		context.fillStyle = vertical;
		context.fillRect(0, 0, width, height);
	});

	const vignette = paint(256, 256, (context, size) =>
		radial(context, size, [
			[0, 'rgba(255,255,255,0)'],
			[0.55, 'rgba(255,255,255,0.15)'],
			[1, 'rgba(255,255,255,1)'],
		]),
	);

	return { dot, spark, smoke, ray, line, vignette };
}
