const fs = require("fs");
const path = require("path");
const { analyseOrders } = require("./analyse");

function parseArgs(argv) {
  const inputIndex = argv.indexOf("--input");
  return {
    input: inputIndex >= 0 ? argv[inputIndex + 1] : path.join(__dirname, "..", "data", "order-events.json")
  };
}

function formatReport(report) {
  const topDriver = report.topDelayDrivers[0];
  const riskiestRestaurant = report.byRestaurant[0];
  const riskiestCourier = report.byCourier[0];

  return [
    "Order Reliability Report",
    "========================",
    `Orders analysed: ${report.overall.orders}`,
    `Late orders: ${report.overall.lateOrders}/${report.overall.orders} (${report.overall.lateRate}%)`,
    `Cancellation rate: ${report.overall.cancellationRate}%`,
    `Average lateness: ${report.overall.averageLateness} minutes`,
    `Top delay driver: ${topDriver ? `${topDriver.driver} (${topDriver.count})` : "none"}`,
    `Riskiest restaurant: ${riskiestRestaurant ? `${riskiestRestaurant.name} (${riskiestRestaurant.lateRate}% late)` : "none"}`,
    `Riskiest courier: ${riskiestCourier ? `${riskiestCourier.name} (${riskiestCourier.lateRate}% late)` : "none"}`
  ].join("\n");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const events = JSON.parse(fs.readFileSync(args.input, "utf8"));
  const report = analyseOrders(events);
  console.log(formatReport(report));
}

if (require.main === module) {
  main();
}

module.exports = {
  formatReport,
  parseArgs
};

