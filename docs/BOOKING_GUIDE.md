# Booking guide

The customer-facing brand is **Neha Lehenga Collection** (नेहा लहंगा कलेक्शन), “Wear Royalty. Rent Elegance.”

## Setup

1. Confirm the existing Phase 3 schema and owner `admin_users` allowlist work.
2. In the existing Supabase project's SQL Editor, run `supabase/phase4_bookings.sql` once. It adds tables and policies without rebuilding the product catalog.
3. Sign in at `/admin/login`, then open **Bookings**. The public enquiry link uses `VITE_WHATSAPP_NUMBER`; no number is supplied by the app.

## WhatsApp enquiries

Customers can optionally choose pickup and return dates on a lehenga detail page. WhatsApp opens with the product name, ID, price, and requested dates. This is only an enquiry. Check the shop's actual schedule and confirm manually before creating a booking.

## Create a booking

Open **Create Booking**, select the lehenga, enter the customer's name and mobile, choose inclusive pickup/return dates, and review the prefilled rental amount. Adjust it to the agreed price and add notes if useful. Saving creates a `confirmed` booking and a unique booking number. Duplicate clicks are disabled while saving. Existing confirmed or picked-up conflicts are warned about in the form and rejected by the database if they overlap.

## Advance and remaining payments

Open a booking and use **Record Payment** for each cash amount or UPI receipt. For UPI, verify the receipt in the owner's own banking app before recording it. A payment reference is optional. The database prevents the recorded total from exceeding the agreed rental amount, including concurrent submissions. Total paid and pending are calculated from payment records.

## Pickup, return, and cancellations

Mark a confirmed booking **Picked Up** when the lehenga leaves the shop. Mark it **Returned** after it physically comes back. Status transitions are checked in the database. Overdue picked-up bookings remain active and are shown in the dashboard until returned or cancelled.

Cancellation asks for confirmation and preserves booking/payment history. Cancelled bookings no longer reserve their dates. If a cancelled booking has any payments, review the amount and settle it manually with the customer; the app does not issue refunds or change payment records automatically.

## Availability

Confirmed bookings reserve inclusive date ranges. A picked-up booking reserves from pickup onward until the owner marks it returned; overdue and otherwise unreturned items conservatively block later reservations. Returned and cancelled bookings do not reserve dates. The database exclusion constraint is the final overlap check. WhatsApp enquiries do not reserve dates. The public catalog combines the existing manual `is_available` shop setting with a private boolean check for picked-up rentals. The manual value is not overwritten by booking status changes. Check current physical availability before confirming a customer.

All dashboard business-day calculations use Asia/Kolkata. Booking dates are stored as dates without a time component.
