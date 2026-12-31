import { MessageCircle } from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/whatsapp.js'

export default function WhatsAppLink({ children, className = '', message, floating = false }) {
  const href = buildWhatsAppUrl(import.meta.env.VITE_WHATSAPP_NUMBER, message || 'Hello, I would like to enquire about lehenga rental.')
  const label = children || 'WhatsApp Enquiry'
  if (!href) return <span className={`${className} is-disabled`} aria-label="WhatsApp number not configured"><MessageCircle size={18} aria-hidden="true" />{!floating && label}</span>
  return <a className={className} href={href} target="_blank" rel="noreferrer" aria-label={floating ? 'Send a WhatsApp enquiry' : undefined}><MessageCircle size={18} aria-hidden="true" />{!floating && label}</a>
}
