# Courier Dispatch Simulator

An interactive browser simulation for courier assignment in a food delivery marketplace. It models incoming restaurant orders, courier positions, delivery windows, batching pressure, and assignment strategy.

## Features

- Live map-style canvas showing restaurants, couriers, and active orders
- Assignment modes: nearest courier, capacity-aware, and ETA-balanced
- Adjustable order rate, courier count, and traffic intensity
- Marketplace KPIs for SLA risk, average ETA, courier utilization, and late orders
- Deterministic simulation seed for repeatable demos

## Run

Open `index.html` in a browser.

```bash
open index.html
```

## Interview Talking Points

- How assignment strategy changes the operational outcome
- Why marketplace KPIs can conflict with one another
- Where the simulation could be extended with real routing, batching, and forecasting

