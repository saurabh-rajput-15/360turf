'use client';

import React from 'react';
import {
  FACILITIES,
  formatCurrency,
  formatTime,
  getSlotPrice,
  getSlotsForFacility
} from '@/lib/arcade-data';
import { Clock, X } from 'lucide-react';

interface DurationOption {
  endMin: number;
  durationMins: number;
  units: number;
  totalPrice: number;
}

interface DurationModalProps {
  facId: 'turf' | 'badm' | 'pick' | 'bowl';
  day: Date;
  startMin: number;
  isSlotFree: (facId: string, day: Date, min: number) => boolean;
  onSelectEnd: (endMin: number, totalPrice: number) => void;
  onClose: () => void;
  onChangeEntry: () => void;
}

export const DurationModal: React.FC<DurationModalProps> = ({
  facId,
  day,
  startMin,
  isSlotFree,
  onSelectEnd,
  onClose,
  onChangeEntry
}) => {
  const fac = FACILITIES[facId];
  const allSlots = getSlotsForFacility(facId);

  // Compute valid end options (up to 4 consecutive hours / slots)
  const options: DurationOption[] = [];
  let runningSum = 0;

  for (let step = 0; step < 6; step++) {
    const curStart = startMin + step * fac.slotDuration;
    // Check if slot is within venue hours and is free
    if (!allSlots.includes(curStart) || !isSlotFree(facId, day, curStart)) {
      break;
    }
    const price = getSlotPrice(facId, day, curStart);
    runningSum += price;
    const endMin = curStart + fac.slotDuration;
    options.push({
      endMin,
      durationMins: (step + 1) * fac.slotDuration,
      units: step + 1,
      totalPrice: runningSum
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#fffaf0] w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto border border-[#e5e5e5] shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#faf5e8] border border-[#ebe6d6] text-xs text-[#6a6a6a] mb-1.5">
              <Clock className="w-3 h-3 text-[#1a3a3a]" />
              <span>Entry confirmed at {formatTime(startMin)}</span>
            </div>
            <h3 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
              Select duration & end time
            </h3>
            <p className="text-xs text-[#6a6a6a] mt-1">
              Choose how long you would like to play at {fac.name}.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#faf5e8] text-[#6a6a6a] hover:text-[#0a0a0a] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options list */}
        <div className="space-y-2.5">
          {options.length > 0 ? (
            options.map((opt) => {
              const durationLabel =
                opt.durationMins >= 60
                  ? `${opt.durationMins / 60} ${opt.durationMins === 60 ? 'hour' : 'hours'}`
                  : `${opt.durationMins} mins`;

              return (
                <button
                  key={opt.endMin}
                  onClick={() => onSelectEnd(opt.endMin, opt.totalPrice)}
                  className="w-full p-4 rounded-2xl bg-[#faf5e8] hover:bg-[#ebe6d6] border border-[#ebe6d6] flex items-center justify-between text-left transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                >
                  <div>
                    <div className="font-semibold text-sm text-[#0a0a0a] group-hover:text-[#1a3a3a]">
                      Until {formatTime(opt.endMin)}
                    </div>
                    <div className="text-xs text-[#6a6a6a]">
                      {durationLabel} · {formatTime(startMin)} to {formatTime(opt.endMin)}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block font-bold text-sm text-[#0a0a0a]">
                      {formatCurrency(opt.totalPrice)}
                    </span>
                    <span className="text-[11px] text-[#6a6a6a]">Select →</span>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-4 rounded-xl bg-[#faf5e8] text-center text-xs text-[#6a6a6a]">
              No consecutive slots available following this entry time.
            </div>
          )}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2">
          <button
            onClick={onChangeEntry}
            className="w-full py-3 px-4 rounded-xl border border-[#e5e5e5] bg-[#fffaf0] hover:bg-[#faf5e8] text-xs font-semibold text-[#0a0a0a] transition-colors cursor-pointer"
          >
            Pick a different entry time
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 px-4 rounded-xl bg-[#0a0a0a] hover:bg-[#222] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
