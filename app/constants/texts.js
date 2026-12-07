import { LANGUAGE } from '~/utils/language';
import { META } from '~/constants/meta';

const TEXTS_BY_LANGUAGE = {
	uk: {
		...META.uk,
		logo: { small: 'Скарбниця', big: 'гнома' },
		loading: 'Відмикаємо скарбницю…',
		error: 'Скарбниця не відчинилася: браузер не зміг запустити гру. Оновіть сторінку або спробуйте інший браузер.',
		rotate: 'Поверніть телефон горизонтально — скарбниця не вміщується стоячи.',
		chests: {
			group: 'Скрині',
			label: (number) => `Скриня ${number} з 9`,
		},
		hint: {
			keys: 'Один ключ відкриває одну скриню. Оберіть будь-яку.',
			daily: 'Ключі скінчилися — заберіть щоденну порцію на панелі.',
			wait: (time) => `Нові ключі через ${time}`,
		},
		panel: {
			keys: 'Ключі',
			claim: 'Забрати 3 ключі',
			timer: 'Щоденні ключі через',
			shards: 'Уламки',
			coins: 'Монети',
			artifacts: 'Артефакти',
			notFound: 'Ще не знайдено',
		},
		result: {
			next: 'Далі',
			coins: { one: 'монета', few: 'монети', many: 'монет' },
			coinsGiven: { one: 'монету', few: 'монети', many: 'монет' },
			empty: 'Порожньо',
			coinsText: 'Монети вже в скарбничці.',
			gemsText: 'Самоцвіти лягли до інших.',
			duplicateText: (coins) => `Уже є в колекції — гном дав за нього ${coins}.`,
			artifactText: 'Новий артефакт у колекції!',
			newKeyText: 'Але три уламки склалися в новий ключ.',
			shardText: 'Лише пил і павутина. Зате є уламок ключа.',
		},
	},
	en: {
		...META.en,
		logo: { small: 'The Gnome’s', big: 'Treasury' },
		loading: 'Unlocking the treasury…',
		error: 'The treasury won’t open: your browser couldn’t start the game. Reload the page or try another browser.',
		rotate: 'Turn your phone sideways: the treasury doesn’t fit in portrait mode.',
		chests: {
			group: 'Chests',
			label: (number) => `Chest ${number} of 9`,
		},
		hint: {
			keys: 'One key opens one chest. Pick any one.',
			daily: 'Out of keys: claim your daily keys on the panel.',
			wait: (time) => `New keys in ${time}`,
		},
		panel: {
			keys: 'Keys',
			claim: 'Claim 3 keys',
			timer: 'Daily keys in',
			shards: 'Shards',
			coins: 'Coins',
			artifacts: 'Artifacts',
			notFound: 'Not found yet',
		},
		result: {
			next: 'Next',
			coins: { one: 'coin', other: 'coins' },
			coinsGiven: { one: 'coin', other: 'coins' },
			empty: 'Empty',
			coinsText: 'The coins are in your piggy bank.',
			gemsText: 'The gems join the rest of your stash.',
			duplicateText: (coins) => `Already in your collection, so the gnome gave you ${coins} for it.`,
			artifactText: 'A new artifact for the collection!',
			newKeyText: 'But three shards made a new key.',
			shardText: 'Only dust and cobwebs. But you found a key shard.',
		},
	},
};

export const TEXTS = TEXTS_BY_LANGUAGE[LANGUAGE];
