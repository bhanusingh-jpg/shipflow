import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../api/auth';
import { api } from '../api/client';

type Partner = { code: string; name: string; description: string; supportsCod: boolean };
type Quote = {
  partnerCode: string;
  partnerName: string;
  serviceable: boolean;
  message?: string;
  grandTotal: number;
  etaDays: number;
  chargeableWeightKg: number;
  basicFreight: number;
  fuelSurcharge: number;
  gst: number;
};

const defaultAddress = {
  name: '',
  phone: '9876543210',
  line1: '',
  city: '',
  state: 'Rajasthan',
  pincode: '305001',
};

export default function CreateBookingPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnerCode, setPartnerCode] = useState('SWIFTSHIP');
  const [autoCheapest, setAutoCheapest] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'PREPAID' | 'COD'>('PREPAID');
  const [weightKg, setWeightKg] = useState(5);
  const [lengthCm, setLengthCm] = useState(40);
  const [widthCm, setWidthCm] = useState(30);
  const [heightCm, setHeightCm] = useState(20);
  const [pieces, setPieces] = useState(1);
  const [goodsValue, setGoodsValue] = useState(1000);
  const [codAmount, setCodAmount] = useState(1000);
  const [serviceType, setServiceType] = useState('SURFACE');
  const [pickup, setPickup] = useState({
    ...defaultAddress,
    name: 'Warehouse A',
    line1: 'Plot 12 Industrial Area',
    city: 'Ajmer',
  });
  const [drop, setDrop] = useState({
    ...defaultAddress,
    name: 'Customer B',
    line1: '12 MG Road',
    city: 'Jaipur',
    pincode: '302001',
  });
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<Partner[]>('/partners', { token }).then(setPartners).catch((e) => setError(e.message));
  }, [token]);

  async function loadQuotes() {
    setError('');
    try {
      const res = await api<{ quotes: Quote[] }>('/rates/quote', {
        method: 'POST',
        token,
        body: JSON.stringify({
          fromPincode: pickup.pincode,
          toPincode: drop.pincode,
          fromState: pickup.state,
          toState: drop.state,
          weightKg: Number(weightKg),
          lengthCm: Number(lengthCm),
          widthCm: Number(widthCm),
          heightCm: Number(heightCm),
          paymentMode,
          codAmount: paymentMode === 'COD' ? Number(codAmount) : undefined,
        }),
      });
      setQuotes(res.quotes);
      const best = res.quotes.find((q) => q.serviceable);
      if (best && autoCheapest) setPartnerCode(best.partnerCode);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const booking = await api<{ _id: string }>('/bookings', {
        method: 'POST',
        token,
        body: JSON.stringify({
          partnerCode: autoCheapest ? undefined : partnerCode,
          autoSelectCheapest: autoCheapest,
          pickup,
          drop,
          weightKg: Number(weightKg),
          lengthCm: Number(lengthCm),
          widthCm: Number(widthCm),
          heightCm: Number(heightCm),
          pieces: Number(pieces),
          paymentMode,
          codAmount: paymentMode === 'COD' ? Number(codAmount) : undefined,
          goodsValue: Number(goodsValue),
          serviceType,
        }),
      });
      navigate(`/bookings/${booking._id}`);
    } catch (err: any) {
      setError(err.message || 'Create failed');
    } finally {
      setLoading(false);
    }
  }

  function addr(label: string, value: typeof pickup, set: (v: typeof pickup) => void) {
    return (
      <fieldset className="card inner">
        <legend>{label}</legend>
        {(['name', 'phone', 'line1', 'city', 'state', 'pincode'] as const).map((k) => (
          <label key={k}>
            {k}
            <input
              value={value[k]}
              onChange={(e) => set({ ...value, [k]: e.target.value })}
              required
            />
          </label>
        ))}
      </fieldset>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h2>New booking</h2>
        <button type="button" className="btn btn-sm" onClick={loadQuotes}>
          Compare rates
        </button>
      </div>
      <form className="card form-grid" onSubmit={onSubmit}>
        <label className="check">
          <input
            type="checkbox"
            checked={autoCheapest}
            onChange={(e) => setAutoCheapest(e.target.checked)}
          />
          Auto-select cheapest serviceable partner
        </label>
        {!autoCheapest && (
          <label>
            Partner
            <select value={partnerCode} onChange={(e) => setPartnerCode(e.target.value)}>
              {partners.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name} — {p.description}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Payment
          <select
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value as 'PREPAID' | 'COD')}
          >
            <option value="PREPAID">PREPAID</option>
            <option value="COD">COD</option>
          </select>
        </label>
        <label>
          Weight (kg)
          <input
            type="number"
            step="0.1"
            min="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
          />
        </label>
        <div className="dims">
          <label>
            L (cm)
            <input type="number" value={lengthCm} onChange={(e) => setLengthCm(Number(e.target.value))} />
          </label>
          <label>
            W (cm)
            <input type="number" value={widthCm} onChange={(e) => setWidthCm(Number(e.target.value))} />
          </label>
          <label>
            H (cm)
            <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
          </label>
        </div>
        <label>
          Pieces
          <input type="number" min="1" value={pieces} onChange={(e) => setPieces(Number(e.target.value))} />
        </label>
        <label>
          Goods value
          <input
            type="number"
            min="1"
            value={goodsValue}
            onChange={(e) => setGoodsValue(Number(e.target.value))}
          />
        </label>
        {paymentMode === 'COD' && (
          <label>
            COD amount
            <input
              type="number"
              min="1"
              value={codAmount}
              onChange={(e) => setCodAmount(Number(e.target.value))}
            />
          </label>
        )}
        <label>
          Service
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="SURFACE">SURFACE</option>
            <option value="EXPRESS">EXPRESS</option>
          </select>
        </label>

        {addr('Pickup', pickup, setPickup)}
        {addr('Drop', drop, setDrop)}

        {quotes.length > 0 && (
          <div className="card inner">
            <h3>Rate comparison</h3>
            <table>
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Serviceable</th>
                  <th>Chargeable kg</th>
                  <th>Total</th>
                  <th>ETA</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((q) => (
                  <tr key={q.partnerCode}>
                    <td>{q.partnerName}</td>
                    <td>{q.serviceable ? 'Yes' : q.message || 'No'}</td>
                    <td>{q.chargeableWeightKg}</td>
                    <td>{q.serviceable ? `₹${q.grandTotal}` : '—'}</td>
                    <td>{q.serviceable ? `${q.etaDays}d` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="hint">
          Inspired by real PTL flows: quote → serviceability → book → orchestrate → track via webhook.
        </p>
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={loading} type="submit">
          {loading ? 'Orchestrating…' : 'Create & orchestrate'}
        </button>
      </form>
    </div>
  );
}
