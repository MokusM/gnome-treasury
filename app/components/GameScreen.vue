<template>
	<main class="game">
		<div class="game__backdrop" :class="{ 'is-shown': ready }" :style="{ backgroundImage: `url(${art['background-small']})` }"></div>

		<div ref="stage" class="game__stage" :style="style" :inert="portrait">
			<div ref="canvasHost" class="game__canvas"></div>

			<ChestButtons v-if="ready" @pick="pickChest" @focus="focusChest" @blur="blurChest" />

			<GameLogo class="game__logo" :class="{ 'is-shown': shown }" />

			<HostBubble class="game__bubble" :class="{ 'is-shown': shown }" :text="phrase" />

			<KeysPanel
				ref="panel"
				class="game__panel"
				:class="{ 'is-shown': shown }"
				:save="game.save.value"
				:daily-ready="game.dailyReady.value"
				:next-daily="game.nextDaily.value"
				:flash="flash"
				@daily="claimDaily"
			/>

			<p class="game__hint" :class="{ 'is-shown': shown && !busy }">{{ hint }}</p>

			<Transition name="result">
				<ResultCard v-if="result" class="game__result" :reward="result" :new-key="resultKey" @next="finishRound" />
			</Transition>
		</div>

		<GamePreloader v-if="!ready" :progress="progress" :failed="failed" />

		<div v-if="portrait" class="game__rotate">
			<p>{{ TEXTS.rotate }}</p>
		</div>
	</main>
</template>

<script setup>
import { useDevicePixelRatio, usePreferredReducedMotion } from '@vueuse/core';
import { PHRASES } from '~/constants/phrases';
import { TEXTS } from '~/constants/texts';

const art = useArt();
const game = useGameState();
const { scale, style, portrait } = useStageScale();
const { pixelRatio } = useDevicePixelRatio();
const motion = usePreferredReducedMotion();

const stage = ref(null);
const canvasHost = ref(null);
const panel = ref(null);
const ready = ref(false);
const failed = ref(false);
const shown = ref(false);
const progress = ref(0);
const busy = ref(false);
const phrase = ref('');
const result = ref(null);
const resultKey = ref(false);
const flash = ref('');

const query = new URLSearchParams(import.meta.dev ? location.search : '');
const force = query.get('force');
const speed = Math.min(1, Math.max(0.05, Number(query.get('slow')) || 1));
let scene = null;
let openIndex = -1;
let focusedIndex = -1;
let resultTimer = null;
let idleTimer = null;

const hint = computed(() => {
	if (game.save.value.keys > 0) return TEXTS.hint.keys;
	if (game.dailyReady.value) return TEXTS.hint.daily;
	return TEXTS.hint.wait(game.nextDaily.value);
});

function stageResolution() {
	return Math.min(1.5, Math.max(0.5, scale.value * pixelRatio.value));
}

function stagePoint(element) {
	const frame = stage.value.getBoundingClientRect();
	const box = element.getBoundingClientRect();
	return {
		x: (box.left + box.width / 2 - frame.left) / scale.value,
		y: (box.top + box.height / 2 - frame.top) / scale.value,
	};
}

function pick(list) {
	return list[Math.floor(Math.random() * list.length)];
}

function say(text) {
	phrase.value = text;
	clearTimeout(idleTimer);
	idleTimer = setTimeout(() => {
		if (!busy.value && game.save.value.keys > 0) say(pick(PHRASES.idle));
	}, 14000);
}

function sayStatus() {
	if (game.save.value.keys > 0) return;
	say(game.dailyReady.value ? PHRASES.needDaily : PHRASES.noKeys);
}

function pulse(name) {
	flash.value = '';
	requestAnimationFrame(() => {
		flash.value = name;
	});
}

async function onPick(index) {
	if (busy.value) return;

	if (game.save.value.keys < 1) {
		scene.deny(index);
		sayStatus();
		return;
	}

	busy.value = true;
	openIndex = index;
	game.spendKey();
	pulse('keys');
	const reward = game.roll(force);
	game.hold(reward);
	say(pick(PHRASES.pick));

	const target = stagePoint(panel.value.slotOf(reward));
	await scene.open(index, reward, target);

	const { newKey } = game.apply(reward);
	resultKey.value = newKey;
	result.value = reward;
	pulse(reward.kind === 'empty' ? 'shards' : reward.kind);

	if (reward.kind === 'empty') say(newKey ? PHRASES.shardKey : PHRASES.empty);
	else if (reward.kind === 'artifact') say(reward.duplicate ? PHRASES.duplicate : game.collectionDone.value ? PHRASES.collection : PHRASES.artifact);
	else say(PHRASES[reward.kind]);

	resultTimer = setTimeout(finishRound, 3200);
}

