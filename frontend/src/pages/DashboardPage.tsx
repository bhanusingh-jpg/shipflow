import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../api/auth';
import { api } from '../api/client';

type Dash = {
  totalBookings: number;
  confirmed: number;
  failed: number;
  cancelled: number;
  successRatePct: number;
  totalQuotedFreightInr: number;
  byPartner: Record<string, number>;
  recent: {
    id: string;
    referenceId: string;
    status: string;
    partnerCode: string;
    awbNumber?: string;
    grandTotal?: number;
  }[];
};

export default function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Dash>('/analytics/dashboard', { token })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [token]);

  if (error) return <div className="error">{error}</div>;
  if (!data) return <p className="muted">Loading dashboard…</p>;

  return (
    <div>
      <div className="page-head">
        <h2>Operations dashboard</h2>
        <Link className="btn" to="/bookings/new">
          New booking
        </Link>
      </div>

      <div className="stats">
        <div className="stat card">
          <div className="stat-label">Total bookings</div>
          <div className="stat-value">{data.totalBookings}</div>
        </div>
        <div className="stat card">
          <div className="stat-label">Confirmed</div>
          <div className="stat-value">{data.confirmed}</div>
        </div>
        <div className="stat card">
          <div className="stat-label">Success rate</div>
          <div className="stat-value">{data.successRatePct}%</div>
        </div>
        <div className="stat card">
          <div className="stat-label">Quoted freight</div>
          <div className="stat-value">₹{data.totalQuotedFreightInr}</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>By partner</h3>
          <ul>
            {Object.entries(data.byPartner).map(([k, v]) => (
              <li key={k}>
                <b>{k}</b>: {v}
              </li>
            ))}
            {!Object.keys(data.byPartner).length && <li className="muted">No data yet</li>}
          </ul>
        </div>
        <div className="card">
          <h3>Recent</h3>
          <ul className="timeline">
            {data.recent.map((r) => (
              <li key={r.id}>
                <Link to={`/bookings/${r.id}`}>{r.referenceId}</Link> · {r.partnerCode} ·{' '}
                <span className={`pill status-${r.status.toLowerCase()}`}>{r.status}</span>
                {r.grandTotal != null ? ` · ₹${r.grandTotal}` : ''}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
