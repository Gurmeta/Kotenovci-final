import { useTranslation } from 'react-i18next'
import { VILLAGE, SANCTUARY } from '../data/village'

/**
 * Village facts surfaced through i18n with a static fallback.
 * One source of truth for the bits every page needs: the village
 * name, municipality, province and the sanctuary name.
 */
export function useVillageInfo() {
  const { t } = useTranslation()
  return {
    village: t('common.villageName', { defaultValue: VILLAGE.name }),
    municipality: t('common.municipality', {
      defaultValue: VILLAGE.municipality,
    }),
    province: t('common.province', { defaultValue: VILLAGE.province }),
    sanctuaryName: t('common.sanctuaryName', {
      defaultValue: SANCTUARY.name,
    }),
  }
}
