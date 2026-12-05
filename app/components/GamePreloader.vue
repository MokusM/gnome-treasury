<template>
	<div class="preloader">
		<p class="preloader__text">{{ TEXTS.loading }}</p>
		<div class="preloader__bar">
			<span class="preloader__fill" :style="{ transform: `scaleX(${progress})` }"></span>
		</div>
	</div>
</template>

<script setup>
import { TEXTS } from '~/constants/texts';

defineProps({
	progress: { type: Number, default: 0 },
});
</script>

<style scoped lang="scss">
.preloader {
	position: fixed;
	inset: 0;
	z-index: 10;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 18px;
	background: #07090a;

	&__text {
		margin: 0;
		color: $muted;
		font-family: $font-title;
		font-size: 22px;
		letter-spacing: 0.08em;
	}

	&__bar {
		width: 220px;
		height: 2px;
		background: rgba(255, 255, 255, 0.08);
	}

	&__fill {
		display: block;
		height: 100%;
		background: $gold;
		transform-origin: 0 50%;
		transition: transform 0.2s;
	}
}
</style>
