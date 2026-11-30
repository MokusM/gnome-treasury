export function plural(count, one, few, many) {
	const tens = count % 100;
	const units = count % 10;
	if (tens > 10 && tens < 20) return many;
	if (units === 1) return one;
	if (units > 1 && units < 5) return few;
	return many;
}
