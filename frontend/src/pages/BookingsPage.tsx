import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../api/auth';
import { api } from '../api/client';

type Booking = {
  _id: string;
  referenceId: string;
  partnerCode: string;
  status: string;
  awbNumber?: string;
  drop: { city: string };
  createdAt: string;
  failureReason?: string;
};

export default function BookingsPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState<Booking[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Booking[]>('/bookings', { token })
      .then(setRows)
      .catch((e) => setError(e.message));
  }, [token]);

  return (
    <div>
      <div className="page-head">
        <h2>Bookings</h2>
        <Link className="btn" to="/bookings/new">
          Create booking
        </Link>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Partner</th>
              <th>Status</th>
              <th>AWB</th>
              <th>Destination</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No bookings yet — compare rates, then create one to run orchestration.
                </td>
              </tr>
            )}
            {rows.map((b) => (
              <tr key={b._id}>
                <td>{b.referenceId}</td>
                <td>{b.partnerCode}</td>
                <td>
                  <span className={`pill status-${b.status.toLowerCase()}`}>{b.status}</span>
                </td>
                <td>{b.awbNumber || '—'}</td>
                <td>{b.drop?.city}</td>
                <td>
                  <Link to={`/bookings/${b._id}`}>Open</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
