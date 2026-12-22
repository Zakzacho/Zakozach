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
    episodes: 36,
    blocks: BROADCAST_BLOCKS,
    epochMs: BROADCAST_EPOCH_MS,
    load: async () => ({ blocks: BROADCAST_BLOCKS, epochMs: BROADCAST_EPOCH_MS }),
  },
  {
    id: 'spies',
    main: false,
    logo: 'spies',
    titleKey: 'programmeSpies',
    episodes: 102,
    load: async () => {
      const m = await import('./spies-data.js');
      return { blocks: m.SPIES_BLOCKS, epochMs: m.SPIES_EPOCH_MS };
    },
  },
];

export const MAIN_PROGRAMME = PROGRAMMES[0];
