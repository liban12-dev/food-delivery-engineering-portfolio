const http = require("http");
const fs = require("fs");
const path = require("path");
const { getRecommendations } = require("./recommendations");

const port = Number(process.env.PORT || 4321);
const host = process.env.HOST || "127.0.0.1";
const dataPath = path.join(__dirname, "..", "data", "menu-items.json");
const items = JSON.parse(fs.readFileSync(dataPath, "utf8"));

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  });
  res.end(JSON.stringify(payload, null, 2));
}

function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/health") {
    sendJson(res, 200, { status: "ok" });
    return;
  }

  if (url.pathname === "/items") {
    sendJson(res, 200, { items });
    return;
  }

  if (url.pathname === "/recommendations") {
    const restaurantId = url.searchParams.get("restaurantId");
    const recommendations = getRecommendations(items, { restaurantId });
    sendJson(res, 200, { count: recommendations.length, recommendations });
    return;
  }

  sendJson(res, 404, {
    error: "not_found",
    routes: ["/health", "/items", "/recommendations"]
  });
}

if (require.main === module) {
  http.createServer(route).listen(port, host, () => {
    console.log(`Menu Margin API listening on http://${host}:${port}`);
  });
}

module.exports = { route };
