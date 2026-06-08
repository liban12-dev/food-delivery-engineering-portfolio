const test = require("node:test");
const assert = require("node:assert/strict");
const { analyseOrders } = require("../src/analyse");

test("analyseOrders calculates late and cancellation rates", () => {
  const report = analyseOrders([
    { orderId: "1", restaurant: "A", courier: "C1", promisedMinutes: 30, actualMinutes: 29, status: "delivered", delayDriver: null },
    { orderId: "2", restaurant: "A", courier: "C1", promisedMinutes: 30, actualMinutes: 40, status: "delivered", delayDriver: "traffic" },
    { orderId: "3", restaurant: "B", courier: "C2", promisedMinutes: 30, actualMinutes: null, status: "cancelled", delayDriver: "restaurant_rejected" }
  ]);

  assert.equal(report.overall.orders, 3);
  assert.equal(report.overall.lateOrders, 1);
  assert.equal(report.overall.lateRate, 33.3);
  assert.equal(report.overall.cancellationRate, 33.3);
  assert.equal(report.topDelayDrivers[0].driver, "traffic");
});

test("analyseOrders ranks restaurants by reliability risk", () => {
  const report = analyseOrders([
    { orderId: "1", restaurant: "A", courier: "C1", promisedMinutes: 30, actualMinutes: 42, status: "delivered", delayDriver: "kitchen_delay" },
    { orderId: "2", restaurant: "B", courier: "C2", promisedMinutes: 30, actualMinutes: 29, status: "delivered", delayDriver: null },
    { orderId: "3", restaurant: "B", courier: "C2", promisedMinutes: 30, actualMinutes: 31, status: "delivered", delayDriver: "traffic" }
  ]);

  assert.equal(report.byRestaurant[0].name, "A");
  assert.equal(report.byRestaurant[0].lateRate, 100);
});

