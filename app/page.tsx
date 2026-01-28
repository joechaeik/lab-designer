"use client"; // 이 한 줄이 마법의 해결사입니다!

import dynamic from 'next/dynamic';

// 이제 ssr: false 옵션을 안심하고 사용할 수 있습니다.
const RoomCanvas = dynamic(() => import('../components/RoomCanvas'), {
  ssr: false,
});

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-slate-50">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex mb-10">
        <h1 className="text-4xl font-extrabold text-blue-900 tracking-tight">
          Lab Layout Designer <span className="text-blue-500">v1.0</span>
        </h1>
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4">
          Naju Lab Project Initialized
        </p>
      </div>

      {/* 우리가 만든 캔버스 컴포넌트 */}
      <div className="bg-white p-4 rounded-2xl shadow-2xl">
        <RoomCanvas />
      </div>

      <footer className="mt-10 text-gray-500 text-xs text-center">
        <p>© 2026 Lab Designer Project - Vibe Coder Mode</p>
        <p className="mt-2 text-blue-300">"Build your lab block by block"</p>
      </footer>
    </main>
  );
}