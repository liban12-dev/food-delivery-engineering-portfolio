# Food Delivery Engineering Portfolio

Portfolio projects built to demonstrate product-minded software engineering for marketplaces like Just Eat Takeaway.com. The projects focus on dispatch, restaurant economics, and order reliability: the kinds of systems that sit close to customer experience and operational performance.

## Projects

### 1. Courier Dispatch Simulator

An interactive browser app that simulates restaurant orders, courier capacity, assignment strategy, and customer delivery estimates.

Skills shown:

- Frontend product engineering with vanilla HTML, CSS, and JavaScript
- Algorithmic trade-offs for dispatch assignment
- Canvas-based operational visualization
- KPI design for marketplace operations

Run it:

```bash
open projects/courier-dispatch-simulator/index.html
```

### 2. Menu Margin API

A small Node.js API that scores menu items and recommends pricing or promotion actions based on margin, popularity, prep time, and delivery friction.

Skills shown:

- Node.js HTTP API without framework bloat
- Domain modelling and testable business logic
- JSON API design
- Automated tests with the built-in Node test runner

Run it:

```bash
cd projects/menu-margin-api
npm test
npm start
```

### 3. Order Reliability CLI

A command-line analytics tool that reads order events and reports SLA risk, lateness drivers, and restaurant/courier reliability signals.

Skills shown:

- Event stream processing
- Operational analytics
- CLI ergonomics
- Lightweight, dependency-free JavaScript

Run it:

```bash
cd projects/order-reliability-cli
npm test
npm start -- --input ./data/order-events.json
```

## Why These Projects

Food delivery platforms are not just CRUD apps. They involve live operations, uncertain ETAs, restaurants with different constraints, customer trust, and marketplace incentives. These projects are intentionally small enough to inspect quickly, but realistic enough to discuss in an interview.

## Suggested GitHub Description

> Portfolio projects for food delivery engineering: courier dispatch simulation, menu margin recommendations, and order reliability analytics.

