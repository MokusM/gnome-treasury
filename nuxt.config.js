import { META } from './app/constants/meta.js';

const baseURL = process.env.NUXT_APP_BASE_URL || '/';
const siteUrl = 'https://mokusm.github.io/gnome-treasury/';
const { title, description } = META.uk;
const englishHead = [
	"if (new URLSearchParams(location.search).get('lang') === 'en') {",
	"document.documentElement.lang = 'en';",
	`document.title = ${JSON.stringify(META.en.title)};`,
	`document.querySelector('meta[name="description"]').content = ${JSON.stringify(META.en.description)};`,
	'}',
].join(' ');

export default defineNuxtConfig({
	compatibilityDate: '2026-11-30',
	ssr: false,
	devtools: { enabled: false },
	telemetry: false,
	modules: ['@vueuse/nuxt', '@nuxt/eslint'],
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
			title,
			meta: [
				{ charset: 'utf-8' },
				{ name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
				{ name: 'theme-color', content: '#07090a' },
				{ name: 'description', content: description },
				{ property: 'og:type', content: 'website' },
				{ property: 'og:url', content: siteUrl },
				{ property: 'og:title', content: title },
				{ property: 'og:description', content: description },
				{ property: 'og:image', content: `${siteUrl}og.jpg` },
				{ property: 'og:image:width', content: '1200' },
				{ property: 'og:image:height', content: '630' },
				{ name: 'twitter:card', content: 'summary_large_image' },
			],
			link: [{ rel: 'icon', type: 'image/svg+xml', href: 'favicon.svg' }],
			style: [{ innerHTML: 'html,body{background:#07090a}' }],
			script: [{ innerHTML: englishHead, tagPosition: 'bodyOpen' }],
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