async function finishRound() {
	if (!result.value) return;
	clearTimeout(resultTimer);
	result.value = null;
	await scene.close(openIndex);
	busy.value = false;
	if (focusedIndex >= 0) scene.hover(focusedIndex);
	sayStatus();
}

function pickChest(index) {
	if (scene) scene.pick(index);
}

function focusChest(index) {
	focusedIndex = index;
	if (scene) scene.hover(index);
}

function blurChest(index) {
	if (focusedIndex === index) focusedIndex = -1;
	if (scene) scene.leave(index);
}

function claimDaily() {
	if (!game.claimDaily()) return;
	pulse('keys');
	say(PHRASES.daily);
}

function pauseGame(paused) {
	if (!scene) return;
	scene.setPaused(paused);
	clearTimeout(resultTimer);
	if (!paused && result.value) resultTimer = setTimeout(finishRound, 3200);
}

onMounted(async () => {
	try {
		const { createScene } = await import('~/scene/createScene');
		scene = await createScene({
			element: canvasHost.value,
			art,
			resolution: stageResolution(),
			reduced: motion.value === 'reduce',
			small: stageResolution() < 0.7,
			speed,
			onPick,
			onProgress: (value) => {
				progress.value = value;
			},
		});
	} catch (error) {
		console.error(error);
		failed.value = true;
		return;
	}
	ready.value = true;
	if (portrait.value) pauseGame(true);
	const intro = scene.intro();
	setTimeout(() => {
		shown.value = true;
		say(PHRASES.hello);
	}, 1700);
	await intro;
	scene.setEnabled(true);
	if (focusedIndex >= 0) scene.hover(focusedIndex);
});

watch([scale, pixelRatio], () => {
	if (scene) scene.setResolution(stageResolution());
});

watch(portrait, pauseGame);

onBeforeUnmount(() => {
	clearTimeout(resultTimer);
	clearTimeout(idleTimer);
	if (scene) scene.destroy();
});
</script>

<style scoped lang="scss">
.game {
	position: fixed;
	inset: 0;
	overflow: hidden;
	background: #07090a;

	&__backdrop {
		position: absolute;
		inset: -80px;
		background-position: center;
		background-size: cover;
		filter: blur(40px) brightness(0.32) saturate(0.8);
		opacity: 0;
		transition: opacity 2.4s ease 0.5s;

		&.is-shown {
			opacity: 1;
		}
	}

	&__stage {
		position: absolute;
		top: 0;
		left: 0;
		transform-origin: 0 0;
		overflow: hidden;
	}

	&__canvas {
		position: absolute;
		inset: 0;
		mask-image: linear-gradient(90deg, transparent, #000 90px, #000 calc(100% - 90px), transparent),
			linear-gradient(180deg, transparent, #000 40px, #000 calc(100% - 24px), transparent);
		mask-composite: intersect;

		:deep(canvas) {
			display: block;
		}
	}

	&__logo,
	&__bubble,
	&__panel,
	&__hint {
		opacity: 0;
		transition:
			opacity 0.9s ease,
			transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1);

		&.is-shown {
			opacity: 1;
			transform: none;
		}
	}

	&__logo {
		position: absolute;
		top: 64px;
		left: 380px;
		width: 632px;
		transform: translateY(-20px);
	}

	&__bubble {
		position: absolute;
		top: 118px;
		left: 1030px;
		transform: scale(0.85) translateX(30px);
		transform-origin: 100% 30%;
	}

	&__panel {
		position: absolute;
		top: 392px;
		left: 1040px;
		transform: translateX(40px);
	}

	&__hint {
		position: absolute;
		top: 884px;
		left: 380px;
		width: 632px;
		margin: 0;
		color: $light;
		font-size: 23px;
		text-align: center;
		text-shadow: 0 2px 8px #000;
		pointer-events: none;
		transition-delay: 0.3s;
	}

	&__result {
		position: absolute;
		top: 904px;
		left: 380px;
		width: 632px;
	}

	&__rotate {
		position: fixed;
		inset: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 32px;
		background: rgba(5, 6, 7, 0.94);

		p {
			max-width: 320px;
			margin: 0;
			color: $light;
			font-family: $font-title;
			font-size: 24px;
			line-height: 1.3;
			text-align: center;
		}
	}
}

.result-enter-active,
.result-leave-active {
	transition:
		opacity 0.35s ease,
		transform 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.3);
}

.result-enter-from,
.result-leave-to {
	opacity: 0;
	transform: translateY(18px) scale(0.96);
}
</style>
