import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Mail, MapPin, Phone } from 'lucide-react';

export const Footer: React.FC = () => (
  <footer className="border-t border-gray-200 bg-[#172B2A] text-white">
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#228B57] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight">LASTBITE</p>
              <p className="text-xs text-[#EAF5ED]/80">Rescue Food. Save More.</p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-white/75">
            Platform digital food rescue marketplace yang menghubungkan pelaku usaha makanan di Kota Denpasar dengan konsumen untuk memanfaatkan makanan surplus yang aman dan layak dikonsumsi.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white">Navigasi</h4>
          <ul className="mt-3 space-y-2 text-xs text-white/75">
            <li><Link to="/explore" className="hover:text-white">Explore Food</Link></li>
            <li><Link to="/nearby" className="hover:text-white">Nearby Discovery</Link></li>
            <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
            <li><Link to="/impact" className="hover:text-white">Our Impact</Link></li>
            <li><Link to="/donations" className="hover:text-white">Food Donation Channel</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white">Mitra & Akses Demo</h4>
          <ul className="mt-3 space-y-2 text-xs text-white/75">
            <li><Link to="/partner" className="hover:text-white">Become a Partner</Link></li>
            <li><Link to="/login" className="hover:text-white">Demo Login (Customer / Merchant / Admin)</Link></li>
            <li><Link to="/customer" className="hover:text-white">Customer Dashboard</Link></li>
            <li><Link to="/merchant" className="hover:text-white">Merchant Dashboard</Link></li>
            <li><Link to="/admin" className="hover:text-white">Admin Panel</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white">Kontak Pilot (Demo)</h4>
          <ul className="mt-3 space-y-2.5 text-xs text-white/75">
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#F4A340]" />
              <span>Kawasan Renon & Panjer, Kota Denpasar, Bali (Pilot Demo)</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#F4A340]" />
              <span>hello@lastbite.demo</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#F4A340]" />
              <span>+62 361 000 2026 (Demo)</span>
            </li>
          </ul>
          <div className="mt-4 flex gap-2 text-[11px] text-white/70">
            <span className="rounded-lg border border-white/15 px-2.5 py-1">@lastbite.bali (IG)</span>
            <span className="rounded-lg border border-white/15 px-2.5 py-1">@lastbite.id (TikTok)</span>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
        <p>© 2026 LASTBITE Prototype — Disusun untuk Presentasi Kompetisi Business Model Canvas (BMC).</p>
        <p>Seluruh transaksi, harga, dan metrik di website ini adalah simulasi DEMO.</p>
      </div>
    </div>
  </footer>
);
