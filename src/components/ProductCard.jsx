import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PlaceholderArt from './PlaceholderArt.jsx'
import WhatsAppLink from './WhatsAppLink.jsx'
import { formatRentalPrice, productEnquiryMessage } from '../lib/productMessages.js'

export default function ProductCard({ product, t, lang = 'en', viewLabel = t.product.viewLehenga }) {
  const category = t.categoryNames[product.category] || product.category
  const availability = product.isDemo ? product.isAvailable ? t.collection.available : t.collection.rented : product.isAvailable ? t.product.available : t.product.rented
  return <article className="product-card">
    <Link className="product-art-link" to={`/collection/${product.slug}`} aria-label={`${t.product.viewLehenga}: ${product.name}`}>
      <PlaceholderArt name={product.name} colors={product.images[0]?.colors} src={product.images[0]?.src} className="product-art" loading="lazy" />
      {product.isDemo && <span className="demo-badge">{t.collection.sample}</span>}
    </Link>
    <div className="product-card-copy"><p className="eyebrow product-category">{category}</p><div className="product-title-price"><h3><Link to={`/collection/${product.slug}`}>{product.name}</Link></h3><p className="product-price">{formatRentalPrice(product.rentalPrice)}</p></div>
      <div className="product-meta"><span>{t.product.size}: {product.size}</span><span className={`availability ${product.isAvailable ? 'is-available' : 'is-rented'}`}><i />{availability}</span></div>
      <div className="product-actions"><Link className="button button-outline button-view-product" to={`/collection/${product.slug}`}>{viewLabel}<ArrowUpRight size={15} /></Link><WhatsAppLink className="product-whatsapp" message={productEnquiryMessage(product, t)}>{t.product.whatsapp}</WhatsAppLink></div>
    </div>
  </article>
}
