'use client';

import React from 'react';
import {
  FACILITIES,
  formatCurrency,
  formatTime,
  getDayLabel,
  getSlotPrice,
  getSlotsForFacility
} from '@/lib/arcade-data';
import { ArrowRight, Clock, ShieldCheck, Zap, Sparkles } from 'lucide-react';

interface LandingHeroProps {
  onSelectFacility: (facId: 'turf' | 'badm' | 'pick' | 'bowl') => void;
  onQuickBook: (facId: 'turf' | 'badm' | 'pick' | 'bowl', dayIdx: number, startMin: number) => void;
  onNavigate: (view: 'land' | 'book' | 'academy' | 'my' | 'admin') => void;
  isSlotFree: (facId: string, day: Date, min: number) => boolean;
  days: Date[];
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onSelectFacility,
  onQuickBook,
  onNavigate,
  isSlotFree,
  days
}) => {
  // Find up to 4 quick free slots across facilities
  const quickSlots: Array<{
    facId: 'turf' | 'badm' | 'pick' | 'bowl';
    dayIdx: number;
    startMin: number;
    price: number;
  }> = [];

  const facilityKeys: Array<'turf' | 'badm' | 'pick' | 'bowl'> = ['turf', 'badm', 'pick', 'bowl'];

  for (const dayIdx of [0, 1]) {
    const d = days[dayIdx];
    if (!d) continue;
    for (const facId of facilityKeys) {
      if (quickSlots.length >= 4) break;
      const allMins = getSlotsForFacility(facId);
      const freeMin = allMins.find((m) => isSlotFree(facId, d, m));
      if (freeMin !== undefined) {
        quickSlots.push({
          facId,
          dayIdx,
          startMin: freeMin,
          price: getSlotPrice(facId, d, freeMin)
        });
      }
    }
  }

  return (
    <div className="space-y-16 sm:space-y-24 py-8 sm:py-14">
      {/* Hero Section */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#a4d4c5]/40 text-[#0a0a0a] text-xs font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
              <span>Open daily · 6 AM to 11 PM</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#0a0a0a] leading-[1.05]">
              Play more. <br className="hidden sm:inline" />
              Book in two minutes.
            </h1>

            <p className="text-lg text-[#3a3a3a] max-w-xl leading-relaxed">
              The Arcade is your neighbourhood turf, badminton hall, pickleball court and automated
              cricket bowling nets. Check live slots, hold for 10 minutes, pay and walk in.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('book')}
                className="px-6 py-3.5 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <span>Book a slot</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('academy')}
                className="px-5 py-3.5 rounded-xl border border-[#e5e5e5] bg-[#fffaf0] hover:bg-[#faf5e8] text-[#0a0a0a] font-semibold text-sm transition-colors cursor-pointer"
              >
                Join Sports Academy
              </button>
            </div>

            {/* Facts strip */}
            <div className="flex flex-wrap items-center gap-6 sm:gap-10 pt-4 border-t border-[#ebe6d6]">
              <div>
                <span className="block text-2xl sm:text-3xl font-medium text-[#0a0a0a] tracking-tight">4</span>
                <span className="text-xs text-[#6a6a6a]">Facilities</span>
              </div>
              <div className="h-8 w-px bg-[#ebe6d6]" />
              <div>
                <span className="block text-2xl sm:text-3xl font-medium text-[#0a0a0a] tracking-tight">{formatCurrency(300)}</span>
                <span className="text-xs text-[#6a6a6a]">Starting price</span>
              </div>
              <div className="h-8 w-px bg-[#ebe6d6]" />
              <div>
                <span className="block text-2xl sm:text-3xl font-medium text-[#0a0a0a] tracking-tight">10 min</span>
                <span className="text-xs text-[#6a6a6a]">Guaranteed slot hold</span>
              </div>
              <div className="h-8 w-px bg-[#ebe6d6]" />
              <div>
                <span className="block text-2xl sm:text-3xl font-medium text-[#0a0a0a] tracking-tight">WhatsApp</span>
                <span className="text-xs text-[#6a6a6a]">Instant pass & pass code</span>
              </div>
            </div>
          </div>

          {/* Right Hero Video Column */}
          <div className="lg:col-span-5">
            <div className="relative w-full aspect-square max-w-[460px] mx-auto rounded-3xl bg-[#0a0a0a] border border-[#ebe6d6] overflow-hidden shadow-lg p-6 flex flex-col justify-between group">
              {/* Looped & Muted Hero Video */}
              <video
                src="/hero.mp4"
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Subtle gradient vignette for contrast and badge legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30 pointer-events-none" />

              {/* Floating Live Badges */}
              <div className="relative z-10 flex justify-end">
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#e8b94a] text-[#0a0a0a] shadow-md border border-[#e8b94a]">
                  Peak 5–10 PM
                </span>
              </div>

              <div className="relative z-10 flex justify-start">
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#ff4d8b] text-white shadow-md border border-[#ff4d8b]">
                  Today 7:00 PM · Free
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* "Open Right Now" Live Slot Strip */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="bg-[#fffaf0] border border-[#e5e5e5] rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-xl font-medium text-[#0a0a0a]">Open right now</h3>
              <p className="text-xs text-[#6a6a6a]">Next free court or turf slot — tap to reserve instantly</p>
            </div>
            <button
              onClick={() => onNavigate('book')}
              className="text-xs font-semibold text-[#0a0a0a] hover:underline self-start sm:self-auto cursor-pointer flex items-center gap-1"
            >
              <span>See full 9-day schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {quickSlots.map((item, idx) => {
              const fac = FACILITIES[item.facId];
              const day = days[item.dayIdx];
              return (
                <button
                  key={idx}
                  onClick={() => onQuickBook(item.facId, item.dayIdx, item.startMin)}
                  className="p-4 rounded-xl bg-[#faf5e8] hover:bg-[#ebe6d6] border border-[#ebe6d6] text-left transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex flex-col justify-between gap-3 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg">{fac.icon}</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#a4d4c5] text-[#0a0a0a]">
                      Free
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[#0a0a0a] group-hover:text-[#1a3a3a] transition-colors">
                      {fac.name}
                    </h4>
                    <p className="text-xs text-[#6a6a6a]">
                      {getDayLabel(day, item.dayIdx)} · {formatTime(item.startMin)}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#ebe6d6] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0a0a0a]">{formatCurrency(item.price)}</span>
                    <span className="text-[11px] text-[#6a6a6a] group-hover:translate-x-0.5 transition-transform">
                      Book slot →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* "Pick Your Game" Facility Cards */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#0a0a0a]">
            Pick your game
          </h2>
          <p className="text-sm text-[#6a6a6a] mt-1">
            Choose from cricket turf, indoor wooden courts, pickleball, and bowling nets
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.values(FACILITIES).map((fac) => (
            <button
              key={fac.id}
              onClick={() => onSelectFacility(fac.id)}
              className={`${fac.colorClass} rounded-2xl p-6 sm:p-7 text-left flex flex-col justify-between min-h-[300px] shadow-sm hover:scale-[1.01] transition-transform cursor-pointer group`}
            >
              <div className="space-y-3">
                <span className="text-4xl block">{fac.icon}</span>
                <h3 className="text-2xl font-medium tracking-tight leading-snug">
                  {fac.name}
                </h3>
                <p className="text-xs opacity-85 leading-relaxed">
                  {fac.desc}
                </p>
              </div>

              <div className="pt-6 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {fac.features.slice(0, 2).map((feat, fi) => (
                    <span
                      key={fi}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs font-medium"
                    >
                      {feat}
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-current/20 flex items-center justify-between text-xs font-semibold">
                  <span>From {formatCurrency(fac.offPeakPrice)} / {fac.unit}</span>
                  <span className="group-hover:translate-x-1 transition-transform">Book →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Simple, Per-Hour Pricing Section */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#0a0a0a]">
            Simple, per-hour pricing
          </h2>
          <p className="text-sm text-[#6a6a6a] mt-1">
            Transparent rates with no membership lock-in. Equipment rentals available at checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Off-peak card */}
          <div className="bg-[#fffaf0] border border-[#e5e5e5] rounded-2xl p-7 space-y-6 shadow-sm">
            <div>
              <div className="inline-block px-2.5 py-1 rounded-md bg-[#a4d4c5]/40 text-[#0a0a0a] text-xs font-semibold mb-2">
                Off-Peak Rates
              </div>
              <h3 className="text-2xl font-medium text-[#0a0a0a]">Weekdays before 5 PM</h3>
              <p className="text-xs text-[#6a6a6a] mt-1">
                Perfect for practice drills, afternoon games, and casual hit-outs.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {Object.values(FACILITIES).map((f) => (
                <div key={f.id} className="flex items-center justify-between py-2 border-b border-[#ebe6d6] text-sm">
                  <span className="font-medium text-[#0a0a0a]">{f.name}</span>
                  <span className="font-semibold text-[#0a0a0a]">{formatCurrency(f.offPeakPrice)} / {f.unit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Peak card */}
          <div className="bg-[#1a3a3a] text-white rounded-2xl p-7 space-y-6 shadow-sm">
            <div>
              <div className="inline-block px-2.5 py-1 rounded-md bg-[#ffb084] text-[#0a0a0a] text-xs font-semibold mb-2">
                Peak Rates
              </div>
              <h3 className="text-2xl font-medium text-white">Evenings & Weekends</h3>
              <p className="text-xs opacity-80 mt-1">
                Weekdays 5 PM to 11 PM and all day Saturday and Sunday. Floodlit courts.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {Object.values(FACILITIES).map((f) => (
                <div key={f.id} className="flex items-center justify-between py-2 border-b border-white/15 text-sm">
                  <span className="font-medium text-white">{f.name}</span>
                  <span className="font-semibold text-white">{formatCurrency(f.peakPrice)} / {f.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Healthy Sports Academy Banner */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="bg-[#e8b94a] rounded-3xl p-8 sm:p-12 text-[#0a0a0a] flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-sm">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#0a0a0a] text-white text-xs font-semibold">
              Certified Coaching
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight">
              Healthy Sports Academy
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#0a0a0a]/90">
              Coaching for kids and adults in basketball, football, cricket, skating, and badminton.
              Experienced NIS-certified coaches, small batches with attendance logs and fee receipts online.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onNavigate('academy')}
              className="px-6 py-3.5 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors shadow-sm cursor-pointer whitespace-nowrap text-center"
            >
              Enrol a student →
            </button>
          </div>
        </div>
      </section>

      {/* How Booking Works 3-Step */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#0a0a0a]">
            How booking works
          </h2>
          <p className="text-sm text-[#6a6a6a] mt-1">
            Simple 3-step checkout with instant WhatsApp confirmation
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#f5f0e0] rounded-2xl p-6 space-y-3 border border-[#ebe6d6]">
            <div className="w-8 h-8 rounded-full bg-[#0a0a0a] text-white text-sm font-semibold flex items-center justify-center">
              1
            </div>
            <h3 className="text-xl font-medium text-[#0a0a0a]">Choose</h3>
            <p className="text-xs text-[#3a3a3a] leading-relaxed">
              Pick a facility, choose from 9 days, then select your entry and end time. Free slots update live.
            </p>
          </div>

          <div className="bg-[#f5f0e0] rounded-2xl p-6 space-y-3 border border-[#ebe6d6]">
            <div className="w-8 h-8 rounded-full bg-[#0a0a0a] text-white text-sm font-semibold flex items-center justify-center">
              2
            </div>
            <h3 className="text-xl font-medium text-[#0a0a0a]">Hold</h3>
            <p className="text-xs text-[#3a3a3a] leading-relaxed">
              Verify your mobile number. Your chosen slot is held for 10 minutes so nobody else can take it while you pay.
            </p>
          </div>

          <div className="bg-[#f5f0e0] rounded-2xl p-6 space-y-3 border border-[#ebe6d6]">
            <div className="w-8 h-8 rounded-full bg-[#0a0a0a] text-white text-sm font-semibold flex items-center justify-center">
              3
            </div>
            <h3 className="text-xl font-medium text-[#0a0a0a]">Play</h3>
            <p className="text-xs text-[#3a3a3a] leading-relaxed">
              Pay by UPI, card, or deposit. Get an instant match pass with a QR code and automated WhatsApp confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="bg-[#faf5e8] border border-[#ebe6d6] rounded-3xl p-8 sm:p-14 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-medium text-[#0a0a0a] tracking-tight max-w-xl mx-auto">
            Turn your free evening into a game.
          </h2>
          <p className="text-sm text-[#6a6a6a] max-w-md mx-auto">
            Whether you want a quick 30-min session on the bowling machine or a 2-hour turf cricket match with friends.
          </p>
          <button
            onClick={() => onNavigate('book')}
            className="px-8 py-3.5 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors shadow-sm cursor-pointer"
          >
            Book your slot now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5e5e5] bg-[#faf5e8] pt-12 pb-16">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div className="space-y-2">
              <h4 className="font-semibold text-[#0a0a0a]">The Arcade</h4>
              <p className="text-xs text-[#6a6a6a] leading-relaxed">
                360 Cricket Turf, Badminton Hall, Pickleball Court & Healthy Sports Academy.
              </p>
              <p className="text-xs text-[#6a6a6a] pt-2">
                Open 6:00 AM – 11:00 PM Daily
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#0a0a0a]">Facilities</h4>
              <ul className="text-xs text-[#6a6a6a] space-y-1.5">
                <li><button onClick={() => onSelectFacility('turf')} className="hover:underline">360 Cricket Turf</button></li>
                <li><button onClick={() => onSelectFacility('badm')} className="hover:underline">Badminton Hall</button></li>
                <li><button onClick={() => onSelectFacility('pick')} className="hover:underline">Pickleball Court</button></li>
                <li><button onClick={() => onSelectFacility('bowl')} className="hover:underline">Bowling Machine</button></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#0a0a0a]">Sports Academy</h4>
              <ul className="text-xs text-[#6a6a6a] space-y-1.5">
                <li><button onClick={() => onNavigate('academy')} className="hover:underline">Cricket Coaching</button></li>
                <li><button onClick={() => onNavigate('academy')} className="hover:underline">Football Training</button></li>
                <li><button onClick={() => onNavigate('academy')} className="hover:underline">Basketball Batches</button></li>
                <li><button onClick={() => onNavigate('academy')} className="hover:underline">Speed Skating</button></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#0a0a0a]">Customer Care</h4>
              <ul className="text-xs text-[#6a6a6a] space-y-1.5">
                <li><button onClick={() => onNavigate('my')} className="hover:underline">My Bookings</button></li>
                <li><span className="text-[#6a6a6a]">Cancellation rules (100% &gt;24h)</span></li>
                <li><span className="text-[#6a6a6a]">WhatsApp Desk: +91 98765 43210</span></li>
                <li><button onClick={() => onNavigate('admin')} className="text-xs font-semibold text-[#1a3a3a] hover:underline">Admin Console →</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-[#ebe6d6] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6a6a6a] gap-3">
            <p>© {new Date().getFullYear()} The Arcade Sports Complex. All rights reserved.</p>
            <p className="text-[11px]">Interactive sports venue management demo with slot holds, tickets & academy tools.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
