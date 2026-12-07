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

const SAVE_KEY = 'chest-save';
const SAVE_VERSION = 2;
const GEM_IDS = GEMS.map((gem) => gem.id);
const ARTIFACT_IDS = ARTIFACTS.map((artifact) => artifact.id);

function freshSave() {
	return {
		version: SAVE_VERSION,
		keys: START_KEYS,
		shards: 0,
		coins: 0,
		gems: Object.fromEntries(GEM_IDS.map((id) => [id, 0])),
		artifacts: [],
		lastDaily: Date.now(),
		pending: null,
	};
}

function isCount(value) {
	return Number.isSafeInteger(value) && value >= 0;
}

function countOr(value, fallback) {
	return isCount(value) ? value : fallback;
}

function nextMidnight(time) {
	const date = new Date(time);
	date.setHours(24, 0, 0, 0);
	return date.getTime();
}

function readLastDaily(value, fallback) {
	if (Number.isFinite(value)) return value;
	if (value === '') return 0;
	const parts = typeof value === 'string' ? value.split('-').map(Number) : [];
	if (parts.length === 3 && parts.every(Number.isInteger)) return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
	return fallback;
}

function coinsReward(amount) {
	return { kind: 'coins', icon: 'coins', amount };
}

function gemsReward(gem, amount) {
	return { kind: 'gems', icon: gem, gem, amount };
}

function artifactReward(artifact, duplicate) {
	return duplicate
		? { kind: 'artifact', icon: artifact, artifact, duplicate: true, amount: DUPLICATE_COINS }
		: { kind: 'artifact', icon: artifact, artifact, duplicate: false };
}

function emptyReward() {
	return { kind: 'empty', icon: 'key' };
}

function readReward(reward) {
	if (!reward || typeof reward !== 'object') return null;
	if (reward.kind === 'empty') return emptyReward();
	if (reward.kind === 'coins' && isCount(reward.amount)) return coinsReward(reward.amount);
	if (reward.kind === 'gems' && GEM_IDS.includes(reward.gem) && isCount(reward.amount)) return gemsReward(reward.gem, reward.amount);
	if (reward.kind === 'artifact' && ARTIFACT_IDS.includes(reward.artifact)) return artifactReward(reward.artifact, reward.duplicate === true);
	return null;
}

function readSave(raw) {
	const fresh = freshSave();
	let data;
	try {
		data = JSON.parse(raw);
	} catch {
		return fresh;
	}
	if (!data || typeof data !== 'object' || Array.isArray(data)) return fresh;

	const gems = data.gems && typeof data.gems === 'object' ? data.gems : {};
	const artifacts = Array.isArray(data.artifacts) ? data.artifacts : [];

	return {
		version: SAVE_VERSION,
		keys: countOr(data.keys, fresh.keys),
		shards: Math.min(SHARDS_PER_KEY - 1, countOr(data.shards, 0)),
		coins: countOr(data.coins, 0),
		gems: Object.fromEntries(GEM_IDS.map((id) => [id, countOr(gems[id], 0)])),
		artifacts: [...new Set(artifacts)].filter((id) => ARTIFACT_IDS.includes(id)),
		lastDaily: readLastDaily(data.lastDaily, fresh.lastDaily),
		pending: readReward(data.pending),
	};
}

function saveStorage() {
	try {
		return window.localStorage;
	} catch {
		return undefined;
	}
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
	const storage = saveStorage();

	if (import.meta.dev && storage && new URLSearchParams(location.search).has('reset')) {
		storage.removeItem(SAVE_KEY);
	}

	const save = useStorage(SAVE_KEY, freshSave, storage, {
		serializer: { read: readSave, write: JSON.stringify },
	});
	const now = useNow({ interval: 1000 });

	const dailyAt = computed(() => nextMidnight(save.value.lastDaily));

	const dailyReady = computed(() => now.value.getTime() >= dailyAt.value);

	const nextDaily = computed(() => {
		const left = Math.max(0, Math.floor((dailyAt.value - now.value.getTime()) / 1000));
		const hours = String(Math.floor(left / 3600)).padStart(2, '0');
		const minutes = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
		const seconds = String(left % 60).padStart(2, '0');
		return `${hours}:${minutes}:${seconds}`;
	});

	const collectionDone = computed(() => save.value.artifacts.length === ARTIFACTS.length);

	function claimDaily() {
		if (Date.now() < dailyAt.value) return false;
		save.value.keys += DAILY_KEYS;
		save.value.lastDaily = Date.now();
		return true;
	}

	function spendKey() {
		if (save.value.keys < 1) return false;
		save.value.keys -= 1;
		return true;
	}

	function roll(force) {
		const kind = ['empty', 'coins', 'gems', 'artifact'].includes(force) ? force : pickKind();

		if (kind === 'coins') return coinsReward(randomInt(COINS.min, COINS.max));

		if (kind === 'gems') return gemsReward(pick(GEM_IDS), randomInt(GEM_COUNT.min, GEM_COUNT.max));

		if (kind === 'artifact') {
			const missing = ARTIFACT_IDS.filter((id) => !save.value.artifacts.includes(id));
			if (!missing.length) return artifactReward(pick(ARTIFACT_IDS), true);
			return artifactReward(pick(missing), false);
		}

		return emptyReward();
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
		if (reward.kind === 'artifact' && !reward.duplicate && !state.artifacts.includes(reward.artifact)) state.artifacts.push(reward.artifact);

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
