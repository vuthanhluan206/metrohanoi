// src/templates/MobileLayout.tsx
import { Outlet } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

export default function MobileLayout() {
  return (
    <div className="w-full h-screen bg-gray-100 flex justify-center overflow-hidden">
      <div className="w-full max-w-md bg-white h-full relative flex flex-col shadow-xl">
        {/* Nội dung của từng trang */}
        <div className="flex-1 overflow-y-auto pb-20">
          <Outlet />
        </div>

        <BottomNav />
      </div>
    </div>
  );
}
