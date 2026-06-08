# Order Reliability CLI

A dependency-free CLI that analyses order event data and reports operational reliability signals for a food delivery marketplace.

## Features

- Reads JSON event streams
- Calculates late order rate, average lateness, cancellation rate, and SLA risk
- Breaks down reliability by restaurant and courier
- Highlights the most common delay drivers

## Run

```bash
npm test
npm start -- --input ./data/order-events.json
```

## Example Output

```text
Order Reliability Report
Late orders: 2/8 (25%)
Cancellation rate: 12.5%
Top delay driver: courier_wait
```

