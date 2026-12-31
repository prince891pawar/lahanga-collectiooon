import { lazy, Suspense, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import SiteHeader from './components/SiteHeader.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import WhatsAppLink from './components/WhatsAppLink.jsx'
import Home from './pages/Home.jsx'
import { AboutPage, CollectionPage, ContactPage, NotReady, ProductPage } from './pages/PlaceholderPage.jsx'
import { ProtectedAdmin } from './components/AdminRoute.jsx'
import { AdminAuthProvider } from './contexts/AdminAuthContext.jsx'
import { translations } from './locales/translations.js'

const AdminLoginPage = lazy(() => import('./pages/AdminPages.jsx').then((module) => ({ default: module.AdminLoginPage })))
const AdminDashboardPage = lazy(() => import('./pages/AdminPages.jsx').then((module) => ({ default: module.AdminDashboardPage })))
const AdminProductFormPage = lazy(() => import('./pages/AdminPages.jsx').then((module) => ({ default: module.AdminProductFormPage })))
const AdminProductsPage = lazy(() => import('./pages/AdminPages.jsx').then((module) => ({ default: module.AdminProductsPage })))
const AdminBookingCreatePage = lazy(() => import('./pages/AdminBookingPages.jsx').then((module) => ({ default: module.AdminBookingCreatePage })))
const AdminBookingDetailPage = lazy(() => import('./pages/AdminBookingPages.jsx').then((module) => ({ default: module.AdminBookingDetailPage })))
const AdminBookingsPage = lazy(() => import('./pages/AdminBookingPages.jsx').then((module) => ({ default: module.AdminBookingsPage })))

export default function App() {
  const [lang, setLangState] = useState(() => localStorage.getItem('lahanga-language') === 'hi' ? 'hi' : 'en')
  const setLang = (next) => { localStorage.setItem('lahanga-language', next); setLangState(next) }
  const t = translations[lang]
  const location = useLocation()
  const adminArea = location.pathname.startsWith('/admin')
  useEffect(() => { document.documentElement.lang = lang === 'hi' ? 'hi' : 'en' }, [lang])
  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.content = adminArea ? 'noindex,nofollow' : 'index,follow'
  }, [adminArea])
  return <AdminAuthProvider>{!adminArea && <SiteHeader t={t} lang={lang} setLang={setLang} />}<Suspense fallback={<main className="admin-message" role="status">Loading page…</main>}><Routes>
    <Route path="/" element={<Home t={t} lang={lang} />} />
    <Route path="/collection" element={<CollectionPage t={t} lang={lang} />} />
    <Route path="/collection/:slug" element={<ProductPage t={t} lang={lang} />} />
    <Route path="/about" element={<AboutPage t={t} />} />
    <Route path="/contact" element={<ContactPage t={t} />} />
    <Route path="/admin/login" element={<AdminLoginPage t={t} />} />
    <Route path="/admin/dashboard" element={<ProtectedAdmin t={t}><AdminDashboardPage t={t} lang={lang} setLang={setLang} /></ProtectedAdmin>} />
    <Route path="/admin/products" element={<ProtectedAdmin t={t}><AdminProductsPage t={t} lang={lang} setLang={setLang} /></ProtectedAdmin>} />
    <Route path="/admin/products/new" element={<ProtectedAdmin t={t}><AdminProductFormPage t={t} lang={lang} setLang={setLang} /></ProtectedAdmin>} />
    <Route path="/admin/products/:id/edit" element={<ProtectedAdmin t={t}><AdminProductFormPage t={t} lang={lang} setLang={setLang} edit /></ProtectedAdmin>} />
    <Route path="/admin/bookings" element={<ProtectedAdmin t={t}><AdminBookingsPage t={t} lang={lang} setLang={setLang} /></ProtectedAdmin>} />
    <Route path="/admin/bookings/new" element={<ProtectedAdmin t={t}><AdminBookingCreatePage t={t} lang={lang} setLang={setLang} /></ProtectedAdmin>} />
    <Route path="/admin/bookings/:id" element={<ProtectedAdmin t={t}><AdminBookingDetailPage t={t} lang={lang} setLang={setLang} /></ProtectedAdmin>} />
    <Route path="/rental-policy" element={<NotReady t={t} />} />
    <Route path="/privacy" element={<NotReady t={t} />} />
    <Route path="*" element={<NotReady t={t} />} />
  </Routes></Suspense>{!adminArea && <><SiteFooter t={t} /><WhatsAppLink className="floating-whatsapp" floating message={`Hello ${t.brand}, I would like to enquire about lehenga rental.`} /></>}</AdminAuthProvider>
}
