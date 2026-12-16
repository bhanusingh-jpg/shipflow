const API = process.env.API_URL || 'http://localhost:3000/api';

async function req(method, path, body, token) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${JSON.stringify(data)}`);
  return data;
}

const login = await req('POST', '/auth/login', {
  email: 'demo@shipflow.dev',
  password: 'ShipFlow@123',
});
const token = login.accessToken;
console.log('✓ login');

const quotes = await req(
  'POST',
  '/rates/quote',
  {
    fromPincode: '305001',
    toPincode: '302001',
    fromState: 'Rajasthan',
    toState: 'Rajasthan',
    weightKg: 5,
    lengthCm: 40,
    widthCm: 30,
    heightCm: 20,
    paymentMode: 'PREPAID',
  },
  token,
);
console.log('✓ quotes', quotes.quotes.map((q) => `${q.partnerCode}:${q.serviceable ? q.grandTotal : 'X'}`).join(' '));

const booking = await req(
  'POST',
  '/bookings',
  {
    autoSelectCheapest: true,
    pickup: {
      name: 'WH',
      phone: '9876543210',
      line1: 'Plot 1',
      city: 'Ajmer',
      state: 'Rajasthan',
      pincode: '305001',
    },
    drop: {
      name: 'Cust',
      phone: '9876543211',
      line1: 'MG Road',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302001',
    },
    weightKg: 5,
    pieces: 1,
    paymentMode: 'PREPAID',
    goodsValue: 1000,
    serviceType: 'SURFACE',
  },
  token,
);
console.log('✓ booking', booking.status, booking.awbNumber, '₹' + booking.quote?.grandTotal);

const track = await req('POST', `/tracking/simulate/${booking.awbNumber}`, null, token);
console.log('✓ tracking simulated', track.simulatedEvents, 'events');

const dash = await req('GET', '/analytics/dashboard', null, token);
console.log('✓ dashboard', dash.totalBookings, 'bookings', dash.successRatePct + '% success');

console.log('\nE2E smoke passed');
