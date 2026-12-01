import { useTranslation } from 'react-i18next'
import LanguageSwitcher from './LanguageSwitcher'
import logo from '../assets/logo.png'
import { useVillageInfo } from '../hooks/useVillageInfo'
import { VILLAGE } from '../data/village'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const { t } = useTranslation()
  const { village, municipality, province } = useVillageInfo()

  return (
    <footer className="footer">
      <div className="footer__inner">
        <img
          src={logo}
          alt={t('navbar.brandAlt', { village })}
          className="footer__logo"
        />
        <p>
          {t('footer.copyright', {
            year: CURRENT_YEAR,
            village,
            municipality,
            province,
          })}
        </p>
        <p className="footer__muted">
          {t('footer.meta', {
            elevation: VILLAGE.elevation,
            postalCode: VILLAGE.postalCode,
          })}
        </p>
        <LanguageSwitcher className="footer__lang" />
      </div>
      <div className="footer__bottom">
        <p className="footer__acknowledgment">{t('footer.acknowledgment')}</p>
      </div>
    </footer>
  )
}
