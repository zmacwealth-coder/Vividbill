'use client';

import React, { useState, useTransition } from 'react';
import {
  Shield,
  Activity,
  CheckCircle,
  AlertTriangle,
  Copy,
  Plus,
  Laptop,
  Smartphone,
  Paintbrush,
  Type,
  Layout,
  Upload,
  ExternalLink,
  Check,
  LogOut,
  ArrowRight,
  TrendingUp,
  Lock
} from 'lucide-react';
import { updateMerchantTheme, createMerchantInvoice } from '../actions';
import { Theme, Invoice, LayoutShape } from '@/lib/db';

interface DashboardClientProps {
  initialData: {
    merchant: any;
    theme: Theme | null;
    invoices: Invoice[];
    tamperCount: number;
  };
}

export default function DashboardClient({ initialData }: DashboardClientProps) {
  const { merchant, theme: initialTheme, invoices: initialInvoices, tamperCount: initialTamperCount } = initialData;

  // Database / State Sync
  const [theme, setTheme] = useState<Theme>(
    initialTheme || {
      id: 'demo-theme',
      merchant_id: merchant?.id || 'demo-merchant',
      font_family: 'Inter',
      primary_color: '#3B82F6',
      secondary_color: '#1F2937',
      border_radius: '0.5rem',
      layout_style: 'modern',
      logo_url: null,
      is_active: true,
      updated_at: new Date().toISOString(),
    }
  );
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [tamperCount, setTamperCount] = useState<number>(initialTamperCount);

  // UI state
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedTamperId, setCopiedTamperId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Invoice Form State
  const [formCustomerName, setFormCustomerName] = useState('');
  const [formCustomerEmail, setFormCustomerEmail] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formDueDate, setFormDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [formError, setFormError] = useState('');

  // Live styling updates (debounced / optimistically rendered)
  const updateThemeField = (field: keyof Theme, value: any) => {
    const updatedTheme = { ...theme, [field]: value };
    setTheme(updatedTheme);

    startTransition(async () => {
      await updateMerchantTheme(theme.id, { [field]: value });
    });
  };

  // Mock logo upload simulation
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);

    setTimeout(() => {
      // Create a gorgeous mock wordmark URL
      const mockLogoUrl = `/api/placeholder/logo?color=${encodeURIComponent(theme.primary_color)}`;
      updateThemeField('logo_url', mockLogoUrl);
      setUploading(false);
    }, 1200);
  };

  // Form Submission
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formCustomerName || !formCustomerEmail || !formAmount) {
      setFormError('All fields are required.');
      return;
    }

    const parsedAmount = parseFloat(formAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Please enter a valid positive amount.');
      return;
    }

    const amountCents = Math.round(parsedAmount * 100);

    try {
      const newInvoice = await createMerchantInvoice({
        customer_name: formCustomerName,
        customer_email: formCustomerEmail,
        amount_cents: amountCents,
        due_date: formDueDate,
      });

      setInvoices([newInvoice, ...invoices]);
      setShowModal(false);
      // Reset form
      setFormCustomerName('');
      setFormCustomerEmail('');
      setFormAmount('');
    } catch (err) {
      setFormError('Failed to create invoice. Please try again.');
    }
  };

  // Utility to copy link to clipboard
  const handleCopyLink = (invoice: Invoice, tamper: boolean = false) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    let url = `${origin}/invoice/${invoice.id}?sig=${invoice.hmac_signature}`;
    
    if (tamper) {
      // Modify either the signature or amount in query params to trigger tamper detection
      const tamperedAmount = invoice.amount_cents * 0.9; // 10% discount without authorization!
      url = `${origin}/invoice/${invoice.id}?sig=${invoice.hmac_signature}&amount=${tamperedAmount}`;
      
      setCopiedTamperId(invoice.id);
      navigator.clipboard.writeText(url);
      setTimeout(() => setCopiedTamperId(null), 2000);
    } else {
      setCopiedId(invoice.id);
      navigator.clipboard.writeText(url);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Calculations for Stats Card
  const totalInvoiced = invoices.reduce((acc, curr) => acc + curr.amount_cents, 0) / 100;
  const successfulCollections = invoices
    .filter(i => i.status === 'paid')
    .reduce((acc, curr) => acc + curr.amount_cents, 0) / 100;

  // Custom preview styles applied as CSS Variables
  const previewStyles = {
    '--theme-primary': theme.primary_color,
    '--theme-secondary': theme.secondary_color,
    '--theme-radius': theme.border_radius,
    fontFamily:
      theme.font_family === 'Mono'
        ? 'var(--font-geist-mono), monospace'
        : theme.font_family === 'Serif'
        ? 'Georgia, serif'
        : 'var(--font-geist-sans), sans-serif',
  } as React.CSSProperties;

  // Format currency
  const formatMoney = (cents: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-[#f1f5f9] antialiased selection:bg-blue-500 selection:text-white pb-16">
      {/* Header */}
      <header className="border-b border-slate-900 bg-[#090d16]/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-lg shadow-blue-500/20">
              <Shield className="w-5 h-5 text-white" />
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                VividBill <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">Zero-Trust</span>
              </h1>
              <p className="text-xs text-slate-500 font-mono">Merchant Console • Designed by Sylate-Faith Olaoluwa</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              HMAC Server Active
            </span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Welcome Section */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Merchant Dashboard</h2>
            <p className="text-slate-400 text-sm mt-1">
              Configure whitelabel parameters and manage cryptographically secured invoice portals.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm px-4 py-2.5 rounded-lg shadow-lg shadow-blue-600/15 hover:shadow-blue-600/25 transition-all font-mono"
          >
            <Plus className="w-4 h-4" />
            GENERATE SECURE INVOICE
          </button>
        </div>

        {/* 1. Metrics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Card 1: Total Invoiced */}
          <div className="bg-[#090d16] border border-slate-900 rounded-xl p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors"></div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Total Invoiced</p>
            <h3 className="text-2xl font-bold text-white mt-2 font-mono">${totalInvoiced.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <div className="flex items-center gap-1.5 mt-3 text-slate-400 text-xs font-mono">
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              <span>{invoices.length} invoices registered</span>
            </div>
          </div>

          {/* Card 2: Collections */}
          <div className="bg-[#090d16] border border-slate-900 rounded-xl p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors"></div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Successful Collections</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-2 font-mono">${successfulCollections.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <div className="flex items-center gap-1.5 mt-3 text-emerald-500/80 text-xs font-mono">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{invoices.filter(i => i.status === 'paid').length} paid checkouts</span>
            </div>
          </div>

          {/* Card 3: Tamper Prev Counter */}
          <div className="bg-[#090d16] border border-slate-900 rounded-xl p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl group-hover:bg-red-500/10 transition-colors"></div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Tamper Prevention Events</p>
            <h3 className="text-2xl font-bold text-red-500 mt-2 font-mono">
              {tamperCount} <span className="text-xs font-normal text-slate-500">blocked</span>
            </h3>
            <div className="flex items-center gap-1.5 mt-3 text-red-400/80 text-xs font-mono">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Zero-Trust Validation active</span>
            </div>
          </div>

          {/* Card 4: Signature Latency */}
          <div className="bg-[#090d16] border border-slate-900 rounded-xl p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors"></div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Verification Latency</p>
            <div className="flex items-baseline gap-1.5">
              <h3 className="text-2xl font-bold text-indigo-400 mt-2 font-mono">&lt; 28ms</h3>
            </div>
            <div className="flex items-center gap-1.5 mt-3 text-slate-400 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>HMAC Edge Cache Verified</span>
            </div>
          </div>
        </section>

        {/* 2. Theme compiler & Device Mockup Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Theme customizer (5 Columns) */}
          <div className="lg:col-span-5 bg-[#090d16] border border-slate-900 rounded-xl p-6 flex flex-col">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-900 mb-6">
              <Paintbrush className="w-4 h-4 text-blue-500" />
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">Whitelabel Theme Compiler</h4>
            </div>

            <div className="space-y-6 flex-1">
              {/* Layout Styles */}
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-2 uppercase">Layout Design System</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['modern', 'minimal', 'classic', 'playful'] as LayoutShape[]).map((shape) => (
                    <button
                      key={shape}
                      onClick={() => updateThemeField('layout_style', shape)}
                      className={`px-3 py-2 text-xs font-mono border rounded-lg transition-all capitalize ${
                        theme.layout_style === shape
                          ? 'border-blue-500 bg-blue-500/5 text-blue-400'
                          : 'border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>
              </div>

              {/* Typography */}
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-2 uppercase">Brand Typography</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Sans', 'Serif', 'Mono'].map((font) => (
                    <button
                      key={font}
                      onClick={() => updateThemeField('font_family', font)}
                      className={`px-2 py-2 text-xs font-mono border rounded-lg transition-all ${
                        theme.font_family === font
                          ? 'border-blue-500 bg-blue-500/5 text-blue-400'
                          : 'border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      {font}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Toggles */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-2 uppercase">Primary Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={theme.primary_color}
                      onChange={(e) => updateThemeField('primary_color', e.target.value)}
                      className="w-8 h-8 rounded border border-slate-800 bg-transparent cursor-pointer p-0 block"
                    />
                    <input
                      type="text"
                      value={theme.primary_color}
                      onChange={(e) => updateThemeField('primary_color', e.target.value)}
                      className="bg-[#0b0f19] border border-slate-800 text-xs font-mono text-slate-300 rounded px-2 py-1.5 w-full uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-2 uppercase">Secondary Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={theme.secondary_color}
                      onChange={(e) => updateThemeField('secondary_color', e.target.value)}
                      className="w-8 h-8 rounded border border-slate-800 bg-transparent cursor-pointer p-0 block"
                    />
                    <input
                      type="text"
                      value={theme.secondary_color}
                      onChange={(e) => updateThemeField('secondary_color', e.target.value)}
                      className="bg-[#0b0f19] border border-slate-800 text-xs font-mono text-slate-300 rounded px-2 py-1.5 w-full uppercase"
                    />
                  </div>
                </div>
              </div>

              {/* Border Radius */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-mono text-slate-400 uppercase">Border Corner Radius</label>
                  <span className="text-xs font-mono text-blue-400">{theme.border_radius}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="24"
                  step="2"
                  value={parseInt(theme.border_radius) || 0}
                  onChange={(e) => updateThemeField('border_radius', `${e.target.value}px`)}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                  <span>0px</span>
                  <span>12px</span>
                  <span>24px</span>
                </div>
              </div>

              {/* Logo wordmark uploader */}
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-2 uppercase">Merchant Logo Wordmark</label>
                <div className="relative border border-dashed border-slate-800 rounded-lg p-4 hover:border-slate-700 transition-colors bg-[#0b0f19]/30 flex flex-col items-center justify-center text-center">
                  {theme.logo_url ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-8 flex items-center justify-center px-4 py-1.5 rounded bg-slate-900 border border-slate-800">
                        <span style={{ color: theme.primary_color }} className="font-bold text-sm uppercase tracking-widest font-mono">
                          {merchant?.business_name ? merchant.business_name.substring(0, 8) : 'VIVIDBILL'}
                        </span>
                      </div>
                      <button
                        onClick={() => updateThemeField('logo_url', null)}
                        className="text-[10px] font-mono text-red-400 hover:text-red-300 underline"
                      >
                        Remove Logo
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center">
                      <Upload className="w-5 h-5 text-slate-500 mb-2" />
                      <span className="text-xs text-slate-300 font-medium">Click to upload wordmark image</span>
                      <span className="text-[10px] text-slate-500 font-mono mt-1">PNG, SVG, or JPG (max. 1MB)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                  
                  {uploading && (
                    <div className="absolute inset-0 bg-[#090d16]/95 flex flex-col items-center justify-center rounded-lg">
                      <div className="w-8 h-8 rounded-full border-2 border-t-blue-500 border-slate-800 animate-spin mb-2"></div>
                      <span className="text-xs text-slate-300 font-mono">Compiling Assets...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Config metadata footer */}
            <div className="mt-8 pt-4 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono text-slate-500">
              <span>Theme ID: {theme.id.substring(0, 8)}...</span>
              <span className="flex items-center gap-1 text-emerald-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Autosaved to Local DB
              </span>
            </div>
          </div>

          {/* Interactive Live Frame Previewer (7 Columns) */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Header controls for Device Frame */}
            <div className="flex justify-between items-center bg-[#090d16] border border-slate-900 border-b-0 rounded-t-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400 font-semibold uppercase">Live Sandbox Preview</span>
                <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/15">
                  Static Compilation
                </span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-900">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1.5 rounded transition-all ${
                    previewDevice === 'desktop' ? 'bg-[#090d16] text-blue-400' : 'text-slate-500 hover:text-slate-400'
                  }`}
                  title="Desktop View"
                >
                  <Laptop className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1.5 rounded transition-all ${
                    previewDevice === 'mobile' ? 'bg-[#090d16] text-blue-400' : 'text-slate-500 hover:text-slate-400'
                  }`}
                  title="Mobile View"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Device Container Frame */}
            <div className="flex-1 bg-[#05060b] border border-slate-900 rounded-b-xl flex items-center justify-center p-6 min-h-[500px] relative overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
              
              {/* Desktop Device Mockup */}
              {previewDevice === 'desktop' && (
                <div className="w-full max-w-xl bg-[#090d16] border border-slate-800 rounded-lg shadow-2xl relative flex flex-col overflow-hidden transition-all duration-300">
                  {/* Browser Bar */}
                  <div className="bg-slate-950 border-b border-slate-900 px-4 py-2.5 flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500/20"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500/20"></span>
                    </div>
                    <div className="flex-1 bg-[#090d16] border border-slate-900 rounded px-3 py-0.5 text-[10px] font-mono text-slate-500 flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-emerald-500" />
                      <span>vividbill.net/invoice/INV-2026-002?sig={theme.id.substring(0, 16)}...</span>
                    </div>
                  </div>

                  {/* Browser Content (Whitelabel Invoice Preview) */}
                  <div className="p-6 bg-white text-slate-900 min-h-[350px] relative" style={previewStyles}>
                    {/* Rendered Invoice Inner Mock */}
                    {renderMockInvoice(theme, merchant)}
                  </div>
                </div>
              )}

              {/* Mobile Device Mockup */}
              {previewDevice === 'mobile' && (
                <div className="w-[300px] h-[550px] bg-slate-950 border-4 border-slate-800 rounded-[32px] shadow-2xl relative flex flex-col overflow-hidden transition-all duration-300">
                  {/* Speaker & Camera notch */}
                  <div className="absolute top-0 inset-x-0 h-5 flex justify-center z-10">
                    <div className="w-24 h-4 bg-slate-800 rounded-b-xl flex items-center justify-center">
                      <div className="w-8 h-1 bg-slate-900 rounded-full"></div>
                    </div>
                  </div>
                  
                  {/* Web page Address Bar */}
                  <div className="bg-slate-950 border-b border-slate-900 px-4 pt-6 pb-2 text-center">
                    <div className="bg-[#090d16] border border-slate-900 rounded-full px-3 py-1 text-[9px] font-mono text-slate-500 flex items-center justify-center gap-1">
                      <Lock className="w-2.5 h-2.5 text-emerald-500" />
                      <span>vividbill.net/invoice/INV-...</span>
                    </div>
                  </div>

                  {/* Mobile Screen Content */}
                  <div className="flex-1 overflow-y-auto bg-white text-slate-900 p-4 scrollbar-none" style={previewStyles}>
                    {renderMockInvoice(theme, merchant, true)}
                  </div>

                  {/* Bottom bar */}
                  <div className="h-6 bg-slate-950 flex items-center justify-center">
                    <div className="w-24 h-1 bg-slate-800 rounded-full"></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. Invoice History Table */}
        <section className="bg-[#090d16] border border-slate-900 rounded-xl p-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-900 mb-6">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">Invoice Registry & HMAC Keys</h4>
            </div>
            <span className="text-xs font-mono text-slate-500">
              Showing {invoices.length} entries
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-xs font-mono uppercase text-slate-500">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">HMAC Signature</th>
                  <th className="py-3 px-4 text-right">Verification Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 text-sm font-mono text-slate-300">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#0b0f1a]/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">{inv.invoice_number}</td>
                    <td className="py-3.5 px-4">
                      <div>{inv.customer_name}</div>
                      <div className="text-slate-500 text-xs">{inv.customer_email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {new Date(inv.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-4 text-right text-white font-bold">{formatMoney(inv.amount_cents)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          inv.status === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : inv.status === 'unpaid'
                            ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className="text-[10px] text-indigo-400 bg-indigo-500/5 px-2 py-1 rounded border border-indigo-500/10 block max-w-[120px] mx-auto truncate"
                        title={inv.hmac_signature}
                      >
                        {inv.hmac_signature.substring(0, 12)}...
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {/* Secure Link */}
                        <button
                          onClick={() => handleCopyLink(inv, false)}
                          className="flex items-center gap-1 text-[11px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 px-2.5 py-1.5 rounded border border-emerald-500/20 transition-all"
                        >
                          {copiedId === inv.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          {copiedId === inv.id ? 'Copied Secure!' : 'Secure Link'}
                        </button>

                        {/* Tampered Link */}
                        <button
                          onClick={() => handleCopyLink(inv, true)}
                          className="flex items-center gap-1 text-[11px] bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 px-2.5 py-1.5 rounded border border-red-500/20 transition-all animate-pulse"
                          title="Copies a modified checkout link to test the tamper defense page"
                        >
                          {copiedTamperId === inv.id ? <Check className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                          {copiedTamperId === inv.id ? 'Copied Tamper!' : 'Copy Tampered'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* 4. Invoice Generator Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#090d16] border border-slate-800 rounded-xl overflow-hidden shadow-2xl relative">
            <div className="bg-slate-950 border-b border-slate-900 px-6 py-4 flex items-center justify-between">
              <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-blue-500" />
                CREATE HMAC SECURED INVOICE
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-500 hover:text-slate-400 font-mono text-xs"
              >
                [Esc] Close
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded p-3 text-red-400 text-xs font-mono flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1 uppercase">Customer Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Jenkins"
                  value={formCustomerName}
                  onChange={(e) => setFormCustomerName(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 text-sm rounded-lg px-3 py-2.5 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1 uppercase">Customer Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. sarah@domain.com"
                  value={formCustomerEmail}
                  onChange={(e) => setFormCustomerEmail(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 text-sm rounded-lg px-3 py-2.5 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1 uppercase">Amount (USD)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-600 text-sm font-mono">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      placeholder="99.00"
                      value={formAmount}
                      onChange={(e) => setFormAmount(e.target.value)}
                      className="w-full bg-[#0b0f19] border border-slate-800 text-sm rounded-lg pl-7 pr-3 py-2.5 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1 uppercase">Due Date</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full bg-[#0b0f19] border border-slate-800 text-sm rounded-lg px-3 py-2.5 text-slate-200 focus:outline-none focus:border-blue-500/50 transition-colors font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-900 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-800 hover:border-slate-700 text-slate-400 rounded-lg text-xs font-mono"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-mono font-bold"
                >
                  COMPILE & SIGN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// Mock Invoice Renderer representing Custom Whitelabel styling
// ----------------------------------------------------
function renderMockInvoice(theme: Theme, merchant: any, isMobile = false) {
  // Styles depending on Layout Theme Shape choice
  const isMinimal = theme.layout_style === 'minimal';
  const isClassic = theme.layout_style === 'classic';
  const isPlayful = theme.layout_style === 'playful';

  const containerPadding = isMobile ? 'p-4' : 'p-6';

  return (
    <div className={`h-full flex flex-col justify-between ${isMinimal ? 'border-l-2 border-slate-900 pl-4' : ''}`}>
      {/* Header section */}
      <div>
        <div className={`flex justify-between items-start mb-6 ${isClassic ? 'border-b pb-4 border-slate-300' : ''}`}>
          <div>
            {theme.logo_url ? (
              <div className="h-6 flex items-center justify-center px-3 py-1 rounded bg-slate-900 border border-slate-800 text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--theme-primary)' }}>
                {merchant?.business_name ? merchant.business_name.substring(0, 8) : 'LOGO'}
              </div>
            ) : (
              <h5 className="font-bold text-lg leading-tight uppercase font-mono tracking-wider" style={{ color: 'var(--theme-primary)' }}>
                {merchant?.business_name || 'VividBill Tech'}
              </h5>
            )}
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{merchant?.email || 'billing@vividbill.io'}</p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold block">INVOICE</span>
            <span className="text-xs font-mono font-semibold text-slate-800">INV-2026-002</span>
          </div>
        </div>

        {/* Invoice Metadata Billing Info */}
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-2 gap-6'} mb-6`}>
          <div>
            <span className="text-[9px] uppercase font-mono text-slate-400 tracking-wider block">Billed To</span>
            <span className="text-xs font-bold text-slate-800">Bob Smith</span>
            <span className="text-[10px] text-slate-500 block font-mono">bob@smith.io</span>
          </div>
          <div className={isMobile ? 'text-left' : 'text-right'}>
            <span className="text-[9px] uppercase font-mono text-slate-400 tracking-wider block">Due Date</span>
            <span className="text-xs font-bold text-slate-800">July 23, 2026</span>
          </div>
        </div>

        {/* Invoice Itemized table */}
        <div className="border-t border-slate-200 pt-4 mb-6">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase pb-2 border-b border-slate-100">
            <span>Description</span>
            <span>Amount</span>
          </div>
          <div className="flex justify-between items-center py-3 border-b border-slate-100 text-xs">
            <div>
              <p className="font-bold text-slate-800">Enterprise Cloud Hosting</p>
              <p className="text-[9px] text-slate-400 font-mono mt-0.5">SaaS Dev Portal Utilities</p>
            </div>
            <span className="font-bold text-slate-800 font-mono">$49.99</span>
          </div>
          
          {/* Subtotal section */}
          <div className="flex justify-end pt-3 text-xs">
            <div className="w-1/2 space-y-1.5 text-right font-mono">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal:</span>
                <span className="text-slate-800">$49.99</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Taxes:</span>
                <span className="text-slate-800">$0.00</span>
              </div>
              <div className="flex justify-between text-slate-800 font-bold border-t border-slate-100 pt-1.5">
                <span>Total:</span>
                <span style={{ color: 'var(--theme-primary)' }} className="text-sm font-bold">$49.99</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Call to action payment button */}
      <div>
        <button
          className="w-full flex items-center justify-center gap-2 text-white text-xs font-bold py-2.5 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 hover:opacity-90 shadow-sm"
          style={{
            backgroundColor: 'var(--theme-primary)',
            borderRadius: 'var(--theme-radius)',
            color: '#FFFFFF'
          }}
        >
          Pay Invoice ($49.99)
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <p className="text-[8px] font-mono text-slate-400 text-center mt-2.5 flex items-center justify-center gap-1">
          <Lock className="w-2 h-2 text-emerald-600" />
          Secure checkout verified by VividBill HMAC Cryptography
        </p>
      </div>
    </div>
  );
}
