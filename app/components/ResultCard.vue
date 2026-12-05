<template>
	<div class="result" :class="{ 'result--empty': reward.kind === 'empty' }">
		<img class="result__icon" :src="art[reward.icon]" alt="" crossorigin="anonymous" />
		<div class="result__body">
			<p class="result__title">{{ title }}</p>
			<p class="result__text">{{ text }}</p>
		</div>
		<button class="result__button" type="button" @click="$emit('next')">{{ TEXTS.result.next }}</button>
	</div>
</template>

<script setup>
import { ARTIFACTS, GEMS } from '~/constants/rewards';
import { TEXTS } from '~/constants/texts';

const props = defineProps({
	reward: { type: Object, required: true },
	newKey: { type: Boolean, default: false },
});

defineEmits(['next']);

const art = useArt();

const title = computed(() => {
	const reward = props.reward;
	if (reward.kind === 'coins') return `+${reward.amount} ${plural(reward.amount, TEXTS.result.coins)}`;
	if (reward.kind === 'gems') {
		const gem = GEMS.find((item) => item.id === reward.gem);
		return `${reward.amount > 1 ? gem.many : gem.name} ×${reward.amount}`;
	}
	if (reward.kind === 'artifact') return ARTIFACTS.find((item) => item.id === reward.artifact).name;
	return TEXTS.result.empty;
});

const text = computed(() => {
	const reward = props.reward;
	if (reward.kind === 'coins') return TEXTS.result.coinsText;
	if (reward.kind === 'gems') return TEXTS.result.gemsText;
	if (reward.kind === 'artifact') {
		return reward.duplicate
			? TEXTS.result.duplicateText(`${reward.amount} ${plural(reward.amount, TEXTS.result.coinsGiven)}`)
			: TEXTS.result.artifactText;
	}
	return props.newKey ? TEXTS.result.newKeyText : TEXTS.result.shardText;
});
</script>

<style scoped lang="scss">
.result {
	@include plate;
	display: flex;
	align-items: center;
	gap: 18px;
	min-height: 150px;
	padding: 0 4px;

	&__icon {
		flex: none;
		width: 64px;
		height: 64px;
		object-fit: contain;
		filter: drop-shadow(0 0 14px rgba(255, 200, 100, 0.55));
	}

	&--empty &__icon {
		filter: grayscale(0.7) drop-shadow(0 0 12px rgba(150, 190, 255, 0.5));
		transform: rotate(-30deg);
	}

	&__body {
		flex: 1;
		min-width: 0;
	}

	&__title {
		margin: 0 0 4px;
		color: $gold;
		font-family: $font-title;
		font-size: 30px;
		font-weight: 700;
		line-height: 1.05;
	}

	&--empty &__title {
		color: $cold;
	}

	&__text {
		margin: 0;
		color: $light;
		font-size: 19px;
		line-height: 1.25;
	}

	&__button {
		@include brass-button;
		flex: none;
		min-width: 130px;
		height: 56px;
		padding: 0 24px 4px;
		font-size: 23px;
	}
}
</style>
