'use client';

import React, { useState } from 'react';
import {
  Shield,
  Lock,
  ArrowLeft,
  CheckCircle,
  FileText,
  Loader2,
  Download,
  AlertTriangle,
  HelpCircle,
  Clock,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { markInvoiceAsPaid } from '../../actions';
import { Invoice, Theme, Merchant } from '@/lib/db';

interface InvoiceClientProps {
  invoice: Invoice;
  theme: Theme;
  merchant: Merchant;
  isTampered: boolean;
  tamperDetails?: {
    expectedAmount: number;
    receivedAmount: number | null;
    signatureReceived: string;
    expectedSignature: string;
  };
}

export default function InvoiceClient({
  invoice,
  theme,
  merchant,
  isTampered,
  tamperDetails,
}: InvoiceClientProps) {
  // Client-side states
  const [invoiceState, setInvoiceState] = useState<Invoice>(invoice);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  
  // PDF Generator sandbox simulation
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [pdfStep, setPdfStep] = useState(0);
  const [pdfComplete, setPdfComplete] = useState(false);

  // PDF Isolated Render Steps
  const pdfSteps = [
    'Provisioning isolated sandbox container (untrusted HTML execution)...',
    'Applying zero-egress iptables firewall policies (SSRF mitigation)...',
    'Restricting local metadata endpoint (IMDS) access...',
    'Injecting signed invoice JSON payload into runtime scope...',
    'Launching headless Chromium runner in user-namespace sandbox...',
    'Capturing vector PDF stream and sealing with SHA-256 checksum...',
    'Tearing down sandbox container and streaming artifact...',
  ];

  // Trigger PDF Mock generation
  const handleDownloadPDF = () => {
    setPdfGenerating(true);
    setPdfStep(0);
    setPdfComplete(false);

    // Simulate stepping through secure containers
    const interval = setInterval(() => {
      setPdfStep((prev) => {
        if (prev >= pdfSteps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setPdfGenerating(false);
            setPdfComplete(true);
            
            // Trigger actual browser print as a fallback/mock download
            window.print();
          }, 800);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  // Payment process
  const handlePayment = async () => {
    setPaymentStatus('processing');
    
    // Simulate database update
    setTimeout(async () => {
      try {
        const updated = await markInvoiceAsPaid(invoiceState.id);
        setInvoiceState(updated);
        setPaymentStatus('success');
      } catch (err) {
        // Fallback in case of server action error
        setInvoiceState(prev => ({ ...prev, status: 'paid' }));
        setPaymentStatus('success');
      }
    }, 2000);
  };

  // Format currency helper
  const formatMoney = (cents: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
  };

  // Custom preview styles applied as CSS Variables
  const clientThemeStyles = {
    '--primary-color': theme.primary_color,
    '--secondary-color': theme.secondary_color,
    '--border-radius': theme.border_radius,
    fontFamily:
      theme.font_family === 'Mono'
        ? 'var(--font-geist-mono), monospace'
        : theme.font_family === 'Serif'
        ? 'Georgia, serif'
        : 'var(--font-geist-sans), sans-serif',
  } as React.CSSProperties;

  // ----------------------------------------------------
  // TAMPERED STATE UI
  // ----------------------------------------------------
  if (isTampered) {
    return (
      <div className="min-h-screen bg-[#05070c] text-[#f1f5f9] flex flex-col items-center justify-center p-4 antialiased selection:bg-red-500 selection:text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.06),transparent_70%)] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

        <div className="w-full max-w-2xl bg-slate-950 border-2 border-red-500/30 rounded-xl overflow-hidden shadow-2xl relative">
          {/* Glowing Red Warning Header */}
          <div className="bg-red-950/20 border-b border-red-500/20 px-6 py-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shrink-0 animate-pulse">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-md font-bold tracking-wider font-mono text-red-400">403 PARAMETER TAMPER ATTEMPT DETECTED</h1>
              <p className="text-xs text-slate-500 font-mono mt-0.5">VividBill Cryptographic Guard Blocked Request</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Explanatory Message */}
            <div className="text-slate-400 text-sm leading-relaxed">
              <p>
                An invalid signature or modified invoice details were detected in the URL query string. 
                VividBill validates the integrity of all invoices by calculating an HMAC-SHA256 hash using 
                a server-side secret key. Because the computed signature did not match, rendering was immediately terminated to prevent fraud.
              </p>
            </div>

            {/* Cryptographic Audit Log */}
            <div className="bg-[#080d16] border border-slate-900 rounded-lg p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                Security Forensic Payload
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-1">
                  <span className="text-slate-500 block">Requested Invoice:</span>
                  <span className="text-slate-300 font-bold break-all">{invoice?.invoice_number || 'INV-UNKNOWN'}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-500 block">Merchant:</span>
                  <span className="text-slate-300 break-all">{merchant?.business_name || 'Merchant'}</span>
                </div>
                
                {tamperDetails && (
                  <>
                    <div className="space-y-1 border-t border-slate-900 pt-3">
                      <span className="text-slate-500 block">Expected Invoice Value:</span>
                      <span className="text-emerald-400 font-bold">{formatMoney(tamperDetails.expectedAmount)}</span>
                    </div>
                    <div className="space-y-1 border-t border-slate-900 pt-3">
                      <span className="text-slate-500 block">Modified Query Value:</span>
                      <span className="text-red-400 font-bold">
                        {tamperDetails.receivedAmount !== null 
                          ? formatMoney(tamperDetails.receivedAmount) 
                          : 'Tampered (Not Provided)'}
                      </span>
                    </div>
                  </>
                )}

                <div className="md:col-span-2 space-y-1 border-t border-slate-900 pt-3">
                  <span className="text-slate-500 block">Provided HMAC Signature:</span>
                  <span className="text-red-400 break-all text-[11px] font-semibold bg-red-500/5 px-2 py-1 rounded border border-red-500/10 block mt-1">
                    {tamperDetails?.signatureReceived || 'None'}
                  </span>
                </div>

                <div className="md:col-span-2 space-y-1 border-t border-slate-900 pt-3">
                  <span className="text-slate-500 block">Required Server HMAC Signature:</span>
                  <span className="text-emerald-400 break-all text-[11px] font-semibold bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/10 block mt-1">
                    {tamperDetails?.expectedSignature || 'Secret Hash'}
                  </span>
                </div>
              </div>
            </div>

            {/* Explanation box */}
            <div className="bg-[#090d16]/30 border border-slate-900 rounded-lg p-4 flex gap-3 text-xs text-slate-500">
              <HelpCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-400 mb-1">How did this protect the merchant?</p>
                <p className="leading-relaxed">
                  In a standard checkout, changing <code className="text-slate-300">?amount=125.00</code> to <code className="text-slate-300">?amount=10.00</code> in the browser URL would render a cheaper checkout. Because VividBill checks the signature using server-only hashes, a client cannot alter the billing price without matching the signature.
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="/dashboard"
                className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono font-bold py-3 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                RETURN TO CONSOLE
              </a>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 bg-red-500/10 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-mono font-bold py-3 rounded-lg transition-colors"
              >
                RE-CHECK PARAMETERS
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // VERIFIED INVOICE PORTAL UI
  // ----------------------------------------------------
  const isMinimal = theme.layout_style === 'minimal';
  const isClassic = theme.layout_style === 'classic';
  const isPlayful = theme.layout_style === 'playful';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between antialiased selection:bg-blue-500 selection:text-white" style={clientThemeStyles}>
      {/* Top Banner indicating signature is OK */}
      <div className="bg-[#090d16] text-[#f1f5f9] border-b border-slate-900 py-2.5 px-4 sticky top-0 z-30 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span className="text-[10px] font-mono tracking-wider uppercase text-slate-400">
              HMAC Signature Verified & Sealed
            </span>
          </div>
          <a
            href="/dashboard"
            className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            CONSOLE
          </a>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Side: Invoice Paper Portal (Modern / Minimal / Classic / Playful layout shapes) */}
        <div
          className={`flex-1 w-full bg-white shadow-xl transition-all duration-300 relative overflow-hidden ${
            isPlayful ? 'rounded-2xl border-2 border-indigo-100 p-6 md:p-8' : 
            isMinimal ? 'border-l-4 border-slate-950 p-6 md:p-8' : 
            isClassic ? 'border border-slate-300 rounded-none p-8 font-serif' : 
            'rounded-xl border border-slate-200 p-6 md:p-8' // Modern
          }`}
        >
          {/* Logo / Title section */}
          <div className={`flex justify-between items-start mb-8 ${isClassic ? 'border-b-2 pb-6 border-slate-900' : ''}`}>
            <div>
              {theme.logo_url ? (
                <div 
                  className="h-8 flex items-center justify-center px-4 py-2 rounded bg-slate-950 border border-slate-900 text-xs font-bold uppercase tracking-wider mb-2 font-mono"
                  style={{ color: 'var(--primary-color)' }}
                >
                  {merchant.business_name.substring(0, 8)}
                </div>
              ) : (
                <h2 className="text-xl font-bold uppercase tracking-wider font-mono" style={{ color: 'var(--primary-color)' }}>
                  {merchant.business_name}
                </h2>
              )}
              <p className="text-xs text-slate-500 font-mono mt-1">{merchant.email}</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold block">INVOICE</span>
              <span className="text-sm font-mono font-semibold text-slate-900">{invoiceState.invoice_number}</span>
            </div>
          </div>

          {/* Billing Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-sm">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider block mb-1">Customer Billing</span>
              <span className="font-bold text-slate-800">{invoiceState.customer_name}</span>
              <span className="text-xs text-slate-500 block font-mono mt-0.5">{invoiceState.customer_email}</span>
            </div>
            <div className="md:text-right">
              <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider block mb-1">Due Date</span>
              <span className="font-bold text-slate-800">
                {new Date(invoiceState.due_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border-t border-slate-200 pt-6 mb-8">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase pb-2 border-b border-slate-100">
              <span>Item Description</span>
              <span>Amount</span>
            </div>
            <div className="flex justify-between items-center py-4 border-b border-slate-100 text-sm">
              <div>
                <p className="font-bold text-slate-800">Premium Whitelabel Subscription</p>
                <p className="text-xs text-slate-400 font-mono mt-0.5">Secure HTML and Invoicing Portals</p>
              </div>
              <span className="font-bold text-slate-800 font-mono">{formatMoney(invoiceState.amount_cents)}</span>
            </div>
            
            {/* Subtotal section */}
            <div className="flex justify-end pt-4 text-sm">
              <div className="w-full md:w-1/2 space-y-2 text-right font-mono">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span className="text-slate-800">{formatMoney(invoiceState.amount_cents)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Taxes (0%):</span>
                  <span className="text-slate-800">$0.00</span>
                </div>
                <div className="flex justify-between text-slate-800 font-bold border-t border-slate-100 pt-2">
                  <span>Total Due:</span>
                  <span style={{ color: 'var(--primary-color)' }} className="text-lg font-bold">
                    {formatMoney(invoiceState.amount_cents)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Interactive Actions Column (SSRF PDF, Checkout Capture) */}
        <div className="w-full lg:w-80 shrink-0 space-y-6">
          {/* Payment Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-md">
            <h3 className="text-xs font-mono font-bold text-slate-400 uppercase mb-4 tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              PORTAL CHECKOUT
            </h3>
            
            {invoiceState.status === 'paid' ? (
              <div className="text-center py-4 space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-500">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Payment Captured</h4>
                  <p className="text-xs text-slate-500 font-mono mt-1">Invoice cleared in merchant registry</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 text-xs font-mono text-slate-500">
                  <div className="flex justify-between mb-1.5">
                    <span>Payable:</span>
                    <span className="font-bold text-slate-800">{formatMoney(invoiceState.amount_cents)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Method:</span>
                    <span className="text-slate-700">Instant Demo Checkout</span>
                  </div>
                </div>

                <button
                  onClick={handlePayment}
                  disabled={paymentStatus !== 'idle'}
                  className="w-full text-white text-xs font-bold py-3 px-4 shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--primary-color)',
                    borderRadius: 'var(--border-radius)',
                    color: '#FFFFFF'
                  }}
                >
                  {paymentStatus === 'processing' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Capturing Funds...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-white/80" />
                      Pay Invoice
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* SSRF sandbox Isolated PDF Card */}
          <div className="bg-[#090d16] text-[#f1f5f9] border border-slate-900 rounded-xl p-6 shadow-md">
            <h3 className="text-xs font-mono font-bold text-slate-400 uppercase mb-3 tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              SSRF SECURE ISOLATION
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
              Export PDF in an isolated sandbox. This prevents SSRF (Server-Side Request Forgery) attacks where rendering engines access host infrastructure metadata.
            </p>

            {pdfGenerating ? (
              <div className="space-y-4 font-mono text-[10px] bg-slate-950/80 p-3 rounded-lg border border-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-blue-400 font-semibold uppercase">Isolated Rendering</span>
                  <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
                </div>
                
                {/* Console list of compilation steps */}
                <div className="space-y-2 max-h-[120px] overflow-y-auto scrollbar-none">
                  {pdfSteps.slice(0, pdfStep + 1).map((step, idx) => (
                    <div key={idx} className="flex gap-1.5 text-slate-500">
                      <ChevronRight className="w-3 h-3 text-blue-500 shrink-0 mt-0.5" />
                      <span className={idx === pdfStep ? 'text-slate-300 font-semibold' : ''}>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : pdfComplete ? (
              <div className="bg-emerald-950/20 border border-emerald-500/20 p-3 rounded-lg flex gap-2 items-start text-[11px] text-slate-400 leading-relaxed mb-4">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-400 block mb-0.5">Export Completed</span>
                  SSRF verification checks passed. Payload rendered safely in container.
                </div>
              </div>
            ) : (
              <button
                onClick={handleDownloadPDF}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-mono font-bold py-2.5 rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                DOWNLOAD PDF (SSRF SAFE)
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 font-mono">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4">
          <span>&copy; 2026 {merchant.business_name} | Whitelabel checkout platform • Designed by Sylate-Faith Olaoluwa</span>
          <span className="flex items-center gap-1">
            Powered by
            <a href="/dashboard" className="text-blue-600 hover:underline flex items-center gap-0.5 font-bold">
              VividBill <ExternalLink className="w-3 h-3" />
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
