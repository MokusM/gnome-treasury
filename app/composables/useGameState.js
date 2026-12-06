import { useStorage, useNow } from '@vueuse/core';
import {
	ARTIFACTS,
	CHANCES,
	COINS,
	DAILY_KEYS,
	DUPLICATE_COINS,
	GEM_COUNT,
	GEMS,
	SHARDS_PER_KEY,
	START_KEYS,
} from '~/constants/rewards';

function freshSave() {
	return {
		keys: START_KEYS,
		shards: 0,
		coins: 0,
		gems: { emerald: 0, ruby: 0, sapphire: 0 },
		artifacts: [],
		lastDaily: '',
		opened: 0,
		pending: null,
	};
}

function dayKey(date) {
	return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function randomInt(min, max) {
	return min + Math.floor(Math.random() * (max - min + 1));
}

function pick(list) {
	return list[Math.floor(Math.random() * list.length)];
}

function pickKind() {
	const total = CHANCES.reduce((sum, item) => sum + item.weight, 0);
	let roll = Math.random() * total;
	for (const item of CHANCES) {
		roll -= item.weight;
		if (roll < 0) return item.kind;
	}
	return CHANCES[0].kind;
}

export function useGameState() {
	if (new URLSearchParams(location.search).has('reset')) {
		localStorage.removeItem('chest-save');
	}

	const save = useStorage('chest-save', freshSave(), localStorage, { mergeDefaults: true });
	const now = useNow({ interval: 1000 });

	const dailyReady = computed(() => save.value.lastDaily !== dayKey(now.value));

	const nextDaily = computed(() => {
		const midnight = new Date(now.value);
		midnight.setHours(24, 0, 0, 0);
		const left = Math.max(0, Math.floor((midnight - now.value) / 1000));
		const hours = String(Math.floor(left / 3600)).padStart(2, '0');
		const minutes = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
		const seconds = String(left % 60).padStart(2, '0');
		return `${hours}:${minutes}:${seconds}`;
	});

	const collectionDone = computed(() => save.value.artifacts.length === ARTIFACTS.length);

	function claimDaily() {
		if (!dailyReady.value) return false;
		save.value.keys += DAILY_KEYS;
		save.value.lastDaily = dayKey(new Date());
		return true;
	}

	function spendKey() {
		if (save.value.keys < 1) return false;
		save.value.keys -= 1;
		save.value.opened += 1;
		return true;
	}

	function roll(force) {
		const kind = ['empty', 'coins', 'gems', 'artifact'].includes(force) ? force : pickKind();

		if (kind === 'coins') {
			return { kind, icon: 'coins', amount: randomInt(COINS.min, COINS.max) };
		}

		if (kind === 'gems') {
			const gem = pick(GEMS);
			return { kind, icon: gem.id, gem: gem.id, amount: randomInt(GEM_COUNT.min, GEM_COUNT.max) };
		}

		if (kind === 'artifact') {
			const missing = ARTIFACTS.filter((item) => !save.value.artifacts.includes(item.id));
			if (!missing.length) {
				const artifact = pick(ARTIFACTS);
				return { kind, icon: artifact.id, artifact: artifact.id, duplicate: true, amount: DUPLICATE_COINS };
			}
			const artifact = pick(missing);
			return { kind, icon: artifact.id, artifact: artifact.id, duplicate: false };
		}

		return { kind: 'empty', icon: 'key' };
	}

	function hold(reward) {
		save.value.pending = reward;
	}

	function apply(reward) {
		const state = save.value;
		let newKey = false;
		state.pending = null;

		if (reward.kind === 'coins') state.coins += reward.amount;
		if (reward.kind === 'gems') state.gems[reward.gem] += reward.amount;
		if (reward.kind === 'artifact' && reward.duplicate) state.coins += reward.amount;
		if (reward.kind === 'artifact' && !reward.duplicate) state.artifacts.push(reward.artifact);

		if (reward.kind === 'empty') {
			state.shards += 1;
			if (state.shards >= SHARDS_PER_KEY) {
				state.shards = 0;
				state.keys += 1;
				newKey = true;
			}
		}

		return { newKey };
	}

	if (save.value.pending) apply(save.value.pending);

	return { save, dailyReady, nextDaily, collectionDone, claimDaily, spendKey, roll, hold, apply };
}
