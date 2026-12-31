import { Link } from 'react-router-dom'
import { LockKeyhole, MapPin } from 'lucide-react'
import WhatsAppLink from './WhatsAppLink.jsx'
import BrandLogo from './BrandLogo.jsx'

const businessAddress = import.meta.env.VITE_SHOP_ADDRESS
const openingHours = import.meta.env.VITE_OPENING_HOURS
const businessPhone = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '')

export default function SiteFooter({ t }) {
  return <footer className="site-footer"><div className="section-wrap footer-main"><div className="footer-brand"><Link className="footer-logo" to="/" aria-label={t.brand}><BrandLogo /></Link><p>{t.tagline}</p><div className="footer-place"><MapPin size={15} />{t.location}</div></div><div className="footer-links"><p className="eyebrow">{t.footerExplore}</p><Link to="/">{t.nav.home}</Link><Link to="/collection">{t.nav.collection}</Link><Link to="/#how">{t.nav.how}</Link><Link to="/about">{t.nav.about}</Link></div><div className="footer-links"><p className="eyebrow">{t.footerSayHello}</p><Link to="/contact">{t.nav.contact}</Link>{businessPhone && <p>+{businessPhone}</p>}{businessAddress && <p>{businessAddress}</p>}{openingHours && <p>{openingHours}</p>}<WhatsAppLink className="footer-whatsapp" message={`Hello Neha Lehenga Collection, I would like to enquire about lehenga rental.`}>{t.enquire}</WhatsAppLink></div><div className="footer-links"><p className="eyebrow">{t.footerInfo}</p>{['Bridal Lehenga','Engagement Lehenga','Reception Lehenga','Party Wear Lehenga'].map((category) => <Link key={category} to={`/collection?category=${encodeURIComponent(category)}`}>{t.categoryNames[category]}</Link>)}<Link to="/rental-policy">{t.footerPolicy}</Link><Link to="/privacy">{t.privacy}</Link></div></div><div className="section-wrap footer-bottom"><span>© {new Date().getFullYear()} {t.brand}</span><span>{t.tagline}</span><Link className="footer-admin-login" to="/admin/login"><LockKeyhole size={13} aria-hidden="true" />{t.footerAdminLogin}</Link></div></footer>
}
