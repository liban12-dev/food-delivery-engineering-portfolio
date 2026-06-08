function round(value, places = 2) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function enrichItem(item) {
  const grossMargin = (item.price - item.cost) / item.price;
  const demandScore = Math.min(1, item.ordersLast30Days / 1200);
  const frictionScore = Math.min(1, item.prepMinutes / 25 + item.refundRate * 5 + item.deliveryIssueRate * 3);
  const opportunityScore = grossMargin * 0.45 + demandScore * 0.35 - frictionScore * 0.2;

  return {
    ...item,
    grossMargin: round(grossMargin),
    demandScore: round(demandScore),
    frictionScore: round(frictionScore),
    opportunityScore: round(opportunityScore)
  };
}

function actionFor(item) {
  const reasons = [];

  if (item.grossMargin >= 0.58 && item.demandScore >= 0.7 && item.frictionScore < 0.75) {
    reasons.push("High margin and strong demand make this a good promotion candidate.");
    return { action: "promote", reasons };
  }

  if (item.grossMargin < 0.45 && item.demandScore >= 0.45) {
    reasons.push("Demand is healthy, but margin is thin enough to review price or ingredient cost.");
    return { action: "review-price", reasons };
  }

  if (item.frictionScore >= 0.75) {
    reasons.push("Prep time, refunds, or delivery issues are creating operational friction.");
    return { action: "reduce-friction", reasons };
  }

  reasons.push("Performance is balanced; keep monitoring before changing the menu.");
  return { action: "monitor", reasons };
}

function getRecommendations(items, filters = {}) {
  return items
    .filter((item) => !filters.restaurantId || item.restaurantId === filters.restaurantId)
    .map(enrichItem)
    .map((item) => {
      const recommendation = actionFor(item);
      return {
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName,
        itemId: item.itemId,
        name: item.name,
        action: recommendation.action,
        reasons: recommendation.reasons,
        metrics: {
          grossMargin: item.grossMargin,
          demandScore: item.demandScore,
          frictionScore: item.frictionScore,
          opportunityScore: item.opportunityScore
        }
      };
    })
    .sort((a, b) => b.metrics.opportunityScore - a.metrics.opportunityScore);
}

module.exports = {
  enrichItem,
  getRecommendations
};

