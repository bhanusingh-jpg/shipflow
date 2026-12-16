import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../api/auth';
import { api } from '../api/client';

type Booking = {
  _id: string;
  referenceId: string;
  partnerCode: string;
  status: string;
  awbNumber?: string;
  failureReason?: string;
  pickup: Record<string, string>;
  drop: Record<string, string>;
  weightKg: number;
  paymentMode: string;
  workflowSteps: { name: string; status: string; message?: string }[];
  trackingEvents: { code: string; message: string; at: string; location?: string }[];
  label?: Record<string, unknown>;
};

export default function BookingDetailPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!id) return;
    const data = await api<Booking>(`/bookings/${id}`, { token });
    setBooking(data);
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [id, token]);

  async function cancel() {
    if (!id || !confirm('Cancel this shipment with the partner?')) return;
    setBusy(true);
    setError('');
    try {
      await api(`/bookings/${id}/cancel`, { method: 'POST', token });
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (!booking) {
    return (
      <div>
        {error ? <div className="error">{error}</div> : <p className="muted">Loading…</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <Link to="/">← Back</Link>
          <h2>{booking.referenceId}</h2>
        </div>
        {booking.status === 'CONFIRMED' && (
          <button className="btn btn-danger" disabled={busy} onClick={cancel}>
            Cancel with partner
          </button>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      <div className="grid-2">
        <div className="card">
          <h3>Summary</h3>
          <p>
            <b>Status:</b>{' '}
            <span className={`pill status-${booking.status.toLowerCase()}`}>{booking.status}</span>
          </p>
          <p>
            <b>Partner:</b> {booking.partnerCode}
          </p>
          <p>
            <b>AWB:</b> {booking.awbNumber || '—'}
          </p>
          <p>
            <b>Payment:</b> {booking.paymentMode} · <b>Weight:</b> {booking.weightKg} kg
          </p>
          {booking.failureReason && (
            <div className="error">Failure: {booking.failureReason}</div>
          )}
          <p>
            <b>Pickup:</b> {booking.pickup.city}, {booking.pickup.state} ({booking.pickup.pincode})
          </p>
          <p>
            <b>Drop:</b> {booking.drop.city}, {booking.drop.state} ({booking.drop.pincode})
          </p>
        </div>

        <div className="card">
          <h3>Orchestration steps</h3>
          <ol className="steps">
            {booking.workflowSteps?.map((s) => (
              <li key={s.name}>
                <span className={`pill status-${s.status.toLowerCase()}`}>{s.status}</span>{' '}
                <b>{s.name}</b>
                {s.message ? <span className="muted"> — {s.message}</span> : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="card">
          <h3>Tracking</h3>
          <ul className="timeline">
            {(booking.trackingEvents || []).map((e, i) => (
              <li key={i}>
                <b>{e.code}</b> — {e.message}
                <div className="muted">
                  {new Date(e.at).toLocaleString()}
                  {e.location ? ` · ${e.location}` : ''}
                </div>
              </li>
            ))}
            {!booking.trackingEvents?.length && <li className="muted">No events yet</li>}
          </ul>
        </div>

        <div className="card">
          <h3>Label</h3>
          {booking.label ? (
            <pre className="code">{JSON.stringify(booking.label, null, 2)}</pre>
          ) : (
            <p className="muted">Label appears after successful orchestration</p>
          )}
        </div>
      </div>
    </div>
  );
}
