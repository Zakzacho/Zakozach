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
                    // One Japanese file, three versions: pure Japanese,
                    // Japanese + Arabic machine subtitles, Japanese +
                    // English subtitles. No complete dubs exist for all
                    // episodes (English dub lost, Arabic 50/52).
                    versions: {
                        japanese: {
                            nameKey: 'japaneseOriginal',
                            duration: 1309.9,
                            aspect: '4/3',
                            src: 'https://archive.org/download/doraemon-1979-0001-1786-ex-cs-2-1440x-1080-x-265-aac/Doraemon%20%281979%29%20-%200001%2B0002%2B0003%20%28EX-CS2%201440x1080%20x265%20AAC%29%20-%20ZR0.ia.mp4'
                        },
                        english: {
                            nameKey: 'englishSubtitled',
                            duration: 1309.9,
                            aspect: '4/3',
                            src: 'https://archive.org/download/doraemon-1979-0001-1786-ex-cs-2-1440x-1080-x-265-aac/Doraemon%20%281979%29%20-%200001%2B0002%2B0003%20%28EX-CS2%201440x1080%20x265%20AAC%29%20-%20ZR0.ia.mp4',
                            subtitle: { src: 'subtitles/doraemon/ep01.en.vtt', lang: 'en', label: 'English' }
                        },
                        arabic: {
                            nameKey: 'arabicMachineSubtitled',
                            duration: 1309.9,
                            aspect: '4/3',
                            src: 'https://archive.org/download/doraemon-1979-0001-1786-ex-cs-2-1440x-1080-x-265-aac/Doraemon%20%281979%29%20-%200001%2B0002%2B0003%20%28EX-CS2%201440x1080%20x265%20AAC%29%20-%20ZR0.ia.mp4',
                            subtitle: { src: 'subtitles/doraemon/ep01.ar.vtt', lang: 'ar', label: 'العربية (آلية)' }
                        }
                    }
                }
            ]
        }
    ]
};
