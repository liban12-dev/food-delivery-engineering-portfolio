const test = require("node:test");
const assert = require("node:assert/strict");
const { enrichItem, getRecommendations } = require("../src/recommendations");

test("enrichItem calculates margin and bounded scores", () => {
  const item = enrichItem({
    price: 10,
    cost: 4,
    ordersLast30Days: 600,
    prepMinutes: 10,
    refundRate: 0.02,
    deliveryIssueRate: 0.03
  });

  assert.equal(item.grossMargin, 0.6);
  assert.equal(item.demandScore, 0.5);
  assert.ok(item.frictionScore > 0);
  assert.ok(item.frictionScore <= 1);
});

test("getRecommendations promotes strong high-margin items", () => {
  const recommendations = getRecommendations([
    {
      restaurantId: "test",
      restaurantName: "Test Kitchen",
      itemId: "winner",
      name: "Winner Bowl",
      price: 12,
      cost: 3,
      ordersLast30Days: 1000,
      prepMinutes: 8,
      refundRate: 0.01,
      deliveryIssueRate: 0.01
    }
  ]);

  assert.equal(recommendations[0].action, "promote");
});

test("getRecommendations can filter by restaurant", () => {
  const recommendations = getRecommendations([
    {
      restaurantId: "a",
      restaurantName: "A",
      itemId: "a1",
      name: "A1",
      price: 10,
      cost: 4,
      ordersLast30Days: 100,
      prepMinutes: 8,
      refundRate: 0.01,
      deliveryIssueRate: 0.01
    },
    {
      restaurantId: "b",
      restaurantName: "B",
      itemId: "b1",
      name: "B1",
      price: 10,
      cost: 4,
      ordersLast30Days: 100,
      prepMinutes: 8,
      refundRate: 0.01,
      deliveryIssueRate: 0.01
    }
  ], { restaurantId: "b" });

  assert.equal(recommendations.length, 1);
  assert.equal(recommendations[0].restaurantId, "b");
});

