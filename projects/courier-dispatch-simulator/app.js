const canvas = document.querySelector("#mapCanvas");
const ctx = canvas.getContext("2d");

const controls = {
  pauseBtn: document.querySelector("#pauseBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  strategy: document.querySelector("#strategySelect"),
  orderRate: document.querySelector("#orderRate"),
  courierCount: document.querySelector("#courierCount"),
  traffic: document.querySelector("#traffic"),
  orderRateValue: document.querySelector("#orderRateValue"),
  courierCountValue: document.querySelector("#courierCountValue"),
  trafficValue: document.querySelector("#trafficValue"),
  avgEta: document.querySelector("#avgEta"),
  slaRisk: document.querySelector("#slaRisk"),
  utilization: document.querySelector("#utilization"),
  completed: document.querySelector("#completed"),
  feed: document.querySelector("#eventFeed")
};

const restaurants = [
  { id: "R1", name: "Noodle Yard", x: 0.18, y: 0.25, prep: 8 },
  { id: "R2", name: "Stack Burger", x: 0.72, y: 0.23, prep: 10 },
  { id: "R3", name: "Saffron Box", x: 0.42, y: 0.58, prep: 12 },
  { id: "R4", name: "Green Fork", x: 0.78, y: 0.72, prep: 7 },
  { id: "R5", name: "Pizza Foundry", x: 0.26, y: 0.78, prep: 14 }
];

let state;
let lastFrame = performance.now();

function seededRandom(seed) {
  let value = seed % 2147483647;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function reset() {
  const rand = seededRandom(428);
  const courierCount = Number(controls.courierCount.value);
  state = {
    running: true,
    rand,
    now: 0,
    orderId: 1,
    spawnCarry: 0,
    completed: [],
    orders: [],
    events: [],
    couriers: Array.from({ length: courierCount }, (_, index) => ({
      id: `C${index + 1}`,
      x: 0.12 + rand() * 0.76,
      y: 0.12 + rand() * 0.76,
      target: null,
      order: null,
      busyUntil: 0
    }))
  };
  addEvent("Simulation reset with fresh courier supply.");
}

function addEvent(message) {
  state.events.unshift({ at: state.now, message });
  state.events = state.events.slice(0, 8);
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function createOrder() {
  const restaurant = restaurants[Math.floor(state.rand() * restaurants.length)];
  const dropoff = {
    x: Math.max(0.06, Math.min(0.94, restaurant.x + (state.rand() - 0.5) * 0.55)),
    y: Math.max(0.08, Math.min(0.94, restaurant.y + (state.rand() - 0.5) * 0.55))
  };
  const order = {
    id: state.orderId++,
    restaurant,
    dropoff,
    createdAt: state.now,
    readyAt: state.now + restaurant.prep + state.rand() * 5,
    status: "waiting",
    courier: null,
    eta: null
  };
  state.orders.push(order);
}

function scoreCourier(courier, order) {
  const traffic = Number(controls.traffic.value);
  const pickupDistance = distance(courier, order.restaurant);
  const dropDistance = distance(order.restaurant, order.dropoff);
  const travelMinutes = (pickupDistance + dropDistance) * 42 * (1 + traffic * 0.18);
  const readyDelay = Math.max(0, order.readyAt - state.now);
  const idlePenalty = courier.order ? 20 : 0;

  if (controls.strategy.value === "nearest") return pickupDistance * 100 + idlePenalty;
  if (controls.strategy.value === "capacity") return idlePenalty * 3 + travelMinutes + readyDelay * 0.2;
  return travelMinutes + readyDelay * 0.55 + idlePenalty;
}

function assignOrders() {
  const idleCouriers = state.couriers.filter((courier) => !courier.order);
  const waitingOrders = state.orders.filter((order) => order.status === "waiting");

  waitingOrders.forEach((order) => {
    if (idleCouriers.length === 0) return;
    idleCouriers.sort((a, b) => scoreCourier(a, order) - scoreCourier(b, order));
    const courier = idleCouriers.shift();
    const traffic = Number(controls.traffic.value);
    const pickupDistance = distance(courier, order.restaurant);
    const dropDistance = distance(order.restaurant, order.dropoff);
    const pickupMinutes = pickupDistance * 42 * (1 + traffic * 0.18);
    const deliveryMinutes = dropDistance * 42 * (1 + traffic * 0.18);
    const waitForKitchen = Math.max(0, order.readyAt - (state.now + pickupMinutes));

    order.status = "assigned";
    order.courier = courier;
    order.eta = pickupMinutes + waitForKitchen + deliveryMinutes;
    order.dueAt = order.createdAt + 32;
    order.completedAt = state.now + order.eta;

    courier.order = order;
    courier.target = order.restaurant;
    courier.busyUntil = order.completedAt;

    addEvent(`${courier.id} assigned to ${order.restaurant.name}; ETA ${Math.round(order.eta)}m.`);
  });
}

function moveCourier(courier, dt) {
  if (!courier.order) {
    courier.x += Math.sin((state.now + courier.id.length) / 9) * 0.00008 * dt;
    courier.y += Math.cos((state.now + courier.id.length) / 11) * 0.00008 * dt;
    return;
  }

  const order = courier.order;
  const target = state.now < order.readyAt ? order.restaurant : order.dropoff;
  const speed = 0.006 / (1 + Number(controls.traffic.value) * 0.12);
  const dx = target.x - courier.x;
  const dy = target.y - courier.y;
  const step = speed * dt;
  const length = Math.hypot(dx, dy);

  if (length <= step) {
    courier.x = target.x;
    courier.y = target.y;
  } else {
    courier.x += (dx / length) * step;
    courier.y += (dy / length) * step;
  }

  if (state.now >= order.completedAt) {
    order.status = "completed";
    state.completed.push(order);
    state.orders = state.orders.filter((candidate) => candidate !== order);
    addEvent(`Order ${order.id} completed ${order.completedAt > order.dueAt ? "late" : "on time"}.`);
    courier.order = null;
    courier.target = null;
  }
}

function update(dt) {
  if (!state.running) return;
  state.now += dt;
  const ratePerSecond = Number(controls.orderRate.value) / 60;
  state.spawnCarry += ratePerSecond * dt;

  while (state.spawnCarry >= 1) {
    createOrder();
    state.spawnCarry -= 1;
  }

  assignOrders();
  state.couriers.forEach((courier) => moveCourier(courier, dt));
}

function drawPoint(point, radius, fill, label) {
  const x = point.x * canvas.width;
  const y = point.y * canvas.height;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = "#1b2430";
  ctx.font = "700 13px system-ui";
  ctx.fillText(label, x + radius + 4, y + 4);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#eef3f5";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#d3dde4";
  ctx.lineWidth = 1;
  for (let i = 1; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo((canvas.width / 7) * i, 0);
    ctx.lineTo((canvas.width / 7) * i, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, (canvas.height / 7) * i);
    ctx.lineTo(canvas.width, (canvas.height / 7) * i);
    ctx.stroke();
  }

  restaurants.forEach((restaurant) => drawPoint(restaurant, 12, "#d94635", restaurant.name));

  state.orders.forEach((order) => {
    const pickup = { x: order.restaurant.x * canvas.width, y: order.restaurant.y * canvas.height };
    const drop = { x: order.dropoff.x * canvas.width, y: order.dropoff.y * canvas.height };
    ctx.beginPath();
    ctx.moveTo(pickup.x, pickup.y);
    ctx.lineTo(drop.x, drop.y);
    ctx.strokeStyle = order.eta && order.eta > 32 ? "#c2410c" : "#0f766e";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
    drawPoint(order.dropoff, 7, "#f59e0b", `#${order.id}`);
  });

  state.couriers.forEach((courier) => {
    drawPoint(courier, 9, courier.order ? "#0b74de" : "#166534", courier.id);
  });
}

function renderMetrics() {
  const active = state.orders;
  const completed = state.completed;
  const avgEta = active.length
    ? active.reduce((sum, order) => sum + (order.eta || 0), 0) / active.length
    : 0;
  const risk = active.length
    ? active.filter((order) => (order.eta || 0) > 32).length / active.length
    : 0;
  const busy = state.couriers.filter((courier) => courier.order).length / state.couriers.length;

  controls.avgEta.textContent = `${Math.round(avgEta)}m`;
  controls.slaRisk.textContent = `${Math.round(risk * 100)}%`;
  controls.utilization.textContent = `${Math.round(busy * 100)}%`;
  controls.completed.textContent = completed.length;
  controls.feed.innerHTML = state.events.map((event) => (
    `<div class="feed-item">${Math.floor(event.at)}m: ${event.message}</div>`
  )).join("");
}

function tick(now) {
  const dt = Math.min(0.5, (now - lastFrame) / 1000) * 9;
  lastFrame = now;
  update(dt);
  draw();
  renderMetrics();
  requestAnimationFrame(tick);
}

function syncControlLabels() {
  controls.orderRateValue.textContent = controls.orderRate.value;
  controls.courierCountValue.textContent = controls.courierCount.value;
  controls.trafficValue.textContent = controls.traffic.value;
}

controls.pauseBtn.addEventListener("click", () => {
  state.running = !state.running;
  controls.pauseBtn.textContent = state.running ? "Pause" : "Resume";
});

controls.resetBtn.addEventListener("click", reset);
controls.courierCount.addEventListener("change", reset);
[controls.orderRate, controls.courierCount, controls.traffic].forEach((input) => {
  input.addEventListener("input", syncControlLabels);
});

syncControlLabels();
reset();
requestAnimationFrame(tick);

