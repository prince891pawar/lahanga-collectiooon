export function formatRentalPrice(price) {
  return `₹${new Intl.NumberFormat('en-IN').format(price)}`
}

export function productEnquiryMessage(product, t) {
  const demoSuffix = product.isDemo ? ` (demo price)\n${t.whatsappDemoNote}` : ''
  return `Hello Neha Lehenga Collection,\nI am interested in renting this lehenga.\n\nLehenga: ${product.name}\nProduct ID: ${product.id}\nRental Price: ${formatRentalPrice(product.rentalPrice)}${demoSuffix}\nSize: ${product.size}\n\nPlease confirm availability for my required date.`
}
