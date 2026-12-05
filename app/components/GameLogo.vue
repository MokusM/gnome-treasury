<template>
	<h1 class="logo">
		<span class="logo__small">{{ TEXTS.logo.small }}</span>
		<span class="logo__big" :data-text="TEXTS.logo.big">{{ TEXTS.logo.big }}</span>
	</h1>
</template>

<script setup>
import { TEXTS } from '~/constants/texts';
</script>

<style scoped lang="scss">
.logo {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin: 0;
	font-family: $font-title;
	font-weight: 700;
	line-height: 0.9;
	text-align: center;
	filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.85));

	&__small {
		color: $muted;
		font-size: 30px;
		font-weight: 500;
		letter-spacing: 0.32em;
		text-indent: 0.32em;
	}

	&__big {
		position: relative;
		font-size: 76px;
		letter-spacing: 0.06em;
		background: linear-gradient(180deg, #fff1bd 0%, $gold 42%, $gold-deep 70%, #6d4413 100%);
		background-clip: text;
		-webkit-background-clip: text;
		color: transparent;

		&::after {
			content: attr(data-text);
			position: absolute;
			inset: 0;
			background: linear-gradient(105deg, transparent 40%, rgba(255, 255, 255, 0.95) 50%, transparent 60%) no-repeat;
			background-size: 250% 100%;
			background-clip: text;
			-webkit-background-clip: text;
			color: transparent;
			animation: shine 5.5s ease-in-out 2.5s infinite;
		}
	}
}

@keyframes shine {
	0% {
		background-position: 160% 0;
	}

	35%,
	100% {
		background-position: -60% 0;
	}
}

@media (prefers-reduced-motion: reduce) {
	.logo__big::after {
		animation: none;
	}
}
</style>
