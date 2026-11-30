import { Geometry, Mesh, Shader } from 'pixi.js';
import { STAGE, TORCH } from '~/constants/layout';

const vertex = `
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
out vec2 vPosition;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;

void main() {
	mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
	gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
	vUV = aUV;
	vPosition = aPosition;
}
`;

const fragment = `
in vec2 vUV;
in vec2 vPosition;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uTorch;
uniform vec4 uGlow;
uniform vec3 uGlowColor;
uniform float uAmbient;

void main() {
	vec3 base = texture(uTexture, vUV).rgb;
	vec2 torchDelta = (vPosition - uTorch.xy) * vec2(1.0, 1.25);
	float torch = pow(clamp(1.0 - length(torchDelta) / uTorch.z, 0.0, 1.0), 1.7) * uTorch.w;
	float glow = pow(clamp(1.0 - distance(vPosition, uGlow.xy) / uGlow.z, 0.0, 1.0), 2.2) * uGlow.w;
	vec3 light = vec3(uAmbient) * vec3(0.78, 0.9, 1.0)
		+ vec3(1.0, 0.62, 0.3) * torch * 2.1
		+ uGlowColor * glow * 1.8;
	vec3 color = base * light + vec3(1.0, 0.55, 0.2) * torch * torch * 0.08;
	float edge = smoothstep(1.15, 0.3, distance(vUV * vec2(1.0, 0.8), vec2(0.42, 0.36)));
	finalColor = vec4(color * mix(0.45, 1.0, edge), 1.0);
}
`;

export function createLighting(texture) {
	const geometry = new Geometry({
		attributes: {
			aPosition: [0, 0, STAGE.width, 0, STAGE.width, STAGE.height, 0, STAGE.height],
			aUV: [0, 0, 1, 0, 1, 1, 0, 1],
		},
		indexBuffer: [0, 1, 2, 0, 2, 3],
	});

	const shader = Shader.from({
		gl: { vertex, fragment, name: 'wall-light' },
		resources: {
			uTexture: texture.source,
			light: {
				uTorch: { value: new Float32Array([TORCH.x, TORCH.y, 900, 0]), type: 'vec4<f32>' },
				uGlow: { value: new Float32Array([0, 0, 1, 0]), type: 'vec4<f32>' },
				uGlowColor: { value: new Float32Array([1, 0.78, 0.36]), type: 'vec3<f32>' },
				uAmbient: { value: 0, type: 'f32' },
			},
		},
	});

	const mesh = new Mesh({ geometry, shader });
	const uniforms = shader.resources.light.uniforms;

	const state = {
		ambient: 0,
		torch: 0,
		radius: 900,
		flicker: 1,
		glow: 0,
		glowX: 0,
		glowY: 0,
		glowRadius: 420,
		glowColor: [1, 0.78, 0.36],
	};

	function update() {
		uniforms.uAmbient = state.ambient;
		uniforms.uTorch[2] = state.radius * (0.96 + state.flicker * 0.04);
		uniforms.uTorch[3] = state.torch * state.flicker;
		uniforms.uGlow[0] = state.glowX;
		uniforms.uGlow[1] = state.glowY;
		uniforms.uGlow[2] = state.glowRadius;
		uniforms.uGlow[3] = state.glow;
		uniforms.uGlowColor[0] = state.glowColor[0];
		uniforms.uGlowColor[1] = state.glowColor[1];
		uniforms.uGlowColor[2] = state.glowColor[2];
	}

	function brightnessAt(x, y) {
		const dx = x - TORCH.x;
		const dy = (y - TORCH.y) * 1.25;
		const torch = Math.max(0, 1 - Math.hypot(dx, dy) / state.radius) ** 1.7 * state.torch * state.flicker;
		const glow = Math.max(0, 1 - Math.hypot(x - state.glowX, y - state.glowY) / state.glowRadius) ** 2.2 * state.glow;
		return Math.min(1.25, state.ambient * 1.3 + torch * 0.9 + glow * 0.5);
	}

	return { mesh, state, update, brightnessAt };
}
