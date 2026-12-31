export function buildWhatsAppUrl(number, message) {
  const cleanNumber = number?.replace(/\D/g, '')
  return cleanNumber ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}` : null
}
