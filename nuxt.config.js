const baseURL = process.env.NUXT_APP_BASE_URL || '/';

export default defineNuxtConfig({
	compatibilityDate: '2026-11-30',
	ssr: false,
	devtools: { enabled: false },
	telemetry: false,
	modules: ['@vueuse/nuxt'],
	css: [
		'@fontsource/alegreya-sc/500.css',
		'@fontsource/alegreya-sc/700.css',
		'@fontsource/alegreya-sans/400.css',
		'@fontsource/alegreya-sans/500.css',
		'~/assets/scss/main.scss',
	],
	app: {
		baseURL,
		head: {
			htmlAttrs: { lang: 'uk' },
			title: 'Скарбниця гнома — міні-гра',
			meta: [
				{ charset: 'utf-8' },
				{ name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
				{ name: 'theme-color', content: '#07090a' },
				{
					name: 'description',
					content: 'Міні-гра: гном-скарбник дає ключі, а ти відкриваєш сундуки й збираєш монети, самоцвіти та артефакти.',
				},
			],
			link: [{ rel: 'icon', type: 'image/svg+xml', href: 'favicon.svg' }],
			style: [{ innerHTML: 'html,body{background:#07090a}' }],
		},
	},
	vite: {
		css: {
			preprocessorOptions: {
				scss: {
					additionalData: '@use "~/assets/scss/helpers" as *;\n',
				},
			},
		},
		build: {
			assetsInlineLimit: 0,
		},
	},
	hooks: {
		'build:manifest': (manifest) => {
			Object.values(manifest).forEach((file) => {
				file.prefetch = false;
				file.preload = false;
			});
		},
	},
	devServer: {
		port: 5187,
	},
});
