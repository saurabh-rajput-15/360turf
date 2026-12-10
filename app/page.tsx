'use client';

import dynamic from 'next/dynamic';

const ArcadeClient = dynamic(() => import('@/components/ArcadeClient'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-[#fffaf0] flex items-center justify-center p-6">
      <div className="flex items-center gap-3 text-sm font-semibold text-[#0a0a0a]">
        <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#ffd0b0] to-[#ff4d8b] animate-spin" />
        <span>Loading The Arcade...</span>
      </div>
    </div>
  ),
});

export default function Page() {
  return <ArcadeClient />;
}
