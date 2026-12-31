export default function BrandLogo({ className = '', compactAtMobile = false, eager = true }) {
  return <picture className={`brand-logo ${compactAtMobile ? 'brand-logo-responsive' : ''} ${className}`}>
    {compactAtMobile && <source media="(max-width: 560px)" srcSet="/neha-logo-compact.svg" />}
    <img src="/neha-logo-horizontal.svg" alt="Neha Lehenga Collection" width="430" height="96" loading={eager ? 'eager' : 'lazy'} />
  </picture>
}
