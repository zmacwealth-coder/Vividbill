import { getInvoice, getThemeByMerchant, getMerchant, incrementTamperCount } from '@/lib/db';
import { verifyHmac, generateHmac } from '@/lib/crypto';
import InvoiceClient from './InvoiceClient';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sig?: string; amount?: string; [key: string]: string | string[] | undefined }>;
}

export default async function InvoicePage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;

  const invoice = await getInvoice(id);
  if (!invoice) {
    notFound();
  }

  const merchant = await getMerchant(invoice.merchant_id);
  const theme = await getThemeByMerchant(invoice.merchant_id);

  if (!merchant || !theme) {
    notFound();
  }

  // Cryptographic checks
  const clientSignature = typeof query.sig === 'string' ? query.sig : '';
  const clientAmountCents = typeof query.amount === 'string' ? parseInt(query.amount) : null;

  // Determine if there was a tamper attempt
  // 1. Check if the URL amount query parameter exists and is different from DB amount
  const hasTamperedAmount = clientAmountCents !== null && clientAmountCents !== invoice.amount_cents;
  // 2. Check if the signature in the URL is valid for the DB invoice details
  const isSignatureValid = verifyHmac(invoice.id, invoice.amount_cents, clientSignature);

  const isTampered = hasTamperedAmount || !isSignatureValid;

  // If a tamper attempt occurred, increment the database counter immediately
  if (isTampered) {
    await incrementTamperCount();
  }

  const expectedSignature = generateHmac(invoice.id, invoice.amount_cents);

  return (
    <InvoiceClient
      invoice={invoice}
      theme={theme}
      merchant={merchant}
      isTampered={isTampered}
      tamperDetails={{
        expectedAmount: invoice.amount_cents,
        receivedAmount: clientAmountCents,
        signatureReceived: clientSignature,
        expectedSignature: expectedSignature,
      }}
    />
  );
}
