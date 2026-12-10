'use client';

import React, { useState } from 'react';
import { BookingRecord, FACILITIES, formatCurrency, formatTime } from '@/lib/arcade-data';
import { Copy, Check, MessageSquare, ExternalLink, X } from 'lucide-react';

interface WhatsAppModalProps {
  booking: BookingRecord;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({ booking, onClose }) => {
  const fac = FACILITIES[booking.facilityId];
  const dateFormatted = new Date(booking.dateIso + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });

  const equipmentText =
    booking.equipment && booking.equipment.length > 0
      ? `\nGear reserved: ${booking.equipment.map((e) => e.name).join(', ')}`
      : '';

  const messageText = `*The Arcade – Slot Confirmed!* 🏅
Booking ID: #${booking.id}
Facility: ${fac.name} ${fac.icon}
Date: ${dateFormatted}
Time: ${formatTime(booking.startMin)} to ${formatTime(booking.endMin)}${equipmentText}
Paid: ${formatCurrency(booking.paid)} (${booking.isDeposit ? '50% Deposit' : 'Full Payment'})

📍 Venue: The Arcade Sports Complex
👉 Show your Booking ID #${booking.id} at the desk. See you on the pitch!`;

  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsAppSend = () => {
    const encoded = encodeURIComponent(messageText);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a]/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#fffaf0] w-full max-w-md rounded-3xl p-6 sm:p-7 space-y-6 max-h-[92vh] overflow-y-auto border border-[#e5e5e5] shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-[#ebe6d6]">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-full bg-[#22c55e]/20 text-[#22c55e]">
              <MessageSquare className="w-4 h-4" />
            </span>
            <h3 className="text-xl font-medium tracking-tight text-[#0a0a0a]">
              WhatsApp Notification Simulator
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#faf5e8] text-[#6a6a6a] hover:text-[#0a0a0a] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#6a6a6a]">
          This simulates the automated WhatsApp confirmation sent to +91 {booking.phone}. You can
          also copy or forward this message to your teammates.
        </p>

        {/* WhatsApp Chat Bubble Simulation */}
        <div className="bg-[#e5ddd5] rounded-2xl p-4 shadow-inner space-y-2">
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl rounded-tl-none p-4 max-w-[90%] shadow-sm text-xs leading-relaxed text-[#111b21] space-y-1.5 border border-[#d1d7db]">
              <div className="font-bold text-[#128c7e] text-xs">The Arcade Official</div>
              <div className="whitespace-pre-line font-sans">{messageText}</div>
              <div className="text-[10px] text-[#667781] text-right pt-1 flex items-center justify-end gap-1">
                <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="text-[#53bdeb]">✓✓</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleCopy}
              className="py-3 px-3 rounded-xl border border-[#e5e5e5] bg-white hover:bg-[#faf5e8] text-xs font-semibold text-[#0a0a0a] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-[#22c55e]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>

            <button
              onClick={handleWhatsAppSend}
              className="py-3 px-3 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Share via WhatsApp</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#0a0a0a] text-white text-xs font-semibold hover:bg-[#222] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
