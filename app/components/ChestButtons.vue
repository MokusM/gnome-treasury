<template>
	<div class="chest-buttons" role="group" :aria-label="TEXTS.chests.group">
		<button
			v-for="(cell, index) in cells"
			:key="index"
			class="chest-buttons__item"
			type="button"
			:style="{ left: `${cell.x - GRID.niche / 2}px`, top: `${cell.y - GRID.niche / 2}px`, width: `${GRID.niche}px`, height: `${GRID.niche}px` }"
			:aria-label="TEXTS.chests.label(index + 1)"
			@click="$emit('pick', index)"
			@focus="$emit('focus', index)"
			@blur="$emit('blur', index)"
			@keydown="move($event, index)"
		></button>
	</div>
</template>

<script setup>
import { GRID, cellCenter } from '~/constants/layout';
import { TEXTS } from '~/constants/texts';

defineEmits(['pick', 'focus', 'blur']);

const cells = Array.from({ length: 9 }, (_, index) => cellCenter(index));

const STEPS = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
};

function move(event, index) {
	const step = STEPS[event.key];
	if (!step) return;
	event.preventDefault();
	const col = Math.min(2, Math.max(0, (index % 3) + step[0]));
	const row = Math.min(2, Math.max(0, Math.floor(index / 3) + step[1]));
	event.currentTarget.parentElement.children[row * 3 + col].focus();
}
</script>

<style scoped lang="scss">
.chest-buttons {
	position: absolute;
	inset: 0;
	pointer-events: none;

	&__item {
		position: absolute;
		padding: 0;
		border: 0;
		background: none;
		pointer-events: none;
		outline: none;

		&:focus-visible {
			outline: 4px solid $gold;
			outline-offset: 2px;
			box-shadow: 0 0 24px rgba($gold, 0.45);
		}
	}
}
</style>
