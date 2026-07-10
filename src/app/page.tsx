import React from 'react';
import {
  Shield,
  Lock,
  Paintbrush,
  Terminal,
  ArrowRight,
  AlertTriangle,
  FileText,
  Key,
  Database
} from 'lucide-react';
import { generateHmac } from '@/lib/crypto';

export default function Home() {
  // Generate valid test signature dynamically on load so it always matches the secret
  const testInvoiceId = 'e6f18392-f672-4682-990c-a11122233344';
  const testAmountCents = 4999; // $49.99
  const validSig = generateHmac(testInvoiceId, testAmountCents);

  const secureLink = `/invoice/${testInvoiceId}?sig=${validSig}`;
  const tamperedLink = `/invoice/${testInvoiceId}?sig=${validSig}&amount=499`; // changed amount to $4.99

  return (
    <div className="min-h-screen bg-[#07090e] text-[#f1f5f9] antialiased selection:bg-blue-500 selection:text-white relative overflow-hidden flex flex-col justify-between">
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.08),transparent_50%)] pointer-events-none"></div>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

      {/* Navbar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-20 flex items-center justify-between border-b border-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/10">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight text-white flex items-center gap-1.5 font-mono">
              VividBill
            </h1>
            <p className="text-[10px] text-slate-500 font-mono leading-none">Security Showroom</p>
          </div>
        </div>

        <a
          href="/dashboard"
          className="text-xs font-mono text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700 px-3.5 py-2 rounded-lg bg-slate-950/40 transition-all flex items-center gap-1.5"
        >
          Merchant Console
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 md:py-24 flex-grow flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero text */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono">
              <Key className="w-3.5 h-3.5" />
              HMAC-SHA256 Cryptographic Integrity Guard
            </div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Threat-Resistant <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-blue-500">
                Zero-Trust Invoicing
              </span>
            </h2>

            <p className="text-slate-400 text-md md:text-lg max-w-xl leading-relaxed">
              VividBill is a whitelabel invoicing engine featuring server-signed HMAC parameter validation to secure checkout pages from client parameter tampering (e.g. price altering).
            </p>

            {/* CTA Group */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a
                href="/dashboard"
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-mono font-bold text-sm px-6 py-3.5 rounded-lg shadow-xl shadow-blue-600/10 hover:shadow-blue-600/25 transition-all"
              >
                ENTER MERCHANT CONSOLE
                <Terminal className="w-4 h-4" />
              </a>

              <a
                href={secureLink}
                className="flex items-center justify-center gap-2 bg-[#090d16] hover:bg-slate-900 border border-slate-800 text-slate-300 font-mono text-sm px-6 py-3.5 rounded-lg transition-all"
              >
                DEMO CUSTOMER PAYPORTAL
              </a>
            </div>

            {/* Quick Warning Simulator demo buttons */}
            <div className="pt-8 border-t border-slate-900 max-w-xl">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-3">Live Security Sandbox Controls</p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={secureLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-mono transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  Test Valid Checkout (200 OK)
                </a>
                <a
                  href={tamperedLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-mono transition-all animate-pulse"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Simulate Price Tamper (403 Blocked)
                </a>
              </div>
            </div>
          </div>

          {/* Feature Grid Right Side */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <div className="bg-[#090d16]/50 border border-slate-900 rounded-xl p-6 relative group hover:border-slate-800 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4 border border-blue-500/20">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-md font-bold text-white font-mono uppercase mb-2">Parameter Tamper Prevention</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Prevents fraud in payment systems by cryptographically verifying URL query payloads against HMAC signatures before rendering portals.
              </p>
            </div>

            <div className="bg-[#090d16]/50 border border-slate-900 rounded-xl p-6 relative group hover:border-slate-800 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4 border border-indigo-500/20">
                <Paintbrush className="w-5 h-5" />
              </div>
              <h3 className="text-md font-bold text-white font-mono uppercase mb-2">Whitelabel Compilation</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Allows merchants to tailor portals dynamically. Adapts layouts, typography, borders, and color tokens instantly inside viewport sandboxes.
              </p>
            </div>

            <div className="bg-[#090d16]/50 border border-slate-900 rounded-xl p-6 relative group hover:border-slate-800 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4 border border-emerald-500/20">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-md font-bold text-white font-mono uppercase mb-2">Supabase Dual-Mode Data</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Seamless local file storage fallback lets you run the app zero-config in dev environments, matching production schema layouts.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/50 py-6 text-center text-xs text-slate-600 font-mono max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        Designed by Sylate-Faith Olaoluwa for elite developer portfolios. Backed by HMAC signatures and sandboxed container emulation.
      </footer>
    </div>
  );
}

// Simple internal icon component for checklist checkmark
function Check(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
