<template>
	<aside class="panel">
		<div class="panel__row panel__row--keys" :class="{ 'is-pulse': flash === 'keys' }">
			<img class="panel__icon panel__icon--key" :src="art.key" alt="" crossorigin="anonymous" />
			<span class="panel__label">{{ TEXTS.panel.keys }}</span>
			<span class="panel__value panel__value--big">{{ display.keys }}</span>
		</div>

		<button v-if="dailyReady" class="panel__daily" type="button" @click="$emit('daily')">{{ TEXTS.panel.claim }}</button>
		<p v-else class="panel__timer">{{ TEXTS.panel.timer }} <b>{{ nextDaily }}</b></p>

		<div class="panel__row panel__row--shards" :class="{ 'is-pulse': flash === 'shards' }">
			<span class="panel__label">{{ TEXTS.panel.shards }}</span>
			<span ref="shardsRow" class="panel__shards">
				<img
					v-for="slot in 3"
					:key="slot"
					class="panel__shard"
					:class="{ 'is-filled': slot <= save.shards }"
					:src="art.key"
					alt=""
					crossorigin="anonymous"
				/>
			</span>
		</div>

		<div class="panel__line"></div>

		<div ref="coinsRow" class="panel__row" :class="{ 'is-pulse': flash === 'coins' || flash === 'artifact' }">
			<img class="panel__icon" :src="art.coins" alt="" crossorigin="anonymous" />
			<span class="panel__label">{{ TEXTS.panel.coins }}</span>
			<span class="panel__value">{{ display.coins }}</span>
		</div>

		<div class="panel__gems" :class="{ 'is-pulse': flash === 'gems' }">
			<div v-for="gem in GEMS" :key="gem.id" :ref="(element) => (gemRefs[gem.id] = element)" class="panel__gem">
				<img :src="art[gem.id]" :alt="gem.name" :title="gem.name" crossorigin="anonymous" />
				<span>{{ save.gems[gem.id] }}</span>
			</div>
		</div>

		<div class="panel__line"></div>

		<div class="panel__head">
			<span class="panel__label">{{ TEXTS.panel.artifacts }}</span>
			<span class="panel__count">{{ save.artifacts.length }} / {{ ARTIFACTS.length }}</span>
		</div>
		<ul class="panel__artifacts">
			<li
				v-for="item in ARTIFACTS"
				:key="item.id"
				:ref="(element) => (artifactRefs[item.id] = element)"
				class="panel__artifact"
				:class="{ 'is-found': save.artifacts.includes(item.id), 'is-pulse': flash === 'artifact' && lastArtifact === item.id }"
				:title="save.artifacts.includes(item.id) ? item.name : TEXTS.panel.notFound"
			>
				<img :src="art[item.id]" :alt="save.artifacts.includes(item.id) ? item.name : ''" crossorigin="anonymous" />
			</li>
		</ul>
	</aside>
</template>

<script setup>
import gsap from 'gsap';
import { ARTIFACTS, GEMS } from '~/constants/rewards';
import { TEXTS } from '~/constants/texts';

const props = defineProps({
	save: { type: Object, required: true },
	dailyReady: { type: Boolean, default: false },
	nextDaily: { type: String, default: '' },
	flash: { type: String, default: '' },
});

defineEmits(['daily']);

const art = useArt();
const shardsRow = ref(null);
const coinsRow = ref(null);
const gemRefs = {};
const artifactRefs = {};
const lastArtifact = ref('');

const display = reactive({ keys: props.save.keys, coins: props.save.coins });

function roll(name, value) {
	gsap.to(display, {
		[name]: value,
		duration: name === 'coins' ? 0.9 : 0.3,
		ease: 'power2.out',
		snap: { [name]: 1 },
	});
}

watch(() => props.save.keys, (value) => roll('keys', value));
watch(() => props.save.coins, (value) => roll('coins', value));
watch(
	() => props.save.artifacts.length,
	() => {
		lastArtifact.value = props.save.artifacts[props.save.artifacts.length - 1] || '';
	},
);

