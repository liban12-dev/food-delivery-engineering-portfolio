# Menu Margin API

A dependency-free Node.js API for recommending menu actions based on gross margin, demand, prep time, refund risk, and delivery friction.

## Endpoints

- `GET /health`
- `GET /items`
- `GET /recommendations`
- `GET /recommendations?restaurantId=stack-burger`

## Run

```bash
npm test
npm start
```

Then open:

```text
http://localhost:4321/recommendations
```

## Why It Matters

Restaurant partners need recommendations that are explainable. This service keeps the scoring logic testable and exposes clear reasons for each recommendation so the output can be trusted by restaurant success teams.

