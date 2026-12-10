'use client';

import React, { useState } from 'react';
import {
  ACADEMY_SPORTS,
  AcademyEnrolment,
  BookingRecord,
  FACILITIES,
  StudentNote,
  formatCurrency,
  formatIsoDate,
  formatTime,
  getDayLabel,
  getSlotPrice,
  getSlotsForFacility
} from '@/lib/arcade-data';
import { Shield, Plus, Lock, Unlock, Check, UserCheck, MessageSquare, PlusCircle, X } from 'lucide-react';

interface AdminViewProps {
  bookings: BookingRecord[];
  enrolments: AcademyEnrolment[];
  attendance: Record<string, boolean>; // "date|studentId" -> isPresent
  blocks: Record<string, boolean>; // "fac|date|min" -> isBlocked
  coachNotes: Record<string, StudentNote[]>;
  days: Date[];
  onToggleBlock: (facId: string, date: Date, min: number) => void;
  onAddWalkIn: (facId: 'turf' | 'badm' | 'pick' | 'bowl', date: Date, min: number) => void;
  onToggleAttendance: (studentId: string, dateIso: string) => void;
  onAddCoachNote: (studentId: string, noteText: string, tag: 'Technical' | 'Fitness' | 'Match Play' | 'General') => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  bookings,
  enrolments,
  attendance,
  blocks,
  coachNotes,
  days,
  onToggleBlock,
  onAddWalkIn,
  onToggleAttendance,
  onAddCoachNote
}) => {
  // Calendar Controls
  const [selectedFac, setSelectedFac] = useState<'turf' | 'badm' | 'pick' | 'bowl'>('turf');
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [adminAction, setAdminAction] = useState<'block' | 'walkin'>('block');

  // Coach Note Modal State
  const [activeStudentForNote, setActiveStudentForNote] = useState<AcademyEnrolment | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteTag, setNoteTag] = useState<'Technical' | 'Fitness' | 'Match Play' | 'General'>('Technical');

  const todayIso = formatIsoDate(new Date());
  const activeDay = days[selectedDayIdx] || days[0];
  const activeDayIso = formatIsoDate(activeDay);

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalSlotRevenue = confirmedBookings.reduce((sum, b) => sum + b.paid, 0);
  const totalAcademyFees = enrolments.reduce((sum, e) => sum + e.paid, 0);

  const handleSaveNote = () => {
    if (!activeStudentForNote || !noteText.trim()) return;
    onAddCoachNote(activeStudentForNote.id, noteText.trim(), noteTag);
    setActiveStudentForNote(null);
    setNoteText('');
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-8 space-y-12 pb-28">
      {/* Header */}
      <div className="space-y-2 pb-4 border-b border-[#ebe6d6]">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1a3a3a] text-white text-xs font-semibold">
          <Shield className="w-3.5 h-3.5" />
          <span>Venue Management System</span>
        </div>
        <h1 className="text-3xl font-medium tracking-tight text-[#0a0a0a]">
          Admin Operations &amp; Ledger
        </h1>
        <p className="text-xs text-[#6a6a6a]">
          Live revenue analytics, facility slot blocker, instant counter walk-in reservations, and coach attendance register.
        </p>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="p-4 rounded-2xl bg-[#faf5e8] border border-[#ebe6d6] space-y-1">
          <span className="text-[11px] text-[#6a6a6a] uppercase font-semibold block">Confirmed</span>
          <span className="text-2xl font-bold text-[#0a0a0a]">{confirmedBookings.length}</span>
          <span className="text-[10px] text-[#6a6a6a] block">Slot bookings</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#faf5e8] border border-[#ebe6d6] space-y-1">
          <span className="text-[11px] text-[#6a6a6a] uppercase font-semibold block">Slot Revenue</span>
          <span className="text-2xl font-bold text-[#1a3a3a]">{formatCurrency(totalSlotRevenue)}</span>
          <span className="text-[10px] text-[#6a6a6a] block">Gross rentals</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#faf5e8] border border-[#ebe6d6] space-y-1">
          <span className="text-[11px] text-[#6a6a6a] uppercase font-semibold block">Academy Fees</span>
          <span className="text-2xl font-bold text-[#e8b94a]">{formatCurrency(totalAcademyFees)}</span>
          <span className="text-[10px] text-[#6a6a6a] block">{enrolments.length} enrolled</span>
        </div>

        {Object.values(FACILITIES).map((f) => {
          const facRev = confirmedBookings
            .filter((b) => b.facilityId === f.id)
            .reduce((sum, b) => sum + b.paid, 0);
          return (
            <div key={f.id} className="p-4 rounded-2xl bg-white border border-[#e5e5e5] space-y-1">
              <span className="text-[11px] text-[#6a6a6a] truncate block font-medium">{f.name}</span>
              <span className="text-xl font-bold text-[#0a0a0a] block">{formatCurrency(facRev)}</span>
              <span className="text-[10px] text-[#6a6a6a]">{f.icon} bookings</span>
            </div>
          );
        })}
      </div>

      {/* Interactive Slot Calendar & Operations */}
      <div className="bg-[#faf5e8] rounded-3xl p-6 sm:p-8 border border-[#ebe6d6] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
              Facility Calendar Controls
            </h3>
            <p className="text-xs text-[#6a6a6a] mt-0.5">
              Switch mode, then tap any slot to block/unblock or register cash walk-in players.
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#e5e5e5] self-start sm:self-auto">
            <button
              onClick={() => setAdminAction('block')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                adminAction === 'block'
                  ? 'bg-[#0a0a0a] text-white shadow-xs'
                  : 'text-[#6a6a6a] hover:text-[#0a0a0a]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Block / Unblock Slots</span>
            </button>

            <button
              onClick={() => setAdminAction('walkin')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                adminAction === 'walkin'
                  ? 'bg-[#1a3a3a] text-white shadow-xs'
                  : 'text-[#6a6a6a] hover:text-[#0a0a0a]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Cash Walk-in</span>
            </button>
          </div>
        </div>

        {/* Facility Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {Object.values(FACILITIES).map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFac(f.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                selectedFac === f.id
                  ? 'bg-[#0a0a0a] text-white border-[#0a0a0a]'
                  : 'bg-white text-[#0a0a0a] border-[#e5e5e5] hover:bg-[#faf5e8]'
              }`}
            >
              <span>{f.icon} {f.name}</span>
            </button>
          ))}
        </div>

        {/* Day Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {days.map((date, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedDayIdx(idx)}
              className={`px-3.5 py-1.5 rounded-xl shrink-0 text-xs font-medium border transition-colors cursor-pointer ${
                selectedDayIdx === idx
                  ? 'bg-[#0a0a0a] text-white border-[#0a0a0a]'
                  : 'bg-white text-[#0a0a0a] border-[#e5e5e5] hover:bg-[#faf5e8]'
              }`}
            >
              <span>{getDayLabel(date, idx)}</span>
              <span className="text-[10px] opacity-75 ml-1">
                ({date.getDate()} {date.toLocaleDateString('en-IN', { month: 'short' })})
              </span>
            </button>
          ))}
        </div>

        {/* Slots Interactive Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 pt-2">
          {getSlotsForFacility(selectedFac).map((min) => {
            const key = `${selectedFac}|${activeDayIso}|${min}`;
            const isBlocked = !!blocks[key];
            const isBooked = confirmedBookings.some((b) => b.keys.includes(key));
            const price = getSlotPrice(selectedFac, activeDay, min);

            let statusLabel = 'Free';
            let bgClass = 'bg-white text-[#0a0a0a] hover:border-[#0a0a0a]';

            if (isBlocked) {
              statusLabel = 'Blocked';
              bgClass = 'bg-[#ebe6d6] text-[#6a6a6a] border-[#ebe6d6] font-semibold';
            } else if (isBooked) {
              statusLabel = 'Booked';
              bgClass = 'bg-[#a4d4c5] text-[#0a0a0a] border-[#a4d4c5] font-semibold';
            }

            return (
              <button
                key={min}
                onClick={() => {
                  if (adminAction === 'block') {
                    onToggleBlock(selectedFac, activeDay, min);
                  } else {
                    if (!isBlocked && !isBooked) {
                      onAddWalkIn(selectedFac, activeDay, min);
                    }
                  }
                }}
                className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 min-h-[64px] ${bgClass}`}
              >
                <span className="text-xs font-semibold">{formatTime(min)}</span>
                <span className="text-[11px] opacity-80">
                  {statusLabel === 'Free' ? formatCurrency(price) : statusLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Academy Attendance Register Today */}
      <div className="bg-[#fffaf0] rounded-3xl p-6 sm:p-8 border border-[#e5e5e5] space-y-6">
        <div>
          <h3 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
            Academy Attendance &amp; Coach Notes ({todayIso})
          </h3>
          <p className="text-xs text-[#6a6a6a] mt-0.5">
            Head coaches tap a student to mark present or absent today, and add biomechanics progress notes.
          </p>
        </div>

        {enrolments.length > 0 ? (
          <div className="space-y-6">
            {ACADEMY_SPORTS.map((sport) => {
              const sportEnrolments = enrolments.filter((e) => e.sportKey === sport.key);
              if (sportEnrolments.length === 0) return null;

              return (
                <div key={sport.key} className="space-y-3 pt-2 border-t border-[#ebe6d6]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#0a0a0a] flex items-center gap-2">
                      <span className="text-lg">{sport.icon}</span>
                      <span>{sport.name}</span>
                    </span>
                    <span className="text-xs text-[#6a6a6a]">
                      {sportEnrolments.length} enrolled student{sportEnrolments.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {sportEnrolments.map((student) => {
                      const attKey = `${todayIso}|${student.id}`;
                      const isPresent = !!attendance[attKey];
                      const studentNotesList = coachNotes[student.id] || [];

                      return (
                        <div
                          key={student.id}
                          className="p-4 rounded-xl bg-white border border-[#e5e5e5] shadow-xs space-y-3"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-sm text-[#0a0a0a]">
                                {student.studentName}
                              </h4>
                              <span className="text-xs text-[#6a6a6a]">
                                Age {student.age} · #{student.id}
                              </span>
                            </div>

                            <button
                              onClick={() => onToggleAttendance(student.id, todayIso)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                                isPresent
                                  ? 'bg-[#22c55e] text-white shadow-xs'
                                  : 'bg-[#faf5e8] text-[#6a6a6a] hover:text-[#0a0a0a] border border-[#ebe6d6]'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{isPresent ? 'Present' : 'Absent'}</span>
                            </button>
                          </div>

                          <div className="pt-2 border-t border-[#ebe6d6] flex items-center justify-between">
                            <span className="text-[11px] text-[#6a6a6a]">
                              {studentNotesList.length} coach report{studentNotesList.length === 1 ? '' : 's'}
                            </span>

                            <button
                              onClick={() => setActiveStudentForNote(student)}
                              className="text-xs font-semibold text-[#1a3a3a] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              <span>Add Progress Note</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[#6a6a6a]">No students enrolled in the academy yet.</p>
        )}
      </div>

      {/* Master Bookings Log Table */}
      <div className="bg-[#fffaf0] rounded-3xl p-6 sm:p-8 border border-[#e5e5e5] space-y-4">
        <h3 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
          Master Bookings Ledger
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#ebe6d6] text-[#6a6a6a] uppercase text-[10px] font-semibold">
                <th className="py-2.5 px-3">Booking ID</th>
                <th className="py-2.5 px-3">Facility</th>
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Customer Phone</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebe6d6]">
              {bookings.map((b) => {
                const fac = FACILITIES[b.facilityId];
                return (
                  <tr key={b.id} className="hover:bg-[#faf5e8] transition-colors">
                    <td className="py-3 px-3 font-mono font-semibold text-[#0a0a0a]">
                      #{b.id} {b.isWalkIn ? '(Walk-in)' : ''}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#0a0a0a]">
                      {fac.name}
                    </td>
                    <td className="py-3 px-3 text-[#3a3a3a]">
                      {b.dateIso}, {formatTime(b.startMin)}–{formatTime(b.endMin)}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#3a3a3a]">
                      +91 {b.phone}
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#0a0a0a]">
                      {formatCurrency(b.paid)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          b.status === 'confirmed'
                            ? 'bg-[#a4d4c5]/40 text-[#1a3a3a]'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Coach Note Modal */}
      {activeStudentForNote && (
        <div className="fixed inset-0 z-50 bg-[#0a0a0a]/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#fffaf0] w-full max-w-md rounded-3xl p-6 sm:p-7 space-y-4 border border-[#e5e5e5] shadow-2xl">
            <div className="flex items-start justify-between pb-2 border-b border-[#ebe6d6]">
              <div>
                <h3 className="text-xl font-medium tracking-tight text-[#0a0a0a]">
                  Add Coach Note
                </h3>
                <p className="text-xs text-[#6a6a6a]">
                  For {activeStudentForNote.studentName} (#{activeStudentForNote.id})
                </p>
              </div>
              <button
                onClick={() => setActiveStudentForNote(null)}
                className="p-1.5 rounded-full hover:bg-[#faf5e8] text-[#6a6a6a] hover:text-[#0a0a0a] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0a0a0a] mb-1">
                  Focus Area / Tag
                </label>
                <select
                  value={noteTag}
                  onChange={(e) => setNoteTag(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5e5e5] bg-white text-xs text-[#0a0a0a]"
                >
                  <option value="Technical">Technical (Batting, Grip, Stroke play)</option>
                  <option value="Fitness">Fitness &amp; Stamina</option>
                  <option value="Match Play">Match Play &amp; Tactical</option>
                  <option value="General">General Behavior / Attitude</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0a0a0a] mb-1">
                  Coach Feedback Text
                </label>
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="e.g. Practiced cross-court smash drills. Excellent recovery footwork."
                  className="w-full px-3 py-2 rounded-xl border border-[#e5e5e5] bg-white text-xs text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={handleSaveNote}
                  className="w-full py-3 rounded-xl bg-[#0a0a0a] text-white font-semibold text-xs hover:bg-[#222] transition-colors cursor-pointer"
                >
                  Save Note to Student Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
