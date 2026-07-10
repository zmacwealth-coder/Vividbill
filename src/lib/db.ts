import { createClient } from '@supabase/supabase-js';
import fs from 'fs/promises';
import path from 'path';
import { generateHmac } from './crypto';

export type LayoutShape = 'modern' | 'minimal' | 'classic' | 'playful';

export interface Merchant {
  id: string;
  business_name: string;
  email: string;
  created_at: string;
}

export interface Theme {
  id: string;
  merchant_id: string;
  font_family: string;
  primary_color: string;
  secondary_color: string;
  border_radius: string;
  layout_style: LayoutShape;
  logo_url: string | null;
  is_active: boolean;
  updated_at: string;
}

export interface Invoice {
  id: string;
  merchant_id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  amount_cents: number;
  currency: string;
  status: 'paid' | 'unpaid' | 'overdue';
  hmac_signature: string;
  created_at: string;
  due_date: string;
}

interface FallbackSchema {
  merchants: Merchant[];
  themes: Theme[];
  invoices: Invoice[];
  tamperCount: number;
}

const DB_PATH = path.join(process.cwd(), 'db_fallback.json');

// Constant Demo Merchant and Theme IDs
export const DEMO_MERCHANT_ID = '00000000-0000-0000-0000-000000000001';
export const DEMO_THEME_ID = '00000000-0000-0000-0000-000000000002';

// 1. Initial seed data
const getSeedData = (): FallbackSchema => {
  const invoicesWithoutSigs = [
    {
      id: 'd3b07384-d113-4ec5-a50d-6e42b26027a1',
      merchant_id: DEMO_MERCHANT_ID,
      invoice_number: 'INV-2026-001',
      customer_name: 'Alice Johnson',
      customer_email: 'alice@johnson.dev',
      amount_cents: 12500, // $125.00
      currency: 'USD',
      status: 'paid' as const,
      created_at: '2026-07-08T10:00:00Z',
      due_date: '2026-07-22T10:00:00Z',
    },
    {
      id: 'e6f18392-f672-4682-990c-a11122233344',
      merchant_id: DEMO_MERCHANT_ID,
      invoice_number: 'INV-2026-002',
      customer_name: 'Bob Smith',
      customer_email: 'bob@smith.io',
      amount_cents: 4999, // $49.99
      currency: 'USD',
      status: 'unpaid' as const,
      created_at: '2026-07-09T14:30:00Z',
      due_date: '2026-07-23T14:30:00Z',
    },
    {
      id: 'a5e78399-c891-4d1a-b67f-c123456789ab',
      merchant_id: DEMO_MERCHANT_ID,
      invoice_number: 'INV-2026-003',
      customer_name: 'Charlie Brown',
      customer_email: 'charlie@peanut.co',
      amount_cents: 75000, // $750.00
      currency: 'USD',
      status: 'overdue' as const,
      created_at: '2026-06-25T09:00:00Z',
      due_date: '2026-07-05T09:00:00Z',
    }
  ];

  const invoices = invoicesWithoutSigs.map(inv => ({
    ...inv,
    hmac_signature: generateHmac(inv.id, inv.amount_cents)
  }));

  return {
    merchants: [
      {
        id: DEMO_MERCHANT_ID,
        business_name: 'VividBill Tech Corp',
        email: 'billing@vividbill.io',
        created_at: '2026-07-10T03:00:00Z',
      }
    ],
    themes: [
      {
        id: DEMO_THEME_ID,
        merchant_id: DEMO_MERCHANT_ID,
        font_family: 'Inter',
        primary_color: '#3B82F6',
        secondary_color: '#1F2937',
        border_radius: '0.5rem',
        layout_style: 'modern',
        logo_url: null,
        is_active: true,
        updated_at: '2026-07-10T03:00:00Z',
      }
    ],
    invoices,
    tamperCount: 0
  };
};

// Helper to check if Supabase is fully configured
const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return (
    !!url &&
    !!key &&
    url !== 'your-supabase-url-placeholder' &&
    key !== 'your-supabase-anon-key-placeholder' &&
    !url.includes('placeholder')
  );
};

// Initialize Supabase Client
const supabase = isSupabaseConfigured()
  ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  : null;

// Local JSON File Helper functions
async function readLocalDb(): Promise<FallbackSchema> {
  try {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    const defaultData = getSeedData();
    await fs.writeFile(DB_PATH, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }
}

async function writeLocalDb(data: FallbackSchema): Promise<void> {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// ----------------------------------------------------
// Public DB Operations (Dual-Mode Interface)
// ----------------------------------------------------

export async function getMerchant(id: string): Promise<Merchant | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('merchants').select('*').eq('id', id).single();
      if (!error && data) return data;
      console.warn('Supabase getMerchant failed, falling back to local database.', error);
    } catch (e) {
      console.warn('Supabase connection error in getMerchant, falling back.', e);
    }
  }

  const db = await readLocalDb();
  return db.merchants.find(m => m.id === id) || null;
}

