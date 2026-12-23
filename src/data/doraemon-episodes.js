// عبقور range: 52 Arabic episodes = first 156 Japanese segments,
// grouped 3 per episode as grouped in the Archive item itself.
// Audit 2026-12-23: 51/52 groups present (episode 4 = segments
// 10-12 absent from this item; segments 10+11 added separately
// below as an explicitly incomplete episode, segment 12 missing
// everywhere; segment 135 skipped, episode 45 = 133+134+136;
// episode 52 = 155+156+157). English subtitles exist for every
// present group (SUB.zip); Arabic subtitles are machine-generated
// from the English timings and labelled as such.
// [episode, segment group, duration seconds]
const GROUPS = [
    [1, '0001+0002+0003', 1309.91],
    [2, '0004+0005+0006', 1309.95],
    [3, '0007+0008+0009', 1309.95],
    [5, '0013+0014+0015', 1309.95],
    [6, '0016+0017+0018', 1309.95],
    [7, '0019+0020+0021', 1309.95],
    [8, '0022+0023+0024', 1309.95],
    [9, '0025+0026+0027', 1309.91],
    [10, '0028+0029+0030', 1309.95],
    [11, '0031+0032+0033', 1309.91],
    [12, '0034+0035+0036', 1309.91],
    [13, '0037+0038+0039', 1309.95],
    [14, '0040+0041+0042', 1309.91],
    [15, '0043+0044+0045', 1309.95],
    [16, '0046+0047+0048', 1309.91],
    [17, '0049+0050+0051', 1309.95],
    [18, '0052+0053+0054', 1309.95],
    [19, '0055+0056+0057', 1309.95],
    [20, '0058+0059+0060', 1309.91],
    [21, '0061+0062+0063', 1309.91],
    [22, '0064+0065+0066', 1309.95],
    [23, '0067+0068+0069', 1309.88],
    [24, '0070+0071+0072', 1309.93],
    [25, '0073+0074+0075', 1309.97],
    [26, '0076+0077+0078', 1309.89],
    [27, '0079+0080+0081', 1309.93],
    [28, '0082+0083+0084', 1309.93],
    [29, '0085+0086+0087', 1309.99],
    [30, '0088+0089+0090', 1309.89],
    [31, '0091+0092+0093', 1309.89],
    [32, '0094+0095+0096', 1309.95],
    [33, '0097+0098+0099', 1309.95],
    [34, '0100+0101+0102', 1315.03],
    [35, '0103+0104+0105', 1309.95],
    [36, '0106+0107+0108', 1309.95],
    [37, '0109+0110+0111', 1309.95],
    [38, '0112+0113+0114', 1309.93],
    [39, '0115+0116+0117', 1309.93],
    [40, '0118+0119+0120', 1309.95],
    [41, '0121+0122+0123', 1309.95],
    [42, '0124+0125+0126', 1309.91],
    [43, '0127+0128+0129', 1309.91],
    [44, '0130+0131+0132', 1309.91],
    [45, '0133+0134+0136', 1309.91],
    [46, '0137+0138+0139', 1309.91],
    [47, '0140+0141+0142', 1309.91],
    [48, '0143+0144+0145', 1309.95],
    [49, '0146+0147+0148', 1309.95],
    [50, '0149+0150+0151', 1309.95],
    [51, '0152+0153+0154', 1309.95],
    [52, '0155+0156+0157', 1309.95]
];

const ITEM = 'https://archive.org/download/doraemon-1979-0001-1786-ex-cs-2-1440x-1080-x-265-aac';

export const DORAEMON_EPISODES = GROUPS.map(([ep, group, duration]) => {
    const id = `ep${String(ep).padStart(2, '0')}`;
    const src = `${ITEM}/${encodeURIComponent(`Doraemon (1979) - ${group} (EX-CS2 1440x1080 x265 AAC) - ZR0.ia.mp4`)}`;
    const base = { duration, aspect: '4/3', src };
    return {
        id,
        n: ep,
        segments: group.split('+').map(Number),
        ...(ep === 1 ? {
            titleKey: 'series.doraemon.episode.ep01.title',
            descriptionKey: 'series.doraemon.episode.ep01.description',
        } : {}),
        cover: 'covers/optimized/ep01-800.svg',
        coverLarge: 'covers/optimized/ep01-1280.svg',
        coverFallback: 'covers/ep01.jpg',
        // One Japanese file, three versions: pure Japanese,
        // Japanese + Arabic machine subtitles, Japanese +
        // English subtitles.
        versions: {
            japanese: { nameKey: 'japaneseOriginal', ...base },
            english: {
                nameKey: 'englishSubtitled', ...base,
                subtitle: { src: `subtitles/doraemon/${id}.en.vtt`, lang: 'en', label: 'English' },
            },
            arabic: {
                nameKey: 'arabicMachineSubtitled', ...base,
                subtitle: { src: `subtitles/doraemon/${id}.ar.vtt`, lang: 'ar', label: 'العربية (آلية)' },
            },
        },
    };
});

// Episode 4 is incomplete: only segments 10 (Lucky Gun) and 11
// (The Cursing Camera) survive in Japanese with English subtitles
// (image-based DVD subtitles, OCR-extracted); segment 12
// (The Wolf Family) is absent from every Archive source. The two
// segment files play sequentially as one episode; subtitle files
// carry combined timings across both parts.
const EP04_ITEM = 'https://archive.org/download/doraemon-1979-tv-001-192-seasonal-specials-x-264-aac';
const ep04Base = {
    duration: 782.79,
    aspect: '4/3',
    playlist: [
        { src: `${EP04_ITEM}/${encodeURIComponent('Doraemon - 010 [AVC].mp4')}`, duration: 391.58 },
        { src: `${EP04_ITEM}/${encodeURIComponent('Doraemon - 011 [AVC].mp4')}`, duration: 391.21 },
    ],
};
DORAEMON_EPISODES.push({
    id: 'ep04',
    n: 4,
    segments: [10, 11],
    incomplete: true,
    cover: 'covers/optimized/ep01-800.svg',
    coverLarge: 'covers/optimized/ep01-1280.svg',
    coverFallback: 'covers/ep01.jpg',
    versions: {
        japanese: { nameKey: 'japaneseOriginal', ...ep04Base },
        english: {
            nameKey: 'englishSubtitled', ...ep04Base,
            subtitle: { src: 'subtitles/doraemon/ep04.en.vtt', lang: 'en', label: 'English' },
        },
        arabic: {
            nameKey: 'arabicMachineSubtitled', ...ep04Base,
            subtitle: { src: 'subtitles/doraemon/ep04.ar.vtt', lang: 'ar', label: 'العربية (آلية)' },
        },
    },
});
DORAEMON_EPISODES.sort((a, b) => a.n - b.n);
