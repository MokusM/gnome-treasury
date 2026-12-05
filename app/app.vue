<template>
	<GameScreen />
</template>

<script setup>
import { TEXTS } from '~/constants/texts';
import { LANGUAGE } from '~/utils/language';

useHead({
	htmlAttrs: { lang: LANGUAGE },
	title: TEXTS.title,
	meta: [{ name: 'description', content: TEXTS.description }],
});
</script>
