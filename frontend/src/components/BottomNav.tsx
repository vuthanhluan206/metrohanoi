import { Home, Ticket, Map, User, QrCode, TrainFront } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/user', icon: Home, label: 'Trang chủ' },
  { path: '/user/tickets', icon: Ticket, label: 'Vé của tôi' },
  { path: '/user/qr', icon: QrCode, label: 'Mã QR' },
  { path: '/user/stations', icon: Map, label: 'Tìm ga' },
  { path: '/user/profile', icon: User, label: 'Cá nhân' },
];

export default function BottomNav() {
  return (
    <nav className="user-nav" aria-label="Điều hướng chính">
      <NavLink to="/user" className="user-brand" aria-label="Hanoi Metro - Trang chủ">
        <TrainFront size={30} aria-hidden="true" />
        <span>HANOI METRO<small>Hành trình xanh mỗi ngày</small></span>
      </NavLink>
      <div className="user-nav-items">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path} end={path === '/user'}
            className={({ isActive }) => ['user-nav-link', isActive ? 'is-active' : '', path === '/user/qr' ? 'user-nav-qr' : ''].join(' ')}>
            <Icon size={22} aria-hidden="true" /><span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
