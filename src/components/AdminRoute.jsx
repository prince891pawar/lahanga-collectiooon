import { Link, Navigate } from 'react-router-dom'
import { LoaderCircle, ShieldAlert } from 'lucide-react'
import { useAdminAuth } from '../contexts/AdminAuthContext.jsx'
import { supabase } from '../lib/supabase.js'
import BrandLogo from './BrandLogo.jsx'

export function ProtectedAdmin({ children, t }) {
  const { user, isAdmin, loading, authorizationError, supabaseConfigured } = useAdminAuth()
  if (loading) return <main className="admin-message"><LoaderCircle className="spin" size={25} /><p>{t.admin.checkingAccess}</p></main>
  if (!supabaseConfigured) return <ConfigurationMessage t={t} />
  if (!user) return <Navigate to="/admin/login" replace />
  if (authorizationError) return <main className="admin-message"><ShieldAlert size={27} /><h1>{t.admin.accessCheckFailed}</h1><p>{t.admin.accessCheckHint}</p><p className="admin-error-detail">{authorizationError}</p><AdminLogoutButton t={t} /></main>
  if (!isAdmin) return <main className="admin-message"><ShieldAlert size={27} /><h1>{t.admin.notAuthorized}</h1><p>{t.admin.notAuthorizedHint}</p><AdminLogoutButton t={t} /></main>
  return children
}

export function ConfigurationMessage({ t }) {
  return <main className="admin-message"><ShieldAlert size={27} /><h1>{t.admin.setupRequired}</h1><p>{t.admin.setupHint}</p><p><code>VITE_SUPABASE_URL</code> + <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> ({t.admin.legacyAnon})</p><Link className="button button-outline" to="/">{t.backHome}</Link></main>
}

export function AdminLogoutButton({ t, className = 'button button-outline' }) {
  const handleLogout = async () => { if (supabase) await supabase.auth.signOut() }
  return <button className={className} type="button" onClick={handleLogout}>{t.admin.logout}</button>
}

export function AdminLayout({ children, t, lang, setLang }) {
  return <div className="admin-shell"><header className="admin-topbar"><Link className="admin-brand-logo" to="/admin/dashboard" aria-label={t.brand}><BrandLogo /></Link><nav aria-label={t.admin.navigation}><Link to="/admin/dashboard">{t.admin.dashboard}</Link><Link to="/admin/products">{t.admin.manageCollection}</Link><Link to="/admin/products/new">{t.admin.addProduct}</Link><Link to="/admin/bookings">{lang === 'hi' ? 'बुकिंग' : 'Bookings'}</Link><Link to="/admin/bookings/new">{lang === 'hi' ? 'बुकिंग बनाएँ' : 'Create Booking'}</Link></nav><div className="admin-top-actions"><div className="language-switch"><button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>EN</button><span>/</span><button className={lang === 'hi' ? 'active' : ''} onClick={() => setLang('hi')} aria-pressed={lang === 'hi'}>हि</button></div><AdminLogoutButton t={t} className="admin-logout" /></div></header><div className="admin-content">{children}</div></div>
}
