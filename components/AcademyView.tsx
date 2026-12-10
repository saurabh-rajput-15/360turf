'use client';

import React, { useState } from 'react';
import {
  ACADEMY_SPORTS,
  AcademyEnrolment,
  AcademySport,
  formatCurrency,
  stringHash
} from '@/lib/arcade-data';
import { Users, Award, Calendar, CheckCircle, ArrowRight, X } from 'lucide-react';

interface AcademyViewProps {
  enrolments: AcademyEnrolment[];
  userPhone: string | null;
  onEnrolSuccess: (enrolment: AcademyEnrolment) => void;
}

export const AcademyView: React.FC<AcademyViewProps> = ({
  enrolments,
  userPhone,
  onEnrolSuccess
}) => {
  const [selectedSport, setSelectedSport] = useState<AcademySport | null>(null);
  const [selectedBatchIdx, setSelectedBatchIdx] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [studentName, setStudentName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [guardianPhone, setGuardianPhone] = useState(userPhone || '');
  const [plan, setPlan] = useState<'monthly' | 'quarterly'>('monthly');
  const [formError, setFormError] = useState('');
  const [successReceipt, setSuccessReceipt] = useState<AcademyEnrolment | null>(null);

  // Dynamic remaining seats calculation
  const getRemainingSeats = (sportKey: string, batchIdx: number) => {
    const base = 20 - (6 + (stringHash(sportKey + batchIdx) % 8));
    const alreadyEnrolled = enrolments.filter(
      (e) => e.sportKey === sportKey && e.batchIndex === batchIdx
    ).length;
    return Math.max(2, base - alreadyEnrolled);
  };

  const handleOpenEnrol = (sport: AcademySport, batchIdx: number) => {
    setSelectedSport(sport);
    setSelectedBatchIdx(batchIdx);
    setFormError('');
    setStudentName('');
    setAge(sport.minAge);
    setGuardianPhone(userPhone || '');
    setPlan('monthly');
    setSuccessReceipt(null);
    setIsModalOpen(true);
  };

  const calculateDue = () => {
    if (!selectedSport) return 0;
    if (plan === 'monthly') return selectedSport.monthlyFee;
    return Math.round(selectedSport.monthlyFee * 3 * 0.95); // 5% discount
  };

  const handleConfirmEnrol = () => {
    if (!selectedSport) return;
    setFormError('');

    if (!studentName.trim()) {
      setFormError('Please enter the student’s full name.');
      return;
    }

    const numAge = Number(age);
    if (!numAge || numAge < selectedSport.minAge || numAge > selectedSport.maxAge) {
      setFormError(
        `This sport batch is strictly for ages ${selectedSport.minAge} to ${selectedSport.maxAge}.`
      );
      return;
    }

    if (!/^[6-9]\d{9}$/.test(guardianPhone.trim())) {
      setFormError('Enter a valid 10-digit guardian mobile number.');
      return;
    }

    const id = 'RC' + Math.floor(1000 + Math.random() * 9000);
    const newEnrolment: AcademyEnrolment = {
      id,
      sportKey: selectedSport.key,
      batchIndex: selectedBatchIdx,
      studentName: studentName.trim(),
      age: numAge,
      guardianPhone: guardianPhone.trim(),
      plan,
      paid: calculateDue(),
      enrolledAt: Date.now()
    };

    onEnrolSuccess(newEnrolment);
    setSuccessReceipt(newEnrolment);
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-8 space-y-12 pb-24">
      {/* Academy Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e8b94a]/30 text-[#0a0a0a] text-xs font-semibold">
          <Award className="w-3.5 h-3.5 text-[#0a0a0a]" />
          <span>Professional Sports Development</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-medium tracking-tight text-[#0a0a0a]">
          Healthy Sports Academy
        </h1>

        <p className="text-base text-[#3a3a3a] max-w-2xl leading-relaxed">
          Structured training programs led by NIS-certified coaches. Small batches, fitness conditioning,
          tactical drills, digital attendance logs, and online parent progress reports.
        </p>
      </div>

      {/* Sports Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ACADEMY_SPORTS.map((sport) => (
          <div
            key={sport.key}
            className={`${sport.colorClass} rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-sm min-h-[380px]`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl">{sport.icon}</span>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/20 font-bold tracking-wide">
                  Ages {sport.minAge}–{sport.maxAge}
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-medium tracking-tight leading-snug">
                  {sport.name}
                </h3>
                <p className="text-xs opacity-85 mt-1">
                  Required: {sport.equipmentRequired}
                </p>
              </div>

              <div className="text-sm font-semibold opacity-95">
                {formatCurrency(sport.monthlyFee)} <span className="text-xs font-normal opacity-80">/ month</span>
              </div>
            </div>

            {/* Batch buttons */}
            <div className="pt-6 space-y-2.5">
              <span className="block text-[11px] font-semibold opacity-75 uppercase tracking-wider">
                Available Batches
              </span>

              {sport.batches.map((batch, bi) => {
                const seatsLeft = getRemainingSeats(sport.key, bi);
                return (
                  <button
                    key={bi}
                    onClick={() => handleOpenEnrol(sport, bi)}
                    className="w-full p-3 rounded-xl bg-white text-[#0a0a0a] hover:bg-[#faf5e8] text-left transition-all active:scale-[0.99] cursor-pointer shadow-xs flex items-center justify-between group"
                  >
                    <div>
                      <div className="font-semibold text-xs text-[#0a0a0a] group-hover:text-[#1a3a3a]">
                        {batch.days} · {batch.time}
                      </div>
                      <div className="text-[10px] text-[#6a6a6a]">
                        {batch.coach} · <span className="text-[#22c55e] font-semibold">{seatsLeft} seats left</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0a0a0a] group-hover:translate-x-0.5 transition-transform">
                      Enrol →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Coaching Philosophy / Highlights */}
      <div className="bg-[#faf5e8] border border-[#ebe6d6] rounded-3xl p-8 sm:p-10 space-y-6">
        <h3 className="text-2xl font-medium text-[#0a0a0a]">
          Why train at The Arcade?
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#3a3a3a]">
          <div className="space-y-1.5">
            <h4 className="font-semibold text-sm text-[#0a0a0a]">1:8 Coach to Student Ratio</h4>
            <p className="leading-relaxed text-[#6a6a6a]">
              Dedicated attention to individual biomechanics, footwork technique, and gameplay fitness.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="font-semibold text-sm text-[#0a0a0a]">Digital Attendance &amp; Notes</h4>
            <p className="leading-relaxed text-[#6a6a6a]">
              Coaches mark presence every session and submit monthly progress feedback viewable in your account.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="font-semibold text-sm text-[#0a0a0a]">Tournaments &amp; League Play</h4>
            <p className="leading-relaxed text-[#6a6a6a]">
              Internal weekend league matches on tournament-grade wooden courts and floodlit box turf.
            </p>
          </div>
        </div>
      </div>

      {/* Enrolment Modal */}
      {isModalOpen && selectedSport && (
        <div className="fixed inset-0 z-50 bg-[#0a0a0a]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-[#fffaf0] w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 space-y-5 max-h-[92vh] overflow-y-auto border border-[#e5e5e5] shadow-2xl">
            {!successReceipt ? (
              <>
                <div className="flex items-start justify-between pb-3 border-b border-[#ebe6d6]">
                  <div>
                    <h3 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
                      Enrol in {selectedSport.name}
                    </h3>
                    <p className="text-xs text-[#6a6a6a] mt-0.5">
                      {selectedSport.batches[selectedBatchIdx].days} ·{' '}
                      {selectedSport.batches[selectedBatchIdx].time} · Ages{' '}
                      {selectedSport.minAge} to {selectedSport.maxAge}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1.5 rounded-full hover:bg-[#faf5e8] text-[#6a6a6a] hover:text-[#0a0a0a] transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#0a0a0a] mb-1">
                      Student Full Name
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Reyansh Verma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e5e5] bg-white text-sm text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0a0a0a] mb-1">
                        Student Age ({selectedSport.minAge}–{selectedSport.maxAge})
                      </label>
                      <input
                        type="number"
                        min={selectedSport.minAge}
                        max={selectedSport.maxAge}
                        value={age}
                        onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e5e5] bg-white text-sm text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0a0a0a] mb-1">
                        Guardian Mobile
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={guardianPhone}
                        onChange={(e) => setGuardianPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="9876543210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e5e5] bg-white text-sm text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a]"
                      />
                    </div>
                  </div>

                  {/* Plan Selection */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0a0a0a] mb-1.5">
                      Membership Plan
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setPlan('monthly')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          plan === 'monthly'
                            ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white font-semibold'
                            : 'border-[#e5e5e5] bg-white text-[#0a0a0a] hover:bg-[#faf5e8]'
                        }`}
                      >
                        <div className="font-semibold">Monthly Plan</div>
                        <div className="opacity-80 mt-0.5">{formatCurrency(selectedSport.monthlyFee)}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPlan('quarterly')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          plan === 'quarterly'
                            ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white font-semibold'
                            : 'border-[#e5e5e5] bg-white text-[#0a0a0a] hover:bg-[#faf5e8]'
                        }`}
                      >
                        <div className="font-semibold">Quarterly (5% off)</div>
                        <div className="opacity-80 mt-0.5">
                          {formatCurrency(Math.round(selectedSport.monthlyFee * 3 * 0.95))}
                        </div>
                      </button>
                    </div>
                  </div>

                  {formError && (
                    <p className="text-xs text-red-600 font-medium">{formError}</p>
                  )}

                  {/* Fee summary */}
                  <div className="p-3.5 rounded-xl bg-[#faf5e8] border border-[#ebe6d6] flex items-center justify-between text-xs">
                    <span className="text-[#6a6a6a]">Initial tuition fee due now</span>
                    <span className="text-base font-bold text-[#0a0a0a]">
                      {formatCurrency(calculateDue())}
                    </span>
                  </div>

                  <button
                    onClick={handleConfirmEnrol}
                    className="w-full py-3.5 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors shadow-sm cursor-pointer"
                  >
                    Pay {formatCurrency(calculateDue())} &amp; Confirm Enrolment →
                  </button>
                </div>
              </>
            ) : (
              /* Success Receipt */
              <div className="space-y-5 text-center py-2">
                <div className="w-12 h-12 rounded-full bg-[#22c55e]/20 text-[#22c55e] flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
                    Enrolment Successful!
                  </h3>
                  <p className="text-xs text-[#6a6a6a]">
                    Receipt generated and verified by Healthy Sports Academy.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#faf5e8] border border-[#ebe6d6] text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#6a6a6a]">Student</span>
                    <span className="font-bold text-[#0a0a0a]">{successReceipt.studentName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6a6a6a]">Sport &amp; Coach</span>
                    <span className="font-semibold text-[#0a0a0a]">
                      {selectedSport.name} ({selectedSport.batches[selectedBatchIdx].coach})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6a6a6a]">Batch Timings</span>
                    <span className="text-[#0a0a0a]">
                      {selectedSport.batches[selectedBatchIdx].days} ·{' '}
                      {selectedSport.batches[selectedBatchIdx].time}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6a6a6a]">Receipt ID</span>
                    <span className="font-mono font-bold text-[#1a3a3a]">#{successReceipt.id}</span>
                  </div>
                  <div className="pt-2 border-t border-[#ebe6d6] flex justify-between font-bold text-sm text-[#0a0a0a]">
                    <span>Amount Paid</span>
                    <span>{formatCurrency(successReceipt.paid)}</span>
                  </div>
                </div>

                <p className="text-[11px] text-[#6a6a6a]">
                  An official admission confirmation has been logged to +91 {successReceipt.guardianPhone}.
                  Coaches will mark attendance starting next session.
                </p>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-3 rounded-xl bg-[#0a0a0a] text-white text-xs font-semibold hover:bg-[#222] transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
