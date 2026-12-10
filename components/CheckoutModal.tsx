'use client';

import React, { useState, useEffect } from 'react';
import {
  ActiveHold,
  EQUIPMENT_CATALOG,
  EquipmentItem,
  FACILITIES,
  formatCurrency,
  formatTime
} from '@/lib/arcade-data';
import { Clock, ShieldCheck, Check, AlertTriangle, ArrowRight, X, Phone, CreditCard, Sparkles } from 'lucide-react';

interface CheckoutModalProps {
  hold: ActiveHold;
  userPhone: string | null;
  onLogin: (phone: string) => void;
  onConfirmBooking: (
    paidAmount: number,
    isDeposit: boolean,
    equipment: EquipmentItem[],
    customerName: string
  ) => void;
  onReleaseHold: (reason?: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  hold,
  userPhone,
  onLogin,
  onConfirmBooking,
  onReleaseHold
}) => {
  // Step: 'auth' (if not logged in) -> 'equipment' -> 'payment'
  const [step, setStep] = useState<'auth' | 'equipment' | 'payment'>(
    userPhone ? 'equipment' : 'auth'
  );

  // Auth state
  const [phoneInput, setPhoneInput] = useState(userPhone || '');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState('');
  const [customerName, setCustomerName] = useState('Player');

  // Equipment selection
  const relevantEquipment = EQUIPMENT_CATALOG.filter((eq) => eq.facility === hold.facilityId);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentItem[]>([]);

  // Payment settings
  const [isDeposit, setIsDeposit] = useState(false);
  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'counter'>('upi');
  const [upiId, setUpiId] = useState('player@okaxis');

  // Hold Timer state
  const [timeLeftMs, setTimeLeftMs] = useState(600000);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(0, hold.expiresAt - Date.now());
      setTimeLeftMs(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onReleaseHold('Your 10-minute hold expired and the slot has been released.');
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [hold.expiresAt, onReleaseHold]);

  const formatTimer = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Calculations
  const equipmentTotal = selectedEquipment.reduce((sum, item) => sum + item.price, 0);
  const grandTotal = hold.amount + equipmentTotal;
  const dueNow = isDeposit ? Math.round(grandTotal / 2) : grandTotal;

  const handleSendOtp = () => {
    setAuthError('');
    if (!/^[6-9]\d{9}$/.test(phoneInput.trim())) {
      setAuthError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setOtpSent(true);
    setOtpInput('1234'); // Pre-fill or guide demo OTP
  };

  const handleVerifyOtp = () => {
    setAuthError('');
    if (otpInput.trim() !== '1234') {
      setAuthError('Incorrect OTP. Use demo OTP: 1234');
      return;
    }
    onLogin(phoneInput.trim());
    setStep('equipment');
  };

  const toggleEquipment = (item: EquipmentItem) => {
    if (selectedEquipment.some((e) => e.id === item.id)) {
      setSelectedEquipment(selectedEquipment.filter((e) => e.id !== item.id));
    } else {
      setSelectedEquipment([...selectedEquipment, item]);
    }
  };

  const currentFac = FACILITIES[hold.facilityId];

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#fffaf0] w-full max-w-xl rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto border border-[#e5e5e5] shadow-2xl">
        {/* Header with Hold Countdown */}
        <div className="flex items-start justify-between pb-4 border-b border-[#ebe6d6]">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff4d8b] animate-ping" />
              <span className="text-xs font-semibold text-[#0a0a0a] uppercase tracking-wider">
                Slot held for you
              </span>
            </div>
            <div className="text-3xl font-semibold tracking-tight text-[#ff4d8b] font-mono mt-1">
              {formatTimer(timeLeftMs)}
            </div>
            <p className="text-xs text-[#6a6a6a]">
              Held while you check out so no one else can take it.
            </p>
          </div>

          <button
            onClick={() => onReleaseHold()}
            className="p-1.5 rounded-full hover:bg-[#faf5e8] text-[#6a6a6a] hover:text-[#0a0a0a] transition-colors cursor-pointer"
            title="Release slot"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Slot Summary Card */}
        <div className="p-4 rounded-2xl bg-[#faf5e8] border border-[#ebe6d6] space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm text-[#0a0a0a]">{currentFac.name}</span>
            <span className="text-xs font-bold text-[#0a0a0a]">{formatCurrency(hold.amount)}</span>
          </div>
          <div className="text-xs text-[#6a6a6a]">
            {new Date(hold.dateIso + 'T00:00:00').toLocaleDateString('en-IN', {
              weekday: 'short',
              day: 'numeric',
              month: 'short'
            })}{' '}
            · {formatTime(hold.startMin)} to {formatTime(hold.endMin)}
          </div>
        </div>

        {/* STEP A: Phone Login / Verification */}
        {step === 'auth' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-medium tracking-tight text-[#0a0a0a]">
                Log in with your mobile number
              </h3>
              <p className="text-xs text-[#6a6a6a] mt-0.5">
                We send your match pass and entry PIN by WhatsApp and SMS.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#0a0a0a] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e5e5] bg-white text-sm text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0a0a0a] mb-1">
                  Mobile Number (India)
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-[#e5e5e5] bg-[#faf5e8] text-xs font-semibold text-[#0a0a0a]">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phoneInput}
                    disabled={otpSent}
                    onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 rounded-r-xl border border-[#e5e5e5] bg-white text-sm text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a]"
                  />
                </div>
              </div>

              {otpSent && (
                <div className="p-3.5 rounded-xl bg-[#a4d4c5]/25 border border-[#a4d4c5] space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0a0a0a]">
                    <span>Enter 4-Digit Demo OTP</span>
                    <span className="text-[11px] text-[#1a3a3a]">(Use code: 1234)</span>
                  </div>
                  <input
                    type="text"
                    maxLength={4}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="1234"
                    className="w-full px-3 py-2 rounded-lg border border-[#a4d4c5] bg-white text-center font-mono text-lg tracking-widest text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a]"
                  />
                </div>
              )}

              {authError && (
                <p className="text-xs text-red-600 font-medium">{authError}</p>
              )}

              <div className="pt-2">
                {!otpSent ? (
                  <button
                    onClick={handleSendOtp}
                    className="w-full py-3 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors cursor-pointer"
                  >
                    Send OTP →
                  </button>
                ) : (
                  <button
                    onClick={handleVerifyOtp}
                    className="w-full py-3 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors cursor-pointer"
                  >
                    Verify &amp; Continue to Equipment →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP B: Equipment Add-ons */}
        {step === 'equipment' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-medium tracking-tight text-[#0a0a0a]">
                  Equipment rental add-ons
                </h3>
                <p className="text-xs text-[#6a6a6a] mt-0.5">
                  Pick gear at the front desk when you arrive. Optional.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#faf5e8] border border-[#ebe6d6]">
                Step 2 of 3
              </span>
            </div>

            {relevantEquipment.length > 0 ? (
              <div className="space-y-2">
                {relevantEquipment.map((item) => {
                  const isChecked = selectedEquipment.some((e) => e.id === item.id);
                  return (
                    <label
                      key={item.id}
                      onClick={() => toggleEquipment(item)}
                      className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-[#a4d4c5]/20 border-[#1a3a3a] ring-1 ring-[#1a3a3a]'
                          : 'bg-white hover:bg-[#faf5e8] border-[#e5e5e5]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                            isChecked
                              ? 'bg-[#0a0a0a] border-[#0a0a0a] text-white'
                              : 'border-[#6a6a6a] bg-white'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#0a0a0a]">{item.name}</div>
                          <div className="text-[11px] text-[#6a6a6a]">{item.unit}</div>
                        </div>
                      </div>
                      <div className="font-semibold text-xs text-[#0a0a0a]">
                        +{formatCurrency(item.price)}
                      </div>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#6a6a6a]">
                Standard equipment included with this court session.
              </p>
            )}

            {/* Running Total */}
            <div className="p-3.5 rounded-xl bg-[#faf5e8] border border-[#ebe6d6] text-xs space-y-1.5">
              <div className="flex justify-between text-[#6a6a6a]">
                <span>Slot booking ({currentFac.name})</span>
                <span>{formatCurrency(hold.amount)}</span>
              </div>
              {equipmentTotal > 0 && (
                <div className="flex justify-between text-[#6a6a6a]">
                  <span>Equipment rentals ({selectedEquipment.length} items)</span>
                  <span>+{formatCurrency(equipmentTotal)}</span>
                </div>
              )}
              <div className="pt-1.5 border-t border-[#ebe6d6] flex justify-between font-bold text-sm text-[#0a0a0a]">
                <span>Total amount</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => setStep('payment')}
                className="w-full py-3 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Proceed to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP C: Mock Payment Gateway */}
        {step === 'payment' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-medium tracking-tight text-[#0a0a0a]">
                  Confirm &amp; pay
                </h3>
                <p className="text-xs text-[#6a6a6a] mt-0.5">
                  Simulated payment gateway for demo testing.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#faf5e8] border border-[#ebe6d6]">
                Step 3 of 3
              </span>
            </div>

            {/* Deposit vs Full Payment selector */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#faf5e8] border border-[#ebe6d6]">
              <button
                type="button"
                onClick={() => setIsDeposit(false)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  !isDeposit ? 'bg-[#0a0a0a] text-white shadow-sm' : 'text-[#6a6a6a] hover:text-[#0a0a0a]'
                }`}
              >
                Pay Full · {formatCurrency(grandTotal)}
              </button>
              <button
                type="button"
                onClick={() => setIsDeposit(true)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isDeposit ? 'bg-[#0a0a0a] text-white shadow-sm' : 'text-[#6a6a6a] hover:text-[#0a0a0a]'
                }`}
              >
                Pay 50% Deposit · {formatCurrency(Math.round(grandTotal / 2))}
              </button>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#0a0a0a]">
                Select payment method
              </label>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPayMethod('upi')}
                  className={`p-3 rounded-xl border font-medium text-center transition-all cursor-pointer ${
                    payMethod === 'upi'
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                      : 'border-[#e5e5e5] bg-white text-[#0a0a0a] hover:bg-[#faf5e8]'
                  }`}
                >
                  UPI (GPay / PhonePe)
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod('card')}
                  className={`p-3 rounded-xl border font-medium text-center transition-all cursor-pointer ${
                    payMethod === 'card'
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                      : 'border-[#e5e5e5] bg-white text-[#0a0a0a] hover:bg-[#faf5e8]'
                  }`}
                >
                  Credit / Debit Card
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod('counter')}
                  className={`p-3 rounded-xl border font-medium text-center transition-all cursor-pointer ${
                    payMethod === 'counter'
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                      : 'border-[#e5e5e5] bg-white text-[#0a0a0a] hover:bg-[#faf5e8]'
                  }`}
                >
                  Desk / Walk-in Cash
                </button>
              </div>

              {payMethod === 'upi' && (
                <div className="p-3 rounded-xl bg-white border border-[#e5e5e5] space-y-1 mt-2">
                  <label className="text-[11px] text-[#6a6a6a] block">Enter Virtual Payment Address (VPA)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full text-xs font-mono py-1 px-2 border rounded bg-[#faf5e8] text-[#0a0a0a]"
                  />
                  <span className="text-[10px] text-[#6a6a6a]">Instant authorization without leaving the page.</span>
                </div>
              )}

              {payMethod === 'card' && (
                <div className="p-3 rounded-xl bg-white border border-[#e5e5e5] space-y-2 mt-2 text-xs">
                  <input
                    type="text"
                    placeholder="4532 •••• •••• 8821"
                    defaultValue="4532 9988 1234 8821"
                    className="w-full py-1.5 px-2.5 border rounded bg-[#faf5e8] font-mono text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="MM/YY"
                      defaultValue="08/28"
                      className="py-1.5 px-2.5 border rounded bg-[#faf5e8] font-mono text-xs text-center"
                    />
                    <input
                      type="text"
                      placeholder="CVV"
                      defaultValue="742"
                      className="py-1.5 px-2.5 border rounded bg-[#faf5e8] font-mono text-xs text-center"
                    />
                  </div>
                </div>
              )}

              {payMethod === 'counter' && (
                <div className="p-3 rounded-xl bg-[#a4d4c5]/20 border border-[#a4d4c5] text-xs text-[#0a0a0a] mt-2">
                  Pay at the Arcade reception when you check in. Your slot will be reserved immediately.
                </div>
              )}
            </div>

            {/* Payment Summary */}
            <div className="p-4 rounded-xl bg-[#faf5e8] border border-[#ebe6d6] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6a6a6a]">
                <span>Total bill</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
              {isDeposit && (
                <div className="flex justify-between text-[#6a6a6a]">
                  <span>Balance payable at reception</span>
                  <span>{formatCurrency(grandTotal - dueNow)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#ebe6d6] flex justify-between text-sm font-bold text-[#0a0a0a]">
                <span>Paying right now</span>
                <span className="text-base text-[#1a3a3a]">{formatCurrency(dueNow)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => onConfirmBooking(dueNow, isDeposit, selectedEquipment, customerName)}
                className="w-full py-3.5 rounded-xl bg-[#0a0a0a] text-white font-semibold text-sm hover:bg-[#222] transition-colors shadow-sm cursor-pointer"
              >
                Pay {formatCurrency(dueNow)} &amp; Confirm Booking →
              </button>

              <button
                onClick={() => onReleaseHold('Payment simulation cancelled. The slot has been released back into the live pool.')}
                className="w-full py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                Simulate failed payment / Release hold
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
