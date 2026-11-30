const files = import.meta.glob('~/assets/img/*.webp', { eager: true, query: '?url', import: 'default' });

const art = Object.fromEntries(
	Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]),
);

export function useArt() {
	return art;
}
