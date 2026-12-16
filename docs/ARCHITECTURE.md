# ShipFlow architecture (v1.1)

Patterns aligned with real logistics cores (rate engine + booking + partner adapters + webhooks), implemented as a portable portfolio app.

## Modules

| Module | Role |
|--------|------|
| `auth` / `users` | JWT register/login |
| `rates` | Zone quotes, volumetric weight, fuel/COD/GST, serviceability |
| `partners` | Adapter factory (create / cancel / label) |
| `orchestration` | Persisted multi-step booking workflow |
| `bookings` | Create with quote snapshot, cancel, retry |
| `tracking` | Public webhook + simulate progression |
| `analytics` | Ops dashboard aggregates |

## Quote formula (mock but realistic)

1. Zones from pincode prefix (N/W/S/E/C)  
2. Volumetric kg = L×W×H / 5000  
3. Chargeable = max(actual, volumetric, 1)  
4. Basic = max(minFreight, chargeable × ₹/kg × lane multiplier)  
5. + fuel % + COD fee + remote surcharge + 18% GST  

## Partner failure demos

| Trigger | Result |
|---------|--------|
| MetroExpress + COD | Not serviceable / create fail |
| LocalHaul interstate | Blocked |
| SwiftShip weight > 50 | Partner create error |
| Drop pin `000000` | Serviceability fail |
