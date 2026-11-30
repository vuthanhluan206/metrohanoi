import { Outlet } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

export default function MobileLayout() {
  return (
    <div className="user-shell">
      <a href="#user-content" className="user-skip-link">Đến nội dung chính</a>
      <BottomNav />
      <main id="user-content" className="user-content" tabIndex={-1}><Outlet /></main>
    </div>
  );
}
