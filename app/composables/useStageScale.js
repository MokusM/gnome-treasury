import { useMediaQuery, useWindowSize } from '@vueuse/core';
import { STAGE } from '~/constants/layout';

export function useStageScale() {
	const { width, height } = useWindowSize();
	const touch = useMediaQuery('(pointer: coarse)');

	const scale = computed(() => Math.min(width.value / STAGE.width, height.value / STAGE.height));

	const style = computed(() => {
		const left = (width.value - STAGE.width * scale.value) / 2;
		const top = (height.value - STAGE.height * scale.value) / 2;
		return {
			width: `${STAGE.width}px`,
			height: `${STAGE.height}px`,
			transform: `translate(${left}px, ${top}px) scale(${scale.value})`,
		};
	});

	const portrait = computed(() => touch.value && height.value > width.value * 1.1);

	return { scale, style, portrait };
}
