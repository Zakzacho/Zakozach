// Series catalogue. Add series/episodes here; see README.md.
import { DORAEMON_EPISODES } from './doraemon-episodes.js';
import { POKEMON_SEASONS, POKEMON_EPISODE_COUNT, loadPokemonSeason } from './pokemon.js';

export const LIBRARY = {
    series: [
        {
            id: 'doraemon',
            titleKey: 'series.doraemon.title',
            descriptionKey: 'seriesDescription',
            cover: 'covers/optimized/doraemon-800.svg',
            coverLarge: 'covers/optimized/doraemon-1280.svg',
            coverFallback: 'covers/doraemon.jpg',
            episodes: DORAEMON_EPISODES
        },
        {
            // Seasoned series: episodes load lazily per season
            // (src/data/pokemon.js); `episodes` holds the currently
            // loaded season so the unified player path is unchanged.
            id: 'pokemon',
            titleKey: 'series.pokemon.title',
            descriptionKey: 'series.pokemon.description',
            cover: 'covers/optimized/pokemon-800.svg',
            coverLarge: 'covers/optimized/pokemon-1280.svg',
            coverFallback: 'covers/optimized/pokemon-800.svg',
            searchText: 'pokemon pokémon بوكيمون ポケモン',
            seasons: POKEMON_SEASONS,
            loadSeason: loadPokemonSeason,
            episodeCount: POKEMON_EPISODE_COUNT,
            versionCount: 3,
            episodes: []
        }
    ]
};