function slotOf(reward) {
	if (reward.kind === 'coins' || (reward.kind === 'artifact' && reward.duplicate)) return coinsRow.value;
	if (reward.kind === 'gems') return gemRefs[reward.gem];
	if (reward.kind === 'artifact') return artifactRefs[reward.artifact];
	return shardsRow.value;
}

defineExpose({ slotOf });
</script>

<style scoped lang="scss">
.panel {
	@include plate;
	width: 370px;
	height: 620px;
	padding: 6px 8px 0;
	color: $light;

	&__row {
		display: flex;
		align-items: center;
		gap: 12px;
		height: 50px;
	}

	&__icon {
		width: 42px;
		height: 42px;
		object-fit: contain;
		filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.6));

		&--key {
			width: 48px;
			height: 48px;
			transform: rotate(-30deg);
		}
	}

	&__label {
		color: $muted;
		font-family: $font-title;
		font-size: 21px;
		font-weight: 500;
		letter-spacing: 0.02em;
	}

	&__value {
		margin-left: auto;
		color: $gold;
		font-family: $font-title;
		font-size: 30px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		text-shadow: 0 2px 6px rgba(0, 0, 0, 0.8);

		&--big {
			font-size: 44px;
		}
	}

	&__daily {
		@include brass-button;
		width: 100%;
		margin: 8px 0 6px;
	}

	&__timer {
		height: 64px;
		margin: 8px 0 6px;
		color: $muted;
		font-size: 19px;
		line-height: 64px;
		text-align: center;

		b {
			color: $light;
			font-weight: 500;
			font-variant-numeric: tabular-nums;
		}
	}

	&__row--shards {
		justify-content: space-between;
	}

	&__shards {
		display: flex;
		gap: 6px;
	}

	&__shard {
		width: 34px;
		height: 34px;
		object-fit: contain;
		filter: grayscale(1) brightness(0.35);
		opacity: 0.6;
		transform: rotate(-30deg);
		transition:
			filter 0.4s,
			opacity 0.4s;

		&.is-filled {
			filter: grayscale(0.3) brightness(0.9) drop-shadow(0 0 6px rgba(160, 196, 255, 0.6));
			opacity: 1;
		}
	}

	&__line {
		height: 1px;
		margin: 10px 0;
		background: linear-gradient(90deg, transparent, rgba($gold, 0.45), transparent);
	}

	&__gems {
		display: flex;
		justify-content: space-between;
		padding: 4px 6px 0;
	}

	&__gem {
		display: flex;
		align-items: center;
		gap: 6px;

		img {
			width: 40px;
			height: 40px;
			object-fit: contain;
			filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.6));
		}

		span {
			min-width: 26px;
			color: $light;
			font-family: $font-title;
			font-size: 26px;
			font-weight: 700;
			font-variant-numeric: tabular-nums;
		}
	}

	&__head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}

	&__count {
		color: $gold;
		font-family: $font-title;
		font-size: 22px;
		font-weight: 700;
	}

	&__artifacts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
		margin: 10px 0 0;
		padding: 0;
		list-style: none;
	}

	&__artifact {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 78px;
		background: radial-gradient(circle at 50% 55%, rgba(255, 255, 255, 0.06), rgba(0, 0, 0, 0.35));
		box-shadow: inset 0 0 0 1px rgba($gold, 0.18);

		img {
			width: 60px;
			height: 60px;
			object-fit: contain;
			filter: brightness(0) opacity(0.45);
			transition: filter 0.6s;
		}

		&.is-found img {
			filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.7));
		}
	}

	.is-pulse {
		animation: pulse 0.9s ease-out;
	}
}

@media (prefers-reduced-motion: reduce) {
	.panel .is-pulse {
		animation-name: pulse-soft;
	}
}

@keyframes pulse {
	0% {
		filter: brightness(1);
		transform: scale(1);
	}

	25% {
		filter: brightness(1.8) drop-shadow(0 0 12px rgba(255, 210, 120, 0.8));
		transform: scale(1.06);
	}

	100% {
		filter: brightness(1);
		transform: scale(1);
	}
}

@keyframes pulse-soft {
	0%,
	100% {
		filter: brightness(1);
	}

	25% {
		filter: brightness(1.3);
	}
}
</style>
