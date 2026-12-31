import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from 'lucide-react'
import { useCatalog } from '../hooks/useCatalog.js'
import { filterProducts } from '../lib/productFilters.js'
import ProductCard from '../components/ProductCard.jsx'
import { formatRentalPrice, productEnquiryMessage } from '../lib/productMessages.js'
import PlaceholderArt from '../components/PlaceholderArt.jsx'
import WhatsAppLink from '../components/WhatsAppLink.jsx'
import { buildWhatsAppUrl } from '../lib/whatsapp.js'
import { paginateItems } from '../lib/pagination.js'

const businessAddress = import.meta.env.VITE_SHOP_ADDRESS
const openingHours = import.meta.env.VITE_OPENING_HOURS
const businessPhone = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '')
const pricePresets = [1500, 2000, 2500, 3000]
const categories = ['Bridal Lehenga', 'Engagement Lehenga', 'Reception Lehenga', 'Party Wear Lehenga']

export function CollectionPage({ t, lang = 'en' }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, loading, error, reload } = useCatalog()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const categoryParam = searchParams.get('category') || ''
  const [query, setQuery] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [availability, setAvailability] = useState('all')
  const [sort, setSort] = useState('featured')
  const [page, setPage] = useState(1)
  const pageSize = 24
  const sizes = [...new Set(products.flatMap((product) => product.size.split('·')[0].replace(/[–—]/g, '-').split(/\s*-\s*/).map((item) => item.trim()).filter(Boolean)))].sort()
  const colors = [...new Set(products.map((product) => product.color).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const priceLimits = [...new Set([...pricePresets, ...products.map((product) => product.rentalPrice)])].sort((a, b) => a - b)
  const visibleProducts = useMemo(() => filterProducts(products, { query, category: categoryParam, color, maxPrice, size, availability, sort }, t.categoryNames), [products, query, categoryParam, color, maxPrice, size, availability, sort, t.categoryNames])
  const { page: safePage, pageCount, items: pageProducts } = paginateItems(visibleProducts, page, pageSize)
  const pageText = lang === 'hi' ? '\u092a\u0943\u0937\u094d\u0920' : 'Page'
  const ofText = lang === 'hi' ? '/' : 'of'
  const previousText = lang === 'hi' ? '\u092a\u093f\u091b\u0932\u093e' : 'Previous'
  const nextText = lang === 'hi' ? '\u0905\u0917\u0932\u093e' : 'Next'
  useEffect(() => { setPage(1) }, [query, categoryParam, color, maxPrice, size, availability, sort])
  useEffect(() => { setPage((current) => Math.min(current, pageCount)) }, [pageCount])

  const setCategory = (category) => {
    const next = new URLSearchParams(searchParams)
    if (category) next.set('category', category)
    else next.delete('category')
    setSearchParams(next, { replace: true })
  }
  const clearFilters = () => {
    setQuery(''); setMaxPrice(''); setSize(''); setColor(''); setAvailability('all'); setSort('featured'); setCategory('')
  }

  return <main className="collection-page section-wrap">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">{t.nav.home}</Link><span aria-hidden="true">/</span><span>{t.nav.collection}</span></nav>
    <header className="collection-heading"><p className="eyebrow">{t.collection.eyebrow}</p><h1>{t.collection.title}</h1><p>{products.some((product) => product.isDemo) ? t.collection.demoIntro : t.collection.intro}</p>{products.some((product) => product.isDemo) && <span className="collection-demo-note">{t.demo}</span>}<nav className="occasion-pills" aria-label={t.categories}>{categories.map((category, index) => <button type="button" key={category} className={categoryParam === category ? 'active' : ''} onClick={() => setCategory(category)}>{t.occasionShort[index]}</button>)}</nav></header>
    <button type="button" className="filter-toggle" aria-expanded={filtersOpen} aria-controls="collection-filters" onClick={() => setFiltersOpen((open) => !open)}><Search size={16}/>{filtersOpen ? t.collection.hideFilters : t.collection.showFilters}<span>{[query,maxPrice,size,color,availability !== 'all' ? availability : ''].filter(Boolean).length || ''}</span></button>
    <section id="collection-filters" className={`collection-controls ${filtersOpen ? 'filters-open' : ''}`} aria-label={t.collection.title}>
      <label className="search-field"><Search size={17} aria-hidden="true" /><span className="sr-only">{t.collection.search}</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.collection.search} /></label>
      <label><span>{t.collection.category}</span><select value={categoryParam} onChange={(event) => setCategory(event.target.value)}><option value="">{t.collection.allCategories}</option>{categories.map((category) => <option value={category} key={category}>{t.categoryNames[category]}</option>)}</select></label>
      <label><span>{t.product.color}</span><select value={color} onChange={(event) => setColor(event.target.value)}><option value="">{t.collection.anyColor}</option>{colors.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
      <label><span>{t.collection.price}</span><select value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}><option value="">{t.collection.anyPrice}</option>{priceLimits.map((price) => <option value={price} key={price}>{t.collection.upTo} {formatRentalPrice(price)}</option>)}</select></label>
      <label><span>{t.collection.size}</span><select value={size} onChange={(event) => setSize(event.target.value)}><option value="">{t.collection.anySize}</option>{sizes.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
      <label><span>{t.collection.availability}</span><select value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="all">{t.collection.anyAvailability}</option><option value="available">{t.collection.availableOnly}</option><option value="rented">{t.collection.rentedOnly}</option></select></label>
      <label><span>{t.collection.sort}</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">{t.collection.featured}</option><option value="low">{t.collection.lowToHigh}</option><option value="high">{t.collection.highToLow}</option></select></label>
    </section>
    <div className="collection-results"><p><SlidersHorizontal size={15} aria-hidden="true" /> <strong>{visibleProducts.length}</strong> {products.some((product) => product.isDemo) ? t.collection.count : t.collection.liveCount}</p><button className="clear-filters" type="button" onClick={clearFilters}>{t.collection.clear}</button></div>
    {loading ? <p className="catalog-message" role="status">{t.catalog.loading}</p> : error ? <CatalogUnavailable t={t} error={error} reload={reload} /> : !products.length ? <section className="empty-state"><span className="empty-flower">✳</span><h2>{t.catalog.noProducts}</h2></section> : visibleProducts.length ? <><div className="product-grid collection-grid">{pageProducts.map((product) => <ProductCard key={product.id} product={product} t={t} lang={lang} />)}</div>{pageCount > 1 && <nav className="catalog-pagination" aria-label={lang === 'hi' ? t.collection.title : 'Catalog pagination'}><button type="button" className="button button-outline" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage === 1}><ArrowLeft size={14} />{previousText}</button><span>{pageText} {safePage} {ofText} {pageCount}</span><button type="button" className="button button-outline" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={safePage === pageCount}>{nextText}<ArrowRight size={14} /></button></nav>}</> : <section className="empty-state"><span className="empty-flower">✳</span><h2>{t.collection.emptyTitle}</h2><p>{t.collection.emptyText}</p><button className="button button-maroon" type="button" onClick={clearFilters}>{t.collection.reset}</button></section>}
  </main>
}

