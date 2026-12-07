import { LANGUAGE } from '~/utils/language';

const PHRASES_BY_LANGUAGE = {
	uk: {
		hello: 'Вітаю в моїй скарбниці! Маєш ключ — обирай скриню, яка до вподоби.',
		idle: [
			'Котрий з них? Я й сам уже не пам’ятаю, де що сховав.',
			'Не поспішай. Прислухайся — котрийсь та й дзенькне.',
			'У третьому ряду щось шаруділо вночі. Або то був троль.',
		],
		pick: ['О, цей! Сміливий вибір…', 'Тримайся, зараз грюкне!', 'Ну-бо, ну-бо…'],
		coins: 'Дзвенить! Гарна жменя монет.',
		gems: 'Самоцвіти! Око радіє.',
		artifact: 'Оце знахідка! Справжній артефакт для колекції.',
		duplicate: 'Такий у тебе вже є — візьми монетами.',
		empty: 'Порожньо… Троль знову тут похазяйнував.',
		shardKey: 'Три уламки — і новий ключ! Я ж казав, не все втрачено.',
		daily: 'Тримай три ключі. Не розгуби!',
		needDaily: 'Ключі скінчилися. Забери щоденну порцію на панелі.',
		noKeys: 'На сьогодні все. Приходь завтра — підготую нові ключі.',
		collection: 'Уся колекція зібрана! Ти найкращий шукач скарбів у цих горах.',
	},
	en: {
		hello: 'Welcome to my treasury! Got a key? Pick any chest you like.',
		idle: [
			'Which one? Even I can’t remember what I hid where.',
			'Take your time. Listen closely, one of them is bound to jingle.',
			'Something rustled in the third row last night. Or was that the troll?',
		],
		pick: ['Ooh, that one! A bold choice…', 'Brace yourself, here comes the bang!', 'Come on, come on…'],
		coins: 'Clink! A nice handful of coins.',
		gems: 'Gems! A sight for sore eyes.',
		artifact: 'What a find! A real artifact for the collection.',
		duplicate: 'You already have this one, so take coins for it.',
		empty: 'Empty… The troll has been helping himself again.',
		shardKey: 'Three shards make a new key! Told you all was not lost.',
		daily: 'Here are three keys. Don’t lose them!',
		needDaily: 'Out of keys. Claim your daily keys on the panel.',
		noKeys: 'That’s all for today. Come back tomorrow, I’ll have new keys ready.',
		collection: 'The whole collection is yours! You’re the best treasure hunter in these mountains.',
	},
};

export const PHRASES = PHRASES_BY_LANGUAGE[LANGUAGE];
