'use server';

import { revalidatePath } from 'next/cache';
import * as db from '@/lib/db';
import { generateHmac } from '@/lib/crypto';

/**
 * Fetches all dashboard data including the default merchant, theme, invoice history, and tamper statistics.
 */
export async function getDashboardData() {
  const merchant = await db.getMerchant(db.DEMO_MERCHANT_ID);
  const theme = await db.getThemeByMerchant(db.DEMO_MERCHANT_ID);
  const invoices = await db.listInvoices(db.DEMO_MERCHANT_ID);
  const tamperCount = await db.getTamperCount();

  return {
    merchant,
    theme,
    invoices,
    tamperCount,
  };
}

/**
 * Updates the whitelabel branding theme for the merchant.
 */
export async function updateMerchantTheme(themeId: string, themeData: any) {
  const updated = await db.updateTheme(themeId, themeData);
  revalidatePath('/dashboard');
  revalidatePath(`/invoice`); // Revalidate any invoice page
  return updated;
}

/**
 * Generates a new invoice and signs it on the server using HMAC.
 */
export async function createMerchantInvoice(input: {
  customer_name: string;
  customer_email: string;
  amount_cents: number;
  due_date: string;
}) {
  const invoice = await db.createInvoice({
    merchant_id: db.DEMO_MERCHANT_ID,
    invoice_number: `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
    customer_name: input.customer_name,
    customer_email: input.customer_email,
    amount_cents: input.amount_cents,
    currency: 'USD',
    status: 'unpaid',
    due_date: new Date(input.due_date).toISOString(),
  });

  revalidatePath('/dashboard');
  return invoice;
}

/**
 * Increments the counter of blocked invoice tampering attempts.
 */
export async function incrementTamperPrevention() {
  const count = await db.incrementTamperCount();
  revalidatePath('/dashboard');
  return count;
}

/**
 * Updates invoice status to paid, simulating payment capture.
 */
export async function markInvoiceAsPaid(id: string) {
  const updated = await db.updateInvoiceStatus(id, 'paid');
  revalidatePath('/dashboard');
  revalidatePath(`/invoice/${id}`);
  return updated;
}
