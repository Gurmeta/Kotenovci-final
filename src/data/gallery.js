import staraPlaninaImg from '../assets/images/kotenovci_stara_planina_1796146602691.jpg'
import fortressImg from '../assets/images/kotenovci_fortress_sanctuary_1796146602910.jpg'
import beechForestImg from '../assets/images/kotenovci_beech_forest_1796146603197.jpg'
import villageStreetImg from '../assets/images/kotenovci_village_street_1796146604049.jpg'
import villageChurchImg from '../assets/images/kotenovci_village_church_1796146604765.jpg'
import zlatitsaSunsetImg from '../assets/images/kotenovci_zlatitsa_sunset_1796146604687.jpg'

// One entry per caption in `gallery.photos` (src/i18n/locales/*.json), same order.
// Imported directly so Vite bundles and resolves paths cleanly under any GitHub Pages base path.
export const GALLERY = [
  { id: 'stara-planina', src: staraPlaninaImg, category: 'nature' },
  { id: 'fortress', src: fortressImg, category: 'heritage' },
  { id: 'beech-forest', src: beechForestImg, category: 'nature' },
  { id: 'village-street', src: villageStreetImg, category: 'heritage' },
  { id: 'village-church', src: villageChurchImg, category: 'heritage' },
  { id: 'zlatitsa-sunset', src: zlatitsaSunsetImg, category: 'nature' },
]
