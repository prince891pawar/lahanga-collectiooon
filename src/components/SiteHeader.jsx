import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import WhatsAppLink from './WhatsAppLink.jsx'
import BrandLogo from './BrandLogo.jsx'

export default function SiteHeader({ t, lang, setLang }) {
  const [open, setOpen] = useState(false)
  const links = [
    { label: t.nav.home, to: '/' }, { label: t.nav.collection, to: '/collection' },
    { label: t.nav.how, to: '/#how' }, { label: t.nav.about, to: '/about' }, { label: t.nav.contact, to: '/contact' },
  ]
  const close = () => setOpen(false)
  return <>
    <div className="announcement">{t.announce}</div>
    <header className="site-header">
      <Link className="header-brand" to="/" onClick={close} aria-label={t.brand}><BrandLogo compactAtMobile /><span className="header-tagline">{lang === 'hi' ? t.brand : t.tagline}</span></Link>
      <button className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        {links.map((item) => item.to.includes('#') ? <a key={item.label} href={item.to} onClick={close}>{item.label}</a> : <NavLink key={item.label} to={item.to} onClick={close}>{item.label}</NavLink>)}
        <div className="nav-actions">
          <div className="language-switch" aria-label="Choose language">
            <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>EN</button><span>/</span>
            <button className={lang === 'hi' ? 'active' : ''} onClick={() => setLang('hi')} aria-pressed={lang === 'hi'}>हि</button>
          </div>
          <WhatsAppLink className="button button-small button-maroon" message={`Hello ${t.brand}, I would like to enquire about a lehenga.`}>{t.enquire}</WhatsAppLink>
        </div>
      </nav>
    </header>
  </>
}
