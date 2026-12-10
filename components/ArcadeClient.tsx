'use client';

import React, { useState, useEffect } from 'react';
import {
  ActiveHold,
  AcademyEnrolment,
  BookingRecord,
  EquipmentItem,
  FACILITIES,
  StudentNote,
  formatIsoDate,
  getDaysList,
  getInitialSeedData,
  getSlotPrice,
  getSlotsForFacility,
  stringHash
} from '@/lib/arcade-data';
import { Navbar } from '@/components/Navbar';
import { LandingHero } from '@/components/LandingHero';
import { BookingView } from '@/components/BookingView';
import { DurationModal } from '@/components/DurationModal';
import { CheckoutModal } from '@/components/CheckoutModal';
import { TicketPassModal } from '@/components/TicketPassModal';
import { WhatsAppModal } from '@/components/WhatsAppModal';
import { AcademyView } from '@/components/AcademyView';
import { MyBookingsView } from '@/components/MyBookingsView';
import { AdminView } from '@/components/AdminView';

export default function ArcadeClient() {
  // Navigation View
  const [currentView, setCurrentView] = useState<'land' | 'book' | 'academy' | 'my' | 'admin'>('land');

  // Days list (9 days)
  const [days] = useState<Date[]>(() => getDaysList(9));

  // Persistent User Session
  const [userPhone, setUserPhone] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('arcade_store_v2');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.userPhone) return parsed.userPhone;
        }
      } catch (e) {
        console.warn(e);
      }
    }
    return '9876543210';
  });

  // Core Data Store with lazy local storage hydration
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('arcade_store_v2');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.bookings) return parsed.bookings;
        }
      } catch (e) {
        console.warn(e);
      }
    }
    return getInitialSeedData().initialBookings;
  });

  const [enrolments, setEnrolments] = useState<AcademyEnrolment[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('arcade_store_v2');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.enrolments) return parsed.enrolments;
        }
      } catch (e) {
        console.warn(e);
      }
    }
    return getInitialSeedData().initialEnrolments;
  });

  const [attendance, setAttendance] = useState<Record<string, boolean>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('arcade_store_v2');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.attendance) return parsed.attendance;
        }
      } catch (e) {
        console.warn(e);
      }
    }
    return getInitialSeedData().initialAttendance;
  });

  const [blocks, setBlocks] = useState<Record<string, boolean>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('arcade_store_v2');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.blocks) return parsed.blocks;
        }
      } catch (e) {
        console.warn(e);
      }
    }
    return getInitialSeedData().initialBlocks;
  });

  const [coachNotes, setCoachNotes] = useState<Record<string, StudentNote[]>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('arcade_store_v2');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.coachNotes) return parsed.coachNotes;
        }
      } catch (e) {
        console.warn(e);
      }
    }
    return getInitialSeedData().initialNotes;
  });

  const [activeHold, setActiveHold] = useState<ActiveHold | null>(null);

  // Booking Flow State
  const [facId, setFacId] = useState<'turf' | 'badm' | 'pick' | 'bowl'>('turf');
  const [dayIndex, setDayIndex] = useState<number>(0);
  const [startMin, setStartMin] = useState<number | null>(null);
  const [endMin, setEndMin] = useState<number | null>(null);
  const [slotPriceTotal, setSlotPriceTotal] = useState<number>(0);

  // Modals
  const [isDurationModalOpen, setIsDurationModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [ticketModalBooking, setTicketModalBooking] = useState<BookingRecord | null>(null);
  const [whatsAppModalBooking, setWhatsAppModalBooking] = useState<BookingRecord | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Persist state changes to local storage
  useEffect(() => {
    try {
      localStorage.setItem(
        'arcade_store_v2',
        JSON.stringify({
          bookings,
          enrolments,
          attendance,
          blocks,
          coachNotes,
          userPhone
        })
      );
    } catch (e) {
      console.warn('Could not save to local storage', e);
    }
  }, [bookings, enrolments, attendance, blocks, coachNotes, userPhone]);

  // Slot Status Resolver
  const getSlotStatus = (
    facility: string,
    date: Date,
    min: number
  ): 'free' | 'mi' | 'bl' | 'x' => {
    const dateIso = formatIsoDate(date);
    const key = `${facility}|${dateIso}|${min}`;
    const now = new Date();
    const todayIso = formatIsoDate(now);

    // Is slot in the past today?
    if (dateIso === todayIso) {
      const curMins = now.getHours() * 60 + now.getMinutes();
      if (min <= curMins) return 'x';
    }

    // Is slot blocked by admin or maintenance?
    if (blocks[key]) return 'bl';

    // Is slot held by active hold (someone currently in checkout)?
    if (activeHold && activeHold.keys.includes(key) && activeHold.expiresAt > Date.now()) {
      return 'x';
    }

    // Is slot already booked?
    const confirmed = bookings.find(
      (b) => b.status === 'confirmed' && b.keys && b.keys.includes(key)
    );

    if (confirmed) {
      if (userPhone && confirmed.phone === userPhone) {
        return 'mi'; // Booked by me
      }
      return 'x'; // Booked by another player
    }

    // Hash simulation for realistic taken slots
    if (stringHash(key) % 100 < 22) {
      return 'x';
    }

    return 'free';
  };

  const isSlotFree = (facility: string, date: Date, min: number): boolean => {
    return getSlotStatus(facility, date, min) === 'free';
  };

  // Helper to construct slot keys across duration
  const generateSlotKeys = (
    facility: 'turf' | 'badm' | 'pick' | 'bowl',
    dateIso: string,
    start: number,
    end: number
  ): string[] => {
    const fac = FACILITIES[facility];
    const keys: string[] = [];
    for (let m = start; m < end; m += fac.slotDuration) {
      keys.push(`${facility}|${dateIso}|${m}`);
    }
    return keys;
  };

  // Handlers
  const handleSelectFacility = (f: 'turf' | 'badm' | 'pick' | 'bowl') => {
    setFacId(f);
    setStartMin(null);
    setEndMin(null);
    setCurrentView('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickBook = (
    f: 'turf' | 'badm' | 'pick' | 'bowl',
    dayIdx: number,
    start: number
  ) => {
    setFacId(f);
    setDayIndex(dayIdx);
    setStartMin(start);
    setEndMin(null);
    setCurrentView('book');
    setIsDurationModalOpen(true);
  };

  const handleSelectStartSlot = (min: number) => {
    setStartMin(min);
    setEndMin(null);
    setIsDurationModalOpen(true);
  };

  const handleSelectEnd = (end: number, price: number) => {
    setEndMin(end);
    setSlotPriceTotal(price);
    setIsDurationModalOpen(false);
  };

  const handleStartHoldAndCheckout = () => {
    if (startMin === null || endMin === null) return;
    const currentDay = days[dayIndex] || days[0];
    const dateIso = formatIsoDate(currentDay);
    const keys = generateSlotKeys(facId, dateIso, startMin, endMin);

    const newHold: ActiveHold = {
      facilityId: facId,
      dateIso,
      startMin,
      endMin,
      amount: slotPriceTotal,
      equipment: [],
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes from now
      keys
    };

    setActiveHold(newHold);
    setIsCheckoutModalOpen(true);
  };

  const handleConfirmBooking = (
    paidAmount: number,
    isDeposit: boolean,
    equipment: EquipmentItem[],
    customerName: string
  ) => {
    if (!activeHold) return;

    const id = 'AR' + Math.floor(1000 + Math.random() * 9000);
    const newBooking: BookingRecord = {
      id,
      facilityId: activeHold.facilityId,
      dateIso: activeHold.dateIso,
      startMin: activeHold.startMin,
      endMin: activeHold.endMin,
      amount: activeHold.amount + equipment.reduce((sum, e) => sum + e.price, 0),
      paid: paidAmount,
      isDeposit,
      status: 'confirmed',
      phone: userPhone || '9876543210',
      customerName: customerName || 'Player',
      createdAt: Date.now(),
      equipment,
      keys: activeHold.keys
    };

    setBookings((prev) => [newBooking, ...prev]);
    setActiveHold(null);
    setIsCheckoutModalOpen(false);
    setStartMin(null);
    setEndMin(null);

    // Open ticket pass modal immediately
    setTicketModalBooking(newBooking);
    showToast(`Booking #${id} confirmed! Match pass ready.`);
  };

  const handleReleaseHold = (reason?: string) => {
    setActiveHold(null);
    setIsCheckoutModalOpen(false);
    if (reason) {
      showToast(reason);
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const refundPct = 50; // Dynamic formula reflected
          return {
            ...b,
            status: 'cancelled' as const,
            paid: Math.round(b.paid * ((100 - refundPct) / 100))
          };
        }
        return b;
      })
    );
    showToast('Booking cancelled. Refund initiated to original payment method.');
  };

  const handleEnrolSuccess = (newEnrolment: AcademyEnrolment) => {
    setEnrolments((prev) => [newEnrolment, ...prev]);
    if (!userPhone) {
      setUserPhone(newEnrolment.guardianPhone);
    }
    showToast(`Student #${newEnrolment.id} enrolled in Academy!`);
  };

  const handleToggleBlock = (f: string, date: Date, min: number) => {
    const dateIso = formatIsoDate(date);
    const key = `${f}|${dateIso}|${min}`;
    setBlocks((prev) => {
      const copy = { ...prev };
      if (copy[key]) {
        delete copy[key];
        showToast(`Slot unblocked for public booking.`);
      } else {
        copy[key] = true;
        showToast(`Slot blocked for maintenance/academy.`);
      }
      return copy;
    });
  };

  const handleAddWalkIn = (
    f: 'turf' | 'badm' | 'pick' | 'bowl',
    date: Date,
    min: number
  ) => {
    const fac = FACILITIES[f];
    const dateIso = formatIsoDate(date);
    const key = `${f}|${dateIso}|${min}`;
    const price = getSlotPrice(f, date, min);

    const id = 'WK' + Math.floor(1000 + Math.random() * 9000);
    const newWalkIn: BookingRecord = {
      id,
      facilityId: f,
      dateIso,
      startMin: min,
      endMin: min + fac.slotDuration,
      amount: price,
      paid: price,
      status: 'confirmed',
      phone: 'walkin',
      customerName: 'Walk-in Cash Player',
      isWalkIn: true,
      createdAt: Date.now(),
      equipment: [],
      keys: [key]
    };

    setBookings((prev) => [newWalkIn, ...prev]);
    showToast(`Walk-in cash booking #${id} recorded!`);
  };

  const handleToggleAttendance = (studentId: string, dateIso: string) => {
    const attKey = `${dateIso}|${studentId}`;
    setAttendance((prev) => {
      const copy = { ...prev };
      copy[attKey] = !copy[attKey];
      return copy;
    });
  };

  const handleAddCoachNote = (
    studentId: string,
    text: string,
    tag: 'Technical' | 'Fitness' | 'Match Play' | 'General'
  ) => {
    const newNote: StudentNote = {
      id: 'nt' + Math.floor(1000 + Math.random() * 9000),
      studentId,
      dateIso: formatIsoDate(new Date()),
      coachName: 'Head Coach',
      text,
      tag
    };

    setCoachNotes((prev) => {
      const existing = prev[studentId] || [];
      return {
        ...prev,
        [studentId]: [newNote, ...existing]
      };
    });
    showToast('Coach progress note logged for student.');
  };

  return (
    <div className="min-h-screen bg-[#fffaf0] text-[#3a3a3a] flex flex-col font-sans selection:bg-[#ff4d8b] selection:text-white">
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        userPhone={userPhone}
        onLogout={() => {
          setUserPhone(null);
          showToast('Signed out of session.');
        }}
        onLoginClick={() => setIsLoginModalOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'land' && (
          <LandingHero
            days={days}
            isSlotFree={isSlotFree}
            onSelectFacility={handleSelectFacility}
            onQuickBook={handleQuickBook}
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentView === 'book' && (
          <BookingView
            facId={facId}
            dayIndex={dayIndex}
            startMin={startMin}
            endMin={endMin}
            totalPrice={slotPriceTotal}
            days={days}
            onSelectFacility={(f) => {
              setFacId(f);
              setStartMin(null);
              setEndMin(null);
            }}
            onSelectDay={(idx) => {
              setDayIndex(idx);
              setStartMin(null);
              setEndMin(null);
            }}
            onSelectStartSlot={handleSelectStartSlot}
            onOpenHoldModal={handleStartHoldAndCheckout}
            isSlotFree={isSlotFree}
            getSlotStatus={getSlotStatus}
          />
        )}

        {currentView === 'academy' && (
          <AcademyView
            enrolments={enrolments}
            userPhone={userPhone}
            onEnrolSuccess={handleEnrolSuccess}
          />
        )}

        {currentView === 'my' && (
          <MyBookingsView
            userPhone={userPhone}
            bookings={bookings}
            enrolments={enrolments}
            coachNotes={coachNotes}
            onOpenTicket={(b) => setTicketModalBooking(b)}
            onOpenWhatsApp={(b) => setWhatsAppModalBooking(b)}
            onCancelBooking={handleCancelBooking}
            onLoginRequest={() => setIsLoginModalOpen(true)}
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentView === 'admin' && (
          <AdminView
            bookings={bookings}
            enrolments={enrolments}
            attendance={attendance}
            blocks={blocks}
            coachNotes={coachNotes}
            days={days}
            onToggleBlock={handleToggleBlock}
            onAddWalkIn={handleAddWalkIn}
            onToggleAttendance={handleToggleAttendance}
            onAddCoachNote={handleAddCoachNote}
          />
        )}
      </main>

      {/* MODAL 1: Select Session Duration / End Time */}
      {isDurationModalOpen && startMin !== null && (
        <DurationModal
          facId={facId}
          day={days[dayIndex] || days[0]}
          startMin={startMin}
          isSlotFree={isSlotFree}
          onSelectEnd={handleSelectEnd}
          onClose={() => setIsDurationModalOpen(false)}
          onChangeEntry={() => {
            setIsDurationModalOpen(false);
            setStartMin(null);
            setEndMin(null);
          }}
        />
      )}

      {/* MODAL 2: 10-Minute Hold & Mock Checkout */}
      {isCheckoutModalOpen && activeHold && (
        <CheckoutModal
          hold={activeHold}
          userPhone={userPhone}
          onLogin={(phone) => setUserPhone(phone)}
          onConfirmBooking={handleConfirmBooking}
          onReleaseHold={handleReleaseHold}
        />
      )}

      {/* MODAL 3: Official Printable Match Pass & QR Code */}
      {ticketModalBooking && (
        <TicketPassModal
          booking={ticketModalBooking}
          onClose={() => setTicketModalBooking(null)}
          onOpenWhatsApp={(b) => {
            setTicketModalBooking(null);
            setWhatsAppModalBooking(b);
          }}
        />
      )}

      {/* MODAL 4: Interactive WhatsApp Notification Simulator */}
      {whatsAppModalBooking && (
        <WhatsAppModal
          booking={whatsAppModalBooking}
          onClose={() => setWhatsAppModalBooking(null)}
        />
      )}

      {/* MODAL 5: Standalone Mobile Quick Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0a0a0a]/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#fffaf0] w-full max-w-sm rounded-3xl p-6 sm:p-7 space-y-4 border border-[#e5e5e5] shadow-2xl">
            <h3 className="text-xl font-medium tracking-tight text-[#0a0a0a]">
              Log in to The Arcade
            </h3>
            <p className="text-xs text-[#6a6a6a]">
              Enter any 10-digit mobile number. Use demo OTP: 1234
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const ph = (form.elements.namedItem('phone') as HTMLInputElement).value;
                if (/^[6-9]\d{9}$/.test(ph.trim())) {
                  setUserPhone(ph.trim());
                  setIsLoginModalOpen(false);
                  showToast(`Signed in as +91 ${ph.trim()}`);
                } else {
                  showToast('Enter a valid 10-digit Indian phone number.');
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className="text-xs font-semibold text-[#0a0a0a] block mb-1">
                  Mobile Number
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-[#e5e5e5] bg-[#faf5e8] text-xs font-semibold text-[#0a0a0a]">
                    +91
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    maxLength={10}
                    defaultValue="9876543210"
                    placeholder="9876543210"
                    className="w-full px-3 py-2.5 rounded-r-xl border border-[#e5e5e5] bg-white text-xs text-[#0a0a0a]"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0a0a0a] text-white text-xs font-semibold hover:bg-[#222] transition-colors cursor-pointer"
                >
                  Log In (Demo OTP 1234)
                </button>
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-[#e5e5e5] bg-white text-xs font-semibold text-[#0a0a0a] hover:bg-[#faf5e8] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0a0a0a] text-white px-5 py-3 rounded-2xl text-xs font-medium shadow-2xl animate-in slide-in-from-bottom-2 fade-in max-w-[90vw] text-center border border-white/10">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
