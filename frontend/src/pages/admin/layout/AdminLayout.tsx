import { useRef } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Ticket, QrCode, TrainFront, BarChart3, ShieldAlert, LogOut, Menu, X } from 'lucide-react';
import { authApi } from '../../../api/auth.api';
import './admin.css';

const navItems = [
  { name: 'Tổng quan', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Duyệt hồ sơ', path: '/admin/priority-applications', icon: ShieldAlert },
  { name: 'Quét QR', path: '/admin/scan-qr', icon: QrCode },
  { name: 'Chuyến tàu', path: '/admin/trips', icon: TrainFront },
  { name: 'Quản lý vé', path: '/admin/tickets', icon: Ticket },
  { name: 'Khách hàng', path: '/admin/users', icon: Users },
  { name: 'Báo cáo', path: '/admin/reports', icon: BarChart3 },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const menu = useRef<HTMLDialogElement>(null);
  const title = navItems.find(item => location.pathname.startsWith(item.path))?.name ?? 'Quản trị';
  const handleLogout = async () => {
    menu.current?.close();
    try { await authApi.logout(); }
    catch { console.warn('Logout request failed, continuing with local cleanup.'); }
    finally { localStorage.clear(); navigate('/admin/login'); }
  };
  const navigation = navItems.map(({ name, path, icon: Icon }) => (
    <NavLink key={path} to={path} onClick={() => menu.current?.close()}
      className={({ isActive }) => `flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition ${isActive ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600 hover:bg-slate-50'}`}>
      <Icon size={20} aria-hidden="true" />{name}
    </NavLink>
  ));
  const logout = <button onClick={handleLogout} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 text-sm font-semibold text-red-700"><LogOut size={18} />Đăng xuất</button>;
  return (
    <div className="admin-shell flex min-h-dvh bg-slate-50 text-slate-900">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <NavLink to="/admin/dashboard" className="flex min-h-24 items-center gap-3 border-b border-slate-100 px-6">
          <span className="rounded-2xl bg-emerald-700 p-3 text-white"><TrainFront size={24} /></span>
          <span><span className="block text-sm font-black tracking-wide">HANOI METRO</span><span className="text-xs text-slate-500">Trung tâm quản trị</span></span>
        </NavLink>
        <nav aria-label="Điều hướng quản trị" className="flex-1 space-y-1 overflow-y-auto p-4">{navigation}</nav>
        <div className="border-t border-slate-100 p-4">{logout}</div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden">
          <NavLink to="/admin/dashboard" aria-label="Hanoi Metro - Tổng quan" className="flex min-w-0 items-center gap-3">
            <span className="rounded-xl bg-emerald-700 p-2 text-white"><TrainFront size={22} /></span>
            <span className="min-w-0"><span className="block text-[10px] font-bold tracking-widest text-emerald-700">HANOI METRO · ADMIN</span><span className="block truncate text-sm font-bold">{title}</span></span>
          </NavLink>
          <button aria-label="Mở menu quản trị" onClick={() => menu.current?.showModal()} className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200"><Menu size={22} /></button>
        </header>
        <main key={location.pathname} id="admin-content" className="admin-content mx-auto w-full max-w-7xl p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-28 lg:p-8"><Outlet /></main>
      </div>
      <nav aria-label="Truy cập nhanh" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        {[navItems[0], navItems[2], navItems[4]].map(({ name, path, icon: Icon }) => (
          <NavLink key={path} to={path} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold ${isActive ? 'bg-emerald-50 text-emerald-800' : 'text-slate-500'}`}><Icon size={21} />{name}</NavLink>
        ))}
        <button onClick={() => menu.current?.showModal()} className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold text-slate-500"><Menu size={21} />Danh mục</button>
      </nav>
      <dialog ref={menu} aria-labelledby="admin-menu-title" className="admin-menu m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm">
        <div className="mb-4 flex items-center justify-between">
          <div><h2 id="admin-menu-title" className="font-bold">Điều hành Metro</h2><p className="mt-1 text-xs text-slate-500">Chọn chức năng quản trị</p></div>
          <button autoFocus aria-label="Đóng menu" onClick={() => menu.current?.close()} className="flex size-11 items-center justify-center rounded-full bg-slate-100"><X size={20} /></button>
        </div>
        <nav aria-label="Tất cả chức năng quản trị" className="space-y-1">{navigation}</nav>
        <div className="mt-4 border-t border-slate-100 pt-4">{logout}</div>
      </dialog>
    </div>
  );
}
