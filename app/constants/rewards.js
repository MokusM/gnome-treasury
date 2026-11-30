export const START_KEYS = 5;
export const DAILY_KEYS = 3;
export const SHARDS_PER_KEY = 3;
export const DUPLICATE_COINS = 100;

export const CHANCES = [
	{ kind: 'empty', weight: 30 },
	{ kind: 'coins', weight: 40 },
	{ kind: 'gems', weight: 20 },
	{ kind: 'artifact', weight: 10 },
];

export const COINS = { min: 10, max: 50 };
export const GEM_COUNT = { min: 1, max: 3 };

export const GEMS = [
	{ id: 'emerald', name: 'Смарагд', many: 'Смарагди' },
	{ id: 'ruby', name: 'Рубін', many: 'Рубіни' },
	{ id: 'sapphire', name: 'Сапфір', many: 'Сапфіри' },
];

export const ARTIFACTS = [
	{ id: 'crown', name: 'Корона підгірного короля' },
	{ id: 'amulet', name: 'Бурштиновий амулет' },
	{ id: 'goblet', name: 'Кубок із самоцвітами' },
	{ id: 'ring', name: 'Перстень з рубіном' },
	{ id: 'dagger', name: 'Церемоніальний кинджал' },
	{ id: 'stone', name: 'Камінь з вузлом' },
];
