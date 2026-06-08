function percentage(value) {
  return Math.round(value * 1000) / 10;
}

function emptyBucket() {
  return {
    orders: 0,
    late: 0,
    cancelled: 0,
    totalLateness: 0
  };
}

function addToBucket(bucket, event) {
  bucket.orders += 1;

  if (event.status === "cancelled") {
    bucket.cancelled += 1;
    return;
  }

  const lateness = Math.max(0, event.actualMinutes - event.promisedMinutes);
  if (lateness > 0) {
    bucket.late += 1;
    bucket.totalLateness += lateness;
  }
}

function summarizeBucket(bucket) {
  return {
    orders: bucket.orders,
    lateOrders: bucket.late,
    cancelledOrders: bucket.cancelled,
    lateRate: percentage(bucket.orders ? bucket.late / bucket.orders : 0),
    cancellationRate: percentage(bucket.orders ? bucket.cancelled / bucket.orders : 0),
    averageLateness: Math.round(bucket.late ? bucket.totalLateness / bucket.late : 0)
  };
}

function rankMap(map) {
  return [...map.entries()]
    .map(([name, bucket]) => ({ name, ...summarizeBucket(bucket) }))
    .sort((a, b) => b.lateRate - a.lateRate || b.orders - a.orders);
}

function analyseOrders(events) {
  const overall = emptyBucket();
  const byRestaurant = new Map();
  const byCourier = new Map();
  const delayDrivers = new Map();

  events.forEach((event) => {
    addToBucket(overall, event);

    if (!byRestaurant.has(event.restaurant)) byRestaurant.set(event.restaurant, emptyBucket());
    if (!byCourier.has(event.courier)) byCourier.set(event.courier, emptyBucket());

    addToBucket(byRestaurant.get(event.restaurant), event);
    addToBucket(byCourier.get(event.courier), event);

    if (event.delayDriver) {
      delayDrivers.set(event.delayDriver, (delayDrivers.get(event.delayDriver) || 0) + 1);
    }
  });

  const topDelayDrivers = [...delayDrivers.entries()]
    .map(([driver, count]) => ({ driver, count }))
    .sort((a, b) => b.count - a.count);

  return {
    overall: summarizeBucket(overall),
    topDelayDrivers,
    byRestaurant: rankMap(byRestaurant),
    byCourier: rankMap(byCourier)
  };
}

module.exports = {
  analyseOrders,
  summarizeBucket
};

