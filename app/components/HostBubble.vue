<template>
	<div class="bubble" aria-live="polite">
		<p class="bubble__text">{{ shown }}<span class="bubble__ghost">{{ rest }}</span></p>
	</div>
</template>

<script setup>
const props = defineProps({
	text: { type: String, default: '' },
});

const count = ref(0);
let timer = null;

const shown = computed(() => props.text.slice(0, count.value));
const rest = computed(() => props.text.slice(count.value));

watch(
	() => props.text,
	() => {
		clearInterval(timer);
		count.value = 0;
		timer = setInterval(() => {
			count.value += 1;
			if (count.value >= props.text.length) clearInterval(timer);
		}, 24);
	},
);

onBeforeUnmount(() => clearInterval(timer));
</script>

<style scoped lang="scss">
.bubble {
	display: flex;
	align-items: center;
	width: 440px;
	height: 260px;
	padding: 34px 78px 40px 46px;
	background: url('~/assets/img/bubble.webp') center / 100% 100% no-repeat;
	filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.55));

	&__text {
		margin: 0;
		color: $parchment-ink;
		font-size: 25px;
		font-weight: 500;
		line-height: 1.25;
	}

	&__ghost {
		visibility: hidden;
	}
}
</style>
