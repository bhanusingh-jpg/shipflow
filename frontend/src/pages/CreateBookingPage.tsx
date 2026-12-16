import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../api/auth';
import { api } from '../api/client';

type Partner = { code: string; name: string; description: string; supportsCod: boolean };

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
  const [paymentMode, setPaymentMode] = useState<'PREPAID' | 'COD'>('PREPAID');
  const [weightKg, setWeightKg] = useState(5);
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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<Partner[]>('/partners', { token }).then(setPartners).catch((e) => setError(e.message));
  }, [token]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const booking = await api<{ _id: string }>('/bookings', {
        method: 'POST',
        token,
        body: JSON.stringify({
          partnerCode,
          pickup,
          drop,
          weightKg: Number(weightKg),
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

  function addr(
    label: string,
    value: typeof pickup,
    set: (v: typeof pickup) => void,
  ) {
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
      </div>
      <form className="card form-grid" onSubmit={onSubmit}>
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
        <label>
          Pieces
          <input
            type="number"
            min="1"
            value={pieces}
            onChange={(e) => setPieces(Number(e.target.value))}
          />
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

        <p className="hint">
          Try failures: MetroExpress + COD, LocalHaul with different states, SwiftShip weight &gt; 50.
        </p>
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={loading} type="submit">
          {loading ? 'Orchestrating…' : 'Create & orchestrate'}
        </button>
      </form>
    </div>
  );
}