export async function getThemeByMerchant(merchantId: string): Promise<Theme | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('themes')
        .select('*')
        .eq('merchant_id', merchantId)
        .eq('is_active', true)
        .maybeSingle();
      if (!error && data) return data;
      console.warn('Supabase getThemeByMerchant failed, falling back.', error);
    } catch (e) {
      console.warn('Supabase connection error in getThemeByMerchant, falling back.', e);
    }
  }

  const db = await readLocalDb();
  return db.themes.find(t => t.merchant_id === merchantId && t.is_active) || null;
}

export async function updateTheme(themeId: string, themeData: Partial<Theme>): Promise<Theme> {
  const updatedAt = new Date().toISOString();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('themes')
        .update({ ...themeData, updated_at: updatedAt })
        .eq('id', themeId)
        .select()
        .single();
      if (!error && data) return data;
      console.warn('Supabase updateTheme failed, falling back.', error);
    } catch (e) {
      console.warn('Supabase connection error in updateTheme, falling back.', e);
    }
  }

  const db = await readLocalDb();
  const themeIndex = db.themes.findIndex(t => t.id === themeId);

  if (themeIndex === -1) {
    throw new Error(`Theme with id ${themeId} not found`);
  }

  const updatedTheme = {
    ...db.themes[themeIndex],
    ...themeData,
    updated_at: updatedAt,
  };

  db.themes[themeIndex] = updatedTheme;
  await writeLocalDb(db);
  return updatedTheme;
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('invoices').select('*').eq('id', id).single();
      if (!error && data) return data;
      console.warn('Supabase getInvoice failed, falling back.', error);
    } catch (e) {
      console.warn('Supabase connection error in getInvoice, falling back.', e);
    }
  }

  const db = await readLocalDb();
  return db.invoices.find(i => i.id === id) || null;
}

export async function createInvoice(
  invoiceInput: Omit<Invoice, 'id' | 'hmac_signature' | 'created_at'>
): Promise<Invoice> {
  const id = crypto.randomUUID();
  const hmac_signature = generateHmac(id, invoiceInput.amount_cents);
  const created_at = new Date().toISOString();

  const newInvoice: Invoice = {
    id,
    ...invoiceInput,
    hmac_signature,
    created_at,
  };

  if (supabase) {
    try {
      const { data, error } = await supabase.from('invoices').insert([newInvoice]).select().single();
      if (!error && data) return data;
      console.warn('Supabase createInvoice failed, falling back.', error);
    } catch (e) {
      console.warn('Supabase connection error in createInvoice, falling back.', e);
    }
  }

  const db = await readLocalDb();
  db.invoices.push(newInvoice);
  await writeLocalDb(db);
  return newInvoice;
}

export async function updateInvoiceStatus(id: string, status: 'paid' | 'unpaid' | 'overdue'): Promise<Invoice> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return data;
      console.warn('Supabase updateInvoiceStatus failed, falling back.', error);
    } catch (e) {
      console.warn('Supabase connection error in updateInvoiceStatus, falling back.', e);
    }
  }

  const db = await readLocalDb();
  const invoiceIndex = db.invoices.findIndex(i => i.id === id);

  if (invoiceIndex === -1) {
    throw new Error(`Invoice with id ${id} not found`);
  }

  const updatedInvoice = {
    ...db.invoices[invoiceIndex],
    status,
  };

  db.invoices[invoiceIndex] = updatedInvoice;
  await writeLocalDb(db);
  return updatedInvoice;
}

export async function listInvoices(merchantId: string): Promise<Invoice[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('merchant_id', merchantId)
        .order('created_at', { ascending: false });
      if (!error && data) return data;
      console.warn('Supabase listInvoices failed, falling back.', error);
    } catch (e) {
      console.warn('Supabase connection error in listInvoices, falling back.', e);
    }
  }

  const db = await readLocalDb();
  // Sort descending by created_at
  return db.invoices
    .filter(i => i.merchant_id === merchantId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getTamperCount(): Promise<number> {
  const db = await readLocalDb();
  return db.tamperCount || 0;
}

export async function incrementTamperCount(): Promise<number> {
  const db = await readLocalDb();
  db.tamperCount = (db.tamperCount || 0) + 1;
  await writeLocalDb(db);
  return db.tamperCount;
}
