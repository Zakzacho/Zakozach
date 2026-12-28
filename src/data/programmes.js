// Broadcast programmes registry. Each programme is its own TV channel:
// ordered episodes first-to-last, its own live clock (epoch), title in
// four languages and a miniature logo. «رسوم كلاسيكية» is the main
// programme — the broadcast always opens on it. Episode data loads
// lazily per programme so other routes stay light. To add a programme:
// add an entry here + its data module, nothing else.
import { BROADCAST_BLOCKS, BROADCAST_EPOCH_MS } from './broadcast-data.js';

export const PROGRAMMES = [
  {
    id: 'classic',
    main: true,
    logo: 'house',
    titleKey: 'programmeClassic',
    episodes: BROADCAST_BLOCKS.length,
    blocks: BROADCAST_BLOCKS,
    epochMs: BROADCAST_EPOCH_MS,
    load: async () => ({ blocks: BROADCAST_BLOCKS, epochMs: BROADCAST_EPOCH_MS }),
  },
  {
    id: 'spies',
    main: false,
    logo: 'spies',
    titleKey: 'programmeSpies',
    // 156: seasons 1-6 complete (128 Arabic-dubbed + 28 original
    // English) — load() re-syncs this count from the real block
    // list for the menu.
    episodes: 156,
    load: async () => {
      const m = await import('./spies-data.js');
      PROGRAMMES[1].episodes = m.SPIES_BLOCKS.length;
      return { blocks: m.SPIES_BLOCKS, epochMs: m.SPIES_EPOCH_MS };
    },
  },
  {
    id: 'ppg',
    main: false,
    logo: 'ppg',
    titleKey: 'programmePpg',
    // 80: Arabic-dub eps 1-23 + original English S2E11-S6E13 and
    // the two specials — load() re-syncs from the real list.
    episodes: 80,
    load: async () => {
      const m = await import('./ppg-data.js');
      PROGRAMMES[2].episodes = m.PPG_BLOCKS.length;
      return { blocks: m.PPG_BLOCKS, epochMs: m.PPG_EPOCH_MS };
    },
  },
  { id: 'angelo', main: false, logo: 'angelo', titleKey: 'programmeAngelo', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'titans', main: false, logo: 'titans', titleKey: 'programmeTitans', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'dcgirls', main: false, logo: 'dcgirls', titleKey: 'programmeDcGirls', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'unikitty', main: false, logo: 'unikitty', titleKey: 'programmeUnikitty', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'hero108', main: false, logo: 'hero108', titleKey: 'programmeHero108', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'xiaolin', main: false, logo: 'xiaolin', titleKey: 'programmeXiaolin', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'kim', main: false, logo: 'kim', titleKey: 'programmeKim', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'pony', main: false, logo: 'pony', titleKey: 'programmePony', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
  { id: 'yinyang', main: false, logo: 'yinyang', titleKey: 'programmeYinYang', episodes: 0, soon: true,
    load: async () => ({ blocks: [], epochMs: BROADCAST_EPOCH_MS }) },
];

export const MAIN_PROGRAMME = PROGRAMMES[0];
