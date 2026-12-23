// Series catalogue. Add series/episodes here; see README.md.
import { DORAEMON_EPISODES } from './doraemon-episodes.js';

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
        }
    ]
};
