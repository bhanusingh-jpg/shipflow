# ShipFlow architecture notes

## Why this project

Demonstrates the same patterns used in real logistics backends:

1. **Combined portal** — one UI for book / label / track / cancel  
2. **Partner adapter factory** — each courier implements the same interface  
3. **Step orchestration** — multi-step booking with persisted step status (Temporal-style clarity without requiring a Temporal cluster for the demo)  
4. **Clear partner errors** — failed steps expose `failureReason` to ops/UI  

## Partner contract

Every partner implements:

- `createShipment`
- `cancelShipment`
- `getLabel`

Factory returns the adapter by `partnerCode`. Adding a new courier = new adapter + register in factory.

## Demo failure modes (for interviews)

| Partner | Trigger | Error |
|---------|---------|--------|
| SwiftShip | weight > 50 kg | WEIGHT_LIMIT |
| SwiftShip | COD > 25000 | COD_LIMIT |
| MetroExpress | COD | COD_NOT_SUPPORTED |
| MetroExpress | drop pin `000000` | PIN_NOT_SERVICEABLE |
| LocalHaul | pickup.state ≠ drop.state | INTERSTATE_BLOCKED |
