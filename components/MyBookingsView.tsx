'use client';

import React, { useState } from 'react';
import {
  ACADEMY_SPORTS,
  AcademyEnrolment,
  BookingRecord,
  FACILITIES,
  StudentNote,
  formatCurrency,
  formatTime,
  getRefundPercentage
} from '@/lib/arcade-data';
import { Ticket, Share2, AlertCircle, Calendar, Clock, CheckCircle2, XCircle, Award, MessageSquare } from 'lucide-react';

interface MyBookingsViewProps {
  userPhone: string | null;
  bookings: BookingRecord[];
  enrolments: AcademyEnrolment[];
  coachNotes: Record<string, StudentNote[]>;
  onOpenTicket: (booking: BookingRecord) => void;
  onOpenWhatsApp: (booking: BookingRecord) => void;
  onCancelBooking: (bookingId: string) => void;
  onLoginRequest: () => void;
  onNavigate: (view: 'land' | 'book' | 'academy' | 'my' | 'admin') => void;
}

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  userPhone,
  bookings,
  enrolments,
  coachNotes,
  onOpenTicket,
  onOpenWhatsApp,
  onCancelBooking,
  onLoginRequest,
  onNavigate
}) => {
  const [filterPhone, setFilterPhone] = useState(userPhone || '');

  // Filter bookings and enrolments by active user or searched phone
  const activePhone = userPhone || filterPhone.trim();

  const myBookings = bookings.filter(
    (b) => activePhone && (b.phone === activePhone || (activePhone.length === 10 && b.phone.endsWith(activePhone)))
  );

  const myEnrolments = enrolments.filter(
    (e) => activePhone && (e.guardianPhone === activePhone || (activePhone.length === 10 && e.guardianPhone.endsWith(activePhone)))
  );

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-8 space-y-10 pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#ebe6d6]">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#0a0a0a]">
            My Bookings &amp; Passes
          </h1>
          <p className="text-xs text-[#6a6a6a] mt-1">
            Access your entry match passes, receipts, WhatsApp notifications, and cancellation options.
          </p>
        </div>

        {/* Phone Filter Switcher */}
        <div className="flex items-center gap-2">
          {userPhone ? (
            <div className="px-3.5 py-1.5 rounded-full bg-[#faf5e8] border border-[#ebe6d6] text-xs font-semibold text-[#0a0a0a]">
              Viewing for: +91 {userPhone}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="tel"
                placeholder="Search by 10-digit phone"
                value={filterPhone}
                onChange={(e) => setFilterPhone(e.target.value.replace(/\D/g, ''))}
                className="px-3 py-1.5 rounded-xl border border-[#e5e5e5] bg-white text-xs text-[#0a0a0a]"
              />
              <button
                onClick={onLoginRequest}
                className="px-3 py-1.5 rounded-xl bg-[#0a0a0a] text-white text-xs font-semibold hover:bg-[#222] transition-colors cursor-pointer"
              >
                Log In
              </button>
            </div>
          )}
        </div>
      </div>

      {/* When no records exist */}
      {myBookings.length === 0 && myEnrolments.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#faf5e8] border border-[#ebe6d6] text-center space-y-4 max-w-xl mx-auto">
          <Ticket className="w-10 h-10 text-[#6a6a6a] mx-auto opacity-70" />
          <h3 className="text-xl font-medium text-[#0a0a0a]">No bookings found</h3>
          <p className="text-xs text-[#6a6a6a] leading-relaxed">
            {activePhone
              ? `No active bookings or academy enrollments registered under +91 ${activePhone}.`
              : 'Sign in with your mobile number to view your court match passes and receipts.'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('book')}
              className="px-5 py-2.5 rounded-xl bg-[#0a0a0a] text-white text-xs font-semibold hover:bg-[#222] cursor-pointer"
            >
              Book a slot now
            </button>
            <button
              onClick={() => onNavigate('academy')}
              className="px-5 py-2.5 rounded-xl border border-[#e5e5e5] bg-white text-xs font-semibold text-[#0a0a0a] hover:bg-[#faf5e8] cursor-pointer"
            >
              Join Sports Academy
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Facility Bookings Section */}
          {myBookings.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-medium text-[#0a0a0a] flex items-center gap-2">
                <span>Facility Bookings</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#faf5e8] border border-[#ebe6d6]">
                  {myBookings.length}
                </span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myBookings.map((b) => {
                  const fac = FACILITIES[b.facilityId];
                  const refundPct = getRefundPercentage(b);
                  const isConfirmed = b.status === 'confirmed';

                  return (
                    <div
                      key={b.id}
                      className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e5e5e5] shadow-xs space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{fac.icon}</span>
                            <div>
                              <h3 className="font-semibold text-base text-[#0a0a0a] leading-tight">
                                {fac.name}
                              </h3>
                              <span className="text-xs font-mono text-[#6a6a6a]">
                                #{b.id} {b.isWalkIn ? '· Walk-in' : ''}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                              isConfirmed
                                ? 'bg-[#a4d4c5]/40 text-[#1a3a3a]'
                                : 'bg-red-50 text-red-600 border border-red-200'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          <div className="p-2 rounded-xl bg-[#faf5e8]">
                            <span className="text-[10px] text-[#6a6a6a] uppercase font-semibold block">Date</span>
                            <span className="font-semibold text-[#0a0a0a]">
                              {new Date(b.dateIso + 'T00:00:00').toLocaleDateString('en-IN', {
                                weekday: 'short',
                                day: 'numeric',
                                month: 'short'
                              })}
                            </span>
                          </div>

                          <div className="p-2 rounded-xl bg-[#faf5e8]">
                            <span className="text-[10px] text-[#6a6a6a] uppercase font-semibold block">Timing</span>
                            <span className="font-semibold text-[#0a0a0a]">
                              {formatTime(b.startMin)} – {formatTime(b.endMin)}
                            </span>
                          </div>
                        </div>

                        {b.equipment && b.equipment.length > 0 && (
                          <div className="text-xs text-[#6a6a6a] pt-1">
                            <span className="font-semibold text-[#0a0a0a]">Reserved gear: </span>
                            {b.equipment.map((eq) => eq.name).join(', ')}
                          </div>
                        )}

                        <div className="pt-2 border-t border-[#ebe6d6] flex justify-between items-center text-xs">
                          <span className="text-[#6a6a6a]">
                            Paid: <b className="text-[#0a0a0a]">{formatCurrency(b.paid)}</b> of {formatCurrency(b.amount)}
                            {b.isDeposit ? ' (50% Deposit)' : ''}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="pt-3 border-t border-[#ebe6d6] flex flex-wrap items-center gap-2">
                        {isConfirmed ? (
                          <>
                            <button
                              onClick={() => onOpenTicket(b)}
                              className="px-3.5 py-2 rounded-xl bg-[#0a0a0a] text-white text-xs font-semibold hover:bg-[#222] transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Ticket className="w-3.5 h-3.5" />
                              <span>Match Pass</span>
                            </button>

                            <button
                              onClick={() => onOpenWhatsApp(b)}
                              className="px-3 py-2 rounded-xl border border-[#e5e5e5] bg-white hover:bg-[#faf5e8] text-xs font-semibold text-[#0a0a0a] transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Share2 className="w-3.5 h-3.5 text-[#22c55e]" />
                              <span>WhatsApp</span>
                            </button>

                            <button
                              onClick={() => onCancelBooking(b.id)}
                              className="ml-auto text-xs text-red-600 hover:text-red-700 hover:underline p-1.5 font-medium cursor-pointer"
                              title="Cancel with refund"
                            >
                              Cancel ({refundPct}% refund)
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-[#6a6a6a]">
                            Booking cancelled and refund processed.
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Academy Enrollments Section */}
          {myEnrolments.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-[#ebe6d6]">
              <h2 className="text-xl font-medium text-[#0a0a0a] flex items-center gap-2">
                <span>Healthy Sports Academy Enrolments</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#faf5e8] border border-[#ebe6d6]">
                  {myEnrolments.length}
                </span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myEnrolments.map((e) => {
                  const sport = ACADEMY_SPORTS.find((s) => s.key === e.sportKey);
                  const batch = sport?.batches[e.batchIndex];
                  const studentNotes = coachNotes[e.id] || [];

                  return (
                    <div
                      key={e.id}
                      className="p-5 sm:p-6 rounded-2xl bg-white border border-[#e5e5e5] shadow-xs space-y-4"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{sport?.icon}</span>
                            <h3 className="font-semibold text-base text-[#0a0a0a]">
                              {e.studentName}
                            </h3>
                          </div>
                          <span className="text-xs text-[#6a6a6a] block mt-0.5">
                            {sport?.name} · Age {e.age} · Receipt #{e.id}
                          </span>
                        </div>

                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#a4d4c5]/40 text-[#1a3a3a]">
                          Enrolled ({e.plan})
                        </span>
                      </div>

                      {batch && (
                        <div className="p-3 rounded-xl bg-[#faf5e8] text-xs space-y-1">
                          <div className="font-semibold text-[#0a0a0a]">
                            Batch: {batch.days} · {batch.time}
                          </div>
                          <div className="text-[#6a6a6a]">Head Coach: {batch.coach}</div>
                          <div className="text-[11px] text-[#22c55e] font-medium pt-1">
                            Tuition Paid: {formatCurrency(e.paid)}
                          </div>
                        </div>
                      )}

                      {/* Coach Notes if any */}
                      {studentNotes.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[#ebe6d6]">
                          <span className="text-xs font-semibold text-[#0a0a0a] flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-[#1a3a3a]" />
                            <span>Coach Progress Notes:</span>
                          </span>
                          <div className="space-y-1.5">
                            {studentNotes.map((note) => (
                              <div
                                key={note.id}
                                className="p-2.5 rounded-lg bg-[#faf5e8] text-xs text-[#3a3a3a] border border-[#ebe6d6]"
                              >
                                <div className="flex items-center justify-between font-semibold text-[11px] text-[#0a0a0a] mb-0.5">
                                  <span>{note.coachName}</span>
                                  <span className="text-[10px] text-[#6a6a6a]">{note.dateIso}</span>
                                </div>
                                <p className="leading-snug">{note.text}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
