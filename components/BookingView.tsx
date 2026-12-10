'use client';

import React from 'react';
import {
  FACILITIES,
  formatCurrency,
  formatTime,
  getDayLabel,
  getSlotPrice,
  getSlotsForFacility,
  isPeakSlot
} from '@/lib/arcade-data';
import { Clock, Check, AlertCircle, Sparkles } from 'lucide-react';

interface BookingViewProps {
  facId: 'turf' | 'badm' | 'pick' | 'bowl';
  dayIndex: number;
  startMin: number | null;
  endMin: number | null;
  totalPrice: number;
  days: Date[];
  onSelectFacility: (fac: 'turf' | 'badm' | 'pick' | 'bowl') => void;
  onSelectDay: (idx: number) => void;
  onSelectStartSlot: (startMin: number) => void;
  onOpenHoldModal: () => void;
  isSlotFree: (facId: string, day: Date, min: number) => boolean;
  getSlotStatus: (facId: string, day: Date, min: number) => 'free' | 'mi' | 'bl' | 'x';
}

export const BookingView: React.FC<BookingViewProps> = ({
  facId,
  dayIndex,
  startMin,
  endMin,
  totalPrice,
  days,
  onSelectFacility,
  onSelectDay,
  onSelectStartSlot,
  onOpenHoldModal,
  isSlotFree,
  getSlotStatus
}) => {
  const currentFac = FACILITIES[facId];
  const currentDay = days[dayIndex] || days[0];
  const allMins = getSlotsForFacility(facId);

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-8 space-y-10 pb-32">
      {/* Step 1: Facility Selection */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-full bg-[#0a0a0a] text-white text-xs font-semibold flex items-center justify-center">
            1
          </span>
          <h2 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
            Choose a facility
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {Object.values(FACILITIES).map((fac) => {
            const isSelected = fac.id === facId;
            return (
              <button
                key={fac.id}
                onClick={() => onSelectFacility(fac.id)}
                className={`p-5 rounded-2xl text-left transition-all cursor-pointer flex flex-col justify-between min-h-[140px] border ${
                  isSelected
                    ? `${fac.colorClass} ring-4 ring-[#0a0a0a] ring-offset-2 border-transparent scale-[1.01] shadow-md`
                    : 'bg-[#faf5e8] hover:bg-[#ebe6d6] border-[#ebe6d6] text-[#0a0a0a]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{fac.icon}</span>
                    {isSelected && (
                      <span className="px-2 py-0.5 rounded-full bg-white/25 text-[10px] font-bold uppercase tracking-wider">
                        Selected
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-lg mt-2 tracking-tight">
                    {fac.name}
                  </h3>
                </div>
                <div className="pt-2 text-xs font-semibold opacity-85">
                  {formatCurrency(fac.offPeakPrice)} – {formatCurrency(fac.peakPrice)} / {fac.unit}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Choose a Day */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-full bg-[#0a0a0a] text-white text-xs font-semibold flex items-center justify-center">
            2
          </span>
          <h2 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
            Choose a day
          </h2>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {days.map((date, idx) => {
            const isSelected = idx === dayIndex;
            return (
              <button
                key={idx}
                onClick={() => onSelectDay(idx)}
                className={`px-4 py-2.5 rounded-2xl shrink-0 text-left transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-[#0a0a0a] text-white border-[#0a0a0a] shadow-sm'
                    : 'bg-[#faf5e8] hover:bg-[#ebe6d6] border-[#ebe6d6] text-[#0a0a0a]'
                }`}
              >
                <div className="text-xs font-medium leading-tight">
                  {getDayLabel(date, idx)}
                </div>
                <div className={`text-[11px] font-normal mt-0.5 ${isSelected ? 'opacity-75' : 'text-[#6a6a6a]'}`}>
                  {date.getDate()} {date.toLocaleDateString('en-IN', { month: 'short' })}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 3: Interactive Slot Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-[#0a0a0a] text-white text-xs font-semibold flex items-center justify-center">
              3
            </span>
            <h2 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
              Select entry time
            </h2>
          </div>
          <span className="text-xs text-[#6a6a6a]">
            {currentFac.name} · {getDayLabel(currentDay, dayIndex)}
          </span>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#6a6a6a] pb-1">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-white border border-[#e5e5e5]" />
            <span>Free (Off-peak)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-white border-2 border-[#e8b94a]" />
            <span>Peak Rate</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#0a0a0a]" />
            <span>Your Selected Slot</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#e8b94a]" />
            <span>Booked by You</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#ebe6d6] line-through text-[#6a6a6a]" />
            <span>Taken / Past</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 rounded"
              style={{
                background: 'repeating-linear-gradient(45deg, #ebe6d6 0 4px, #f5f0e0 4px 8px)'
              }}
            />
            <span>Closed / Maintenance</span>
          </div>
        </div>

        {/* Slots Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
          {allMins.map((minutes) => {
            const status = getSlotStatus(facId, currentDay, minutes);
            const isFree = status === 'free';
            const isPeak = isPeakSlot(facId, currentDay, minutes);
            const price = getSlotPrice(facId, currentDay, minutes);

            // Is inside currently selected range
            const isStart = startMin !== null && minutes === startMin;
            const isInRange =
              startMin !== null && endMin !== null && minutes >= startMin && minutes < endMin;

            let buttonClass = 'bg-white text-[#0a0a0a] border-[#e5e5e5] hover:border-[#0a0a0a]';
            let label = formatCurrency(price);

            if (isStart) {
              buttonClass = 'bg-[#0a0a0a] text-white border-[#0a0a0a] shadow-sm';
            } else if (isInRange) {
              buttonClass = 'bg-[#a4d4c5] text-[#0a0a0a] border-[#a4d4c5] font-semibold';
            } else if (status === 'mi') {
              buttonClass = 'bg-[#e8b94a] text-[#0a0a0a] border-[#e8b94a] font-medium';
              label = 'Booked';
            } else if (status === 'bl') {
              buttonClass = 'text-[#6a6a6a] border-[#ebe6d6] cursor-not-allowed opacity-75';
              label = 'Closed';
            } else if (status === 'x') {
              buttonClass = 'bg-[#ebe6d6] text-[#6a6a6a] line-through border-[#ebe6d6] cursor-not-allowed';
              label = 'Taken';
            } else if (isPeak) {
              buttonClass = 'bg-white text-[#0a0a0a] border-[#e8b94a] ring-1 ring-[#e8b94a]';
            }

            return (
              <button
                key={minutes}
                disabled={!isFree}
                onClick={() => onSelectStartSlot(minutes)}
                style={
                  status === 'bl'
                    ? {
                        background:
                          'repeating-linear-gradient(45deg, #ebe6d6 0 4px, #f5f0e0 4px 8px)'
                      }
                    : undefined
                }
                className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col justify-center items-center gap-0.5 min-h-[68px] ${buttonClass}`}
              >
                <span className="text-xs font-semibold">{formatTime(minutes)}</span>
                <span className="text-[11px] opacity-80">{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky Bottom Summary Bar */}
      {startMin !== null && endMin !== null && (
        <div className="fixed bottom-4 left-4 right-4 z-30 max-w-[1180px] mx-auto animate-in slide-in-from-bottom duration-200">
          <div className="bg-[#0a0a0a] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-2xl border border-white/10">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm sm:text-base">{currentFac.name}</span>
                <span className="text-xs opacity-60">·</span>
                <span className="text-xs sm:text-sm opacity-85">
                  {getDayLabel(currentDay, dayIndex)}, {formatTime(startMin)} to {formatTime(endMin)}
                </span>
              </div>
              <div className="text-xs opacity-75">
                Total slot fee: <span className="font-bold text-white text-sm">{formatCurrency(totalPrice)}</span>
                {' '}(equipment rental add-ons available on next step)
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={onOpenHoldModal}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-[#0a0a0a] font-semibold text-xs sm:text-sm hover:bg-[#f5f0e0] transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                Hold slot &amp; continue →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
