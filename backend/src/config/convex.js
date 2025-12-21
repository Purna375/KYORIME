const { ConvexHttpClient } = require("convex/browser");

const convexUrl = process.env.CONVEX_DEPLOYMENT;

if (!convexUrl) {
  console.warn('CONVEX_DEPLOYMENT not set - real-time features will be disabled');
}

const convexClient = convexUrl ? new ConvexHttpClient(convexUrl) : null;

module.exports = convexClient;
