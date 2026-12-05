import { LANGUAGE } from './language';

const rules = new Intl.PluralRules(LANGUAGE);

export function plural(count, forms) {
	return forms[rules.select(count)];
}
