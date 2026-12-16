import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../api/auth';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <Link to="/">ShipFlow</Link>
          <span className="tag">Logistics portal</span>
        </div>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/bookings">Bookings</Link>
          <Link to="/bookings/new" className="btn btn-sm">
            New booking
          </Link>
          <button
            className="linkish"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Logout ({user?.name})
          </button>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
