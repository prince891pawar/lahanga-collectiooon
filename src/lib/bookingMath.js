export function pendingRentalAmount(booking) {
  return Math.max(0, Number(booking.rental_amount || 0) - Number(booking.amount_paid || 0))
}
