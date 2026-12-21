// Series catalogue. Add series/episodes here; see README.md.
export const LIBRARY = {
    series: [
        {
            id: 'doraemon',
            titleKey: 'series.doraemon.title',
            descriptionKey: 'seriesDescription',
            cover: 'covers/optimized/doraemon-800.svg',
            coverLarge: 'covers/optimized/doraemon-1280.svg',
            coverFallback: 'covers/doraemon.jpg',
            episodes: [
                {
                    id: 'ep01',
                    titleKey: 'series.doraemon.episode.ep01.title',
                    descriptionKey: 'series.doraemon.episode.ep01.description',
                    cover: 'covers/optimized/ep01-800.svg',
                    coverLarge: 'covers/optimized/ep01-1280.svg',
                    coverFallback: 'covers/ep01.jpg',
                    versions: {
                        original: {
                            nameKey: 'original',
                            icon: 'play',
                            id: 'ZYycK1Paq4M'
                        },
                        arabic: {
                            nameKey: 'arabicDub',
                            icon: 'volume',
                            id: 'B_Ha4vu-qc8'
                        },
                        japanese: {
                            nameKey: 'japaneseDub',
                            icon: 'language',
                            id: 'xYJpOiuPohQ'
                        }
                    }
                }
            ]
        }
    ]
};
