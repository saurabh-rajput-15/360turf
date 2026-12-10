'use client';

import React from 'react';
import {
  BookingRecord,
  FACILITIES,
  formatCurrency,
  formatTime
} from '@/lib/arcade-data';
import { Printer, Share2, CheckCircle2, X, MapPin, Calendar, Clock, Ticket } from 'lucide-react';

interface TicketPassModalProps {
  booking: BookingRecord;
  onClose: () => void;
  onOpenWhatsApp: (booking: BookingRecord) => void;
}

export const TicketPassModal: React.FC<TicketPassModalProps> = ({
  booking,
  onClose,
  onOpenWhatsApp
}) => {
  const fac = FACILITIES[booking.facilityId];
  const dateFormatted = new Date(booking.dateIso + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a]/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#fffaf0] w-full max-w-md rounded-3xl p-6 sm:p-7 space-y-6 max-h-[95vh] overflow-y-auto border border-[#e5e5e5] shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-[#ebe6d6]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#22c55e]" />
            <h3 className="text-xl font-medium tracking-tight text-[#0a0a0a]">
              Booking Confirmed
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#faf5e8] text-[#6a6a6a] hover:text-[#0a0a0a] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Ticket Card */}
        <div
          id="printable-ticket"
          className="bg-white rounded-2xl p-6 border-2 border-dashed border-[#ebe6d6] shadow-sm space-y-5 text-[#0a0a0a]"
        >
          {/* Header of Pass */}
          <div className="flex items-start justify-between border-b border-[#ebe6d6] pb-4">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#ff4d8b]" />
                <span className="font-bold text-base tracking-tight text-[#0a0a0a]">
                  The Arcade
                </span>
              </div>
              <span className="text-[11px] text-[#6a6a6a] block mt-0.5">
                Official Entry Match Pass
              </span>
            </div>
            <div className="text-right">
              <span className="block text-xs font-mono font-bold text-[#1a3a3a]">
                #{booking.id}
              </span>
              <span className="text-[10px] text-[#22c55e] font-semibold uppercase">
                {booking.status}
              </span>
            </div>
          </div>

          {/* Facility & Time */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{fac.icon}</span>
              <div>
                <h4 className="font-bold text-lg leading-tight text-[#0a0a0a]">
                  {fac.name}
                </h4>
                <div className="text-xs text-[#6a6a6a] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />
                  <span>Court / Pitch Area A · The Arcade Complex</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#faf5e8]">
                <div className="text-[#6a6a6a] text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>Match Date</span>
                </div>
                <div className="font-semibold text-[#0a0a0a] mt-0.5">
                  {dateFormatted}
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#faf5e8]">
                <div className="text-[#6a6a6a] text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Slot Time</span>
                </div>
                <div className="font-semibold text-[#0a0a0a] mt-0.5">
                  {formatTime(booking.startMin)} – {formatTime(booking.endMin)}
                </div>
              </div>
            </div>
          </div>

          {/* Equipment rented */}
          {booking.equipment && booking.equipment.length > 0 && (
            <div className="p-2.5 rounded-xl bg-[#a4d4c5]/25 border border-[#a4d4c5]/50 text-xs">
              <span className="font-semibold text-[#0a0a0a] block mb-1">
                Equipment Reserved:
              </span>
              <ul className="list-disc list-inside space-y-0.5 text-[#3a3a3a] text-[11px]">
                {booking.equipment.map((eq, i) => (
                  <li key={i}>
                    {eq.name} ({formatCurrency(eq.price)})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Payment summary */}
          <div className="pt-2 border-t border-[#ebe6d6] text-xs space-y-1">
            <div className="flex justify-between text-[#6a6a6a]">
              <span>Customer</span>
              <span className="font-medium text-[#0a0a0a]">{booking.customerName || 'Player'} (+91 {booking.phone})</span>
            </div>
            <div className="flex justify-between text-[#6a6a6a]">
              <span>Payment status</span>
              <span className="font-semibold text-[#0a0a0a]">
                {booking.isDeposit
                  ? `Deposit Paid: ${formatCurrency(booking.paid)} of ${formatCurrency(booking.amount)}`
                  : `Full Paid: ${formatCurrency(booking.paid)}`}
              </span>
            </div>
          </div>

          {/* Barcode Mock */}
          <div className="pt-2 text-center space-y-1">
            <div className="h-10 w-full flex items-center justify-center gap-1 opacity-80 overflow-hidden">
              {Array.from({ length: 42 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-[#0a0a0a] h-full"
                  style={{ width: `${(i % 3) + 1.5}px` }}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono text-[#6a6a6a]">
              SCAN AT FRONT DESK FOR ENTRY
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handlePrint}
              className="py-3 px-4 rounded-xl border border-[#e5e5e5] bg-white hover:bg-[#faf5e8] text-xs font-semibold text-[#0a0a0a] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={() => onOpenWhatsApp(booking)}
              className="py-3 px-4 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Share</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#0a0a0a] text-white text-xs font-semibold hover:bg-[#222] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
