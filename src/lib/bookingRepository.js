import { supabase } from './supabase.js'
export { pendingRentalAmount } from './bookingMath.js'

function requireClient() {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}

export async function getBookings() {
  const client = requireClient()
  const { data, error } = await client.from('bookings').select('*, products(id,name,slug), payments(id,amount,payment_method,payment_date,reference_number,notes,created_at)').order('pickup_date')
  if (error) throw error
  return (data || []).map((booking) => ({ ...booking, amount_paid: (booking.payments || []).reduce((sum, payment) => sum + Number(payment.amount), 0) }))
}

export async function getBooking(id) {
  const client = requireClient()
  const { data, error } = await client.from('bookings').select('*, products(id,name,slug), payments(id,amount,payment_method,payment_date,reference_number,notes,created_at)').eq('id', id).single()
  if (error) throw error
  return { ...data, amount_paid: (data.payments || []).reduce((sum, payment) => sum + Number(payment.amount), 0) }
}

export async function createBooking(values) {
  const { data, error } = await requireClient().rpc('create_booking', {
    p_product_id: values.productId, p_customer_name: values.customerName.trim(), p_customer_phone: values.customerPhone.trim(),
    p_pickup_date: values.pickupDate, p_return_date: values.returnDate, p_rental_amount: Number(values.rentalAmount), p_notes: values.notes || null,
  })
  if (error) throw error
  return data
}

export async function recordPayment(values) {
  const { error } = await requireClient().rpc('record_booking_payment', {
    p_booking_id: values.bookingId, p_amount: Number(values.amount), p_payment_method: values.method,
    p_payment_date: values.date, p_reference_number: values.reference || null, p_notes: values.notes || null,
  })
  if (error) throw error
}

export async function updateBookingStatus(id, status) {
  const { error } = await requireClient().rpc('update_booking_status', { p_booking_id: id, p_status: status })
  if (error) throw error
}

export function localBusinessDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
