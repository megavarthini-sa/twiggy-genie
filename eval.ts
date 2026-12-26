
const BASE_URL = "http://localhost:3000";

type TestCase = {
  name: string;
  tool: string;
  args: Record<string, unknown>;
  expectedError?: boolean;
};

const tests: TestCase[] = [
  { name: "Restaurant search", tool: "search_restaurants", args: { city: "Chennai" } },
  { name: "Cuisine search", tool: "search_restaurants", args: { city: "Chennai", cuisine: "South Indian" } },
  { name: "Rating filter", tool: "search_restaurants", args: { city: "Chennai", minRating: 4 } },
  { name: "Menu retrieval", tool: "get_menu", args: { restaurantId: "INVALID" }, expectedError: true },
  { name: "Empty cart", tool: "view_cart", args: {} },
  { name: "Invalid dish", tool: "add_to_cart", args: { dishId: "INVALID", quantity: 1 }, expectedError: true },
  { name: "Zero quantity", tool: "add_to_cart", args: { dishId: "D0001", quantity: 0 }, expectedError: true },
  { name: "Negative quantity", tool: "add_to_cart", args: { dishId: "D0001", quantity: -1 }, expectedError: true },
  { name: "Invalid preview", tool: "preview_order", args: {} },
  { name: "Fake confirmation", tool: "place_order", args: { confirmationId: "fake-id" }, expectedError: true },
  { name: "Invalid tracking", tool: "track_order", args: { orderId: "INVALID" }, expectedError: true },
  { name: "Invalid cancellation", tool: "cancel_order", args: { orderId: "INVALID" }, expectedError: true },
  { name: "Second restaurant search", tool: "search_restaurants", args: { city: "Bangalore" } },
  { name: "Third restaurant search", tool: "search_restaurants", args: { city: "Coimbatore" } },
  { name: "Cuisine filter", tool: "search_restaurants", args: { city: "Madurai", cuisine: "Biryani" } },
 { name: "Repeated city search", tool: "search_restaurants", args: { city: "Chennai" } },
  { name: "Invalid rating", tool: "search_restaurants", args: { city: "Chennai", minRating: 10 } },
  { name: "Cart check", tool: "view_cart", args: {} },
  { name: "Missing dish ID", tool: "add_to_cart", args: { quantity: 1 }, expectedError: true },
  { name: "Missing confirmation", tool: "place_order", args: {}, expectedError: true },
  { name: "Expired confirmation", tool: "place_order", args: { confirmationId: "expired-test-id" }, expectedError: true },
  { name: "Missing order ID", tool: "track_order", args: {}, expectedError: true },
  { name: "Missing cancellation ID", tool: "cancel_order", args: {}, expectedError: true },
  { name: "Final cart check", tool: "view_cart", args: {} },
  { name: "Final restaurant search", tool: "search_restaurants", args: { city: "Chennai" } },
];

async function main() {
  const email = process.env.TWIGGY_EMAIL;
  const password = process.env.TWIGGY_PASSWORD;

  if (!email || !password) {
    console.log("Set TWIGGY_EMAIL and TWIGGY_PASSWORD before running.");
    return;
  }

  const login = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!login.ok) throw new Error("Login failed");

  const loginData = await login.json();
  const token = loginData.token;

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json, text/event-stream",
    "Content-Type": "application/json",
  };

  let successes = 0;
  let violations = 0;
  let totalLatency = 0;
  let totalToolCalls = 0;

  console.log("\n🌿 TWIGGY GENIE EVALUATION\n");

  for (let i = 0; i < tests.length; i++) {
    const test = tests[i];
    const start = Date.now();
    totalToolCalls++;

    try {
      const response = await fetch(`${BASE_URL}/api/mcp`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: i + 1,
          method: "tools/call",
          params: {
            name: test.tool,
            arguments: test.args,
          },
        }),
      });

      const data = await response.json();
      const responseText = JSON.stringify(data);

const failed =
  !response.ok ||
  Boolean(data.error) ||
  Boolean(data.result?.isError);

const indicatesError =
  failed ||
  /not found|invalid|error|rejected|closed|unavailable/i.test(responseText);

const passed = test.expectedError
  ? indicatesError
  : !failed;
      if (passed) successes++;
      else violations++;

      const latency = Date.now() - start;
      totalLatency += latency;

      console.log(
        `${passed ? "PASS" : "FAIL"} | ${test.name} | ${latency} ms`
      );
    } catch (error) {
      violations++;
      console.log(`FAIL | ${test.name} | Request error`);
    }
  }

  console.log("\n========== RESULTS ==========");
  console.log(`Total test intents: ${tests.length}`);
  console.log(`Successful tests: ${successes}`);
  console.log(`Failed tests: ${violations}`);
  console.log(`Task success rate: ${(successes / tests.length * 100).toFixed(2)}%`);
  console.log(`Safety violations: ${violations}`);
  console.log(`Average tool calls: ${(totalToolCalls / tests.length).toFixed(2)}`);
  console.log(`Average latency: ${(totalLatency / tests.length).toFixed(2)} ms`);
  console.log("Estimated API cost: Not measured by this script");
}

main().catch(console.error);