function ProductNotFound({ t }) {
  return <main className="product-not-found section-wrap"><p className="eyebrow">{t.product.notFoundTitle}</p><h1>{t.product.notFoundTitle}</h1><p>{t.product.notFoundText}</p><Link to="/collection" className="button button-maroon"><ArrowLeft size={16} />{t.product.back}</Link></main>
}

function CatalogUnavailable({ t, error, reload }) {
  const configurationError = error.code === 'CONFIG_MISSING'
  return <section className="empty-state catalog-failure" role="alert"><span className="empty-flower">✳</span><h2>{configurationError ? t.catalog.setupTitle : t.catalog.error}</h2><p>{configurationError ? t.catalog.config : `${t.catalog.error} ${error.message}`}</p>{!configurationError && <button className="button button-outline" type="button" onClick={reload}>{t.catalog.retry}</button>}</section>
}

export function ProductPage({ t, lang = 'en' }) {
  const { slug } = useParams()
  const { products, loading, error, reload } = useCatalog()
  const [activeImage, setActiveImage] = useState(0)
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  useEffect(() => setActiveImage(0), [slug])
  const product = products.find((item) => item.slug === slug)
  if (loading) return <main className="product-detail section-wrap"><p className="catalog-message" role="status">{t.catalog.loading}</p></main>
  if (error) return <main className="product-detail section-wrap"><CatalogUnavailable t={t} error={error} reload={reload} /></main>
  if (!product) return <ProductNotFound t={t} />
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4)
  const description = product.description[lang] || product.description.en
  const category = t.categoryNames[product.category] || product.category
  const whatsappMessage = `Hello Neha Lehenga Collection,\n\nI am interested in renting this lehenga.\n\nLehenga: ${product.name}\nProduct ID: ${product.id}\nRental Price: ${formatRentalPrice(product.rentalPrice)}\nPickup Date: ${pickupDate || 'Not selected'}\nReturn Date: ${returnDate || 'Not selected'}\n\nPlease confirm availability and booking details.`
  const whatsappHref = buildWhatsAppUrl(import.meta.env.VITE_WHATSAPP_NUMBER, whatsappMessage)

  return <main className="product-detail section-wrap">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">{t.nav.home}</Link><span aria-hidden="true">/</span><Link to="/collection">{t.nav.collection}</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
    <Link to="/collection" className="text-link product-back"><ArrowLeft size={16} />{t.product.back}</Link>
    <div className="detail-layout">
      <section className="detail-gallery" aria-label={t.product.galleryLabel}>
        {product.images.length ? <PlaceholderArt name={product.images[activeImage]?.alt || product.name} src={product.images[activeImage]?.src} colors={product.images[activeImage]?.colors} className="detail-art" loading="eager" /> : <PlaceholderArt name={product.name} className="detail-art" loading="eager" />}
        <div className="gallery-thumbnails">{product.images.map((image, index) => <button className={`gallery-thumb ${index === activeImage ? 'active' : ''}`} key={image.id} type="button" onClick={() => setActiveImage(index)} aria-label={`${t.product.imageLabel} ${index + 1}`} aria-pressed={index === activeImage}><PlaceholderArt name={image.alt || product.name} src={image.src} colors={image.colors} loading="lazy" /></button>)}</div>
      </section>
      <section className="detail-copy"><p className="eyebrow">{category} {product.isDemo && <span className="detail-demo-tag">· {t.collection.sample}</span>}</p><h1>{product.name}</h1><p className="detail-price">{formatRentalPrice(product.rentalPrice)} {product.isDemo && <small>{lang === 'hi' ? 'डेमो किराया' : 'demo rental price'}</small>}</p>
        <p className="detail-description">{description}</p><p className="detail-disclaimer">{product.isDemo ? t.product.demoNotice : t.product.liveNotice}</p>
        <dl className="product-specs"><div><dt>{t.product.size}</dt><dd>{product.size}</dd></div><div><dt>{t.product.color}</dt><dd>{product.color}</dd></div><div><dt>{t.product.fabric}</dt><dd>{product.fabric}</dd></div><div><dt>{t.product.availability}</dt><dd className={product.isAvailable ? 'status-available' : 'status-rented'}>{product.isDemo ? product.isAvailable ? t.collection.available : t.collection.rented : product.isAvailable ? t.product.available : t.product.rented}</dd></div><div><dt>{t.product.category}</dt><dd>{category}</dd></div></dl>
        <div className="enquiry-dates"><label>{lang === 'hi' ? 'पिकअप की तारीख' : 'Required pickup date'}<input type="date" min={new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())} value={pickupDate} onChange={(event) => { setPickupDate(event.target.value); if (returnDate && event.target.value > returnDate) setReturnDate('') }} /></label><label>{lang === 'hi' ? 'वापसी की तारीख' : 'Expected return date'}<input type="date" min={pickupDate || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())} value={returnDate} onChange={(event) => setReturnDate(event.target.value)} /></label></div>
        {whatsappHref ? <a className="button button-maroon detail-enquiry" href={whatsappHref} target="_blank" rel="noreferrer">{t.product.whatsapp}</a> : <WhatsAppLink className="button button-maroon detail-enquiry" message={whatsappMessage}>{t.product.whatsapp}</WhatsAppLink>}
        <section className="rental-instructions"><h2>{t.product.rentalTitle}</h2><ol>{t.product.rentalSteps.map((step) => <li key={step}>{step}</li>)}</ol></section>
      </section>
    </div>
    {related.length > 0 && <section className="related-products"><div className="section-heading"><div><p className="eyebrow">{category}</p><h2>{t.product.related}</h2></div><Link className="text-link" to={`/collection?category=${encodeURIComponent(product.category)}`}>{t.viewAll}<ArrowRight size={16} /></Link></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} t={t} lang={lang} />)}</div></section>}
  </main>
}

export function AboutPage({ t }) { return <main className="interior-page section-wrap"><p className="eyebrow">{t.brand} | {t.location}</p><h1>{t.aboutTitle}</h1><p className="interior-copy">{t.aboutText}</p><PlaceholderArt name={`${t.brand} | replaceable image placeholder`} colors={['#650d24', '#c5a059']} className="interior-art" /></main> }
export function ContactPage({ t }) { return <main className="interior-page section-wrap"><p className="eyebrow">{t.nav.contact}</p><h1>{t.contactTitle}</h1><p className="interior-copy">{t.contactSub}</p><div className="contact-details"><p>{t.location}</p>{businessPhone && <p>+{businessPhone}</p>}{businessAddress && <p>{businessAddress}</p>}{openingHours && <p>{openingHours}</p>}<WhatsAppLink className="button button-maroon" message={`Hello Neha Lehenga Collection, I would like to enquire about lehenga rental in Navegaon.`}>{t.enquire}</WhatsAppLink></div></main> }
export function NotReady({ t }) { return <main className="not-ready section-wrap"><p className="eyebrow">PHASE 1 · PAGE PLACEHOLDER</p><h1>{t.notFound}</h1><Link className="button button-maroon" to="/">{t.backHome}</Link></main> }
