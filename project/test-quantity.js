// Test script to verify quantity increments work correctly
// This would be run in browser console on the POS page

console.log("=== TESTING MENU GRID QUANTITY BUG FIX ===");

// Test 1: Simulate 5 consecutive taps on same menu item
console.log("\n--- Test 1: Menu Grid Taps ---");
const testMenuItem = {
  id: '1',
  name: 'Test Burger',
  category: 'Burgers',
  price: 120
};

// Simulate the fixed addToCartSafely function behavior
let testCart = [];
let lastMenuTap = {};

function simulateAddToCartSafely(item) {
  const now = Date.now();
  const lastTapKey = `${item.id}-none-none-none`;
  
  if (lastMenuTap[lastTapKey] && (now - lastMenuTap[lastTapKey]) < 200) {
    console.log(`Tap ${testCart.length + 1}: BLOCKED (debounced)`);
    return;
  }
  lastMenuTap[lastTapKey] = now;

  const existingItemIndex = testCart.findIndex(cartItem => 
    cartItem.menuItem.id === item.id
  );

  if (existingItemIndex > -1) {
    testCart[existingItemIndex].quantity += 1;
    console.log(`Tap ${testCart[existingItemIndex].quantity}: Incremented to quantity ${testCart[existingItemIndex].quantity}`);
  } else {
    testCart.push({
      id: Date.now().toString(),
      menuItem: item,
      quantity: 1
    });
    console.log(`Tap 1: Added new item with quantity 1`);
  }
}

// Simulate 5 taps with 300ms intervals (should all succeed)
console.log("Simulating 5 taps with 300ms intervals:");
for (let i = 0; i < 5; i++) {
  setTimeout(() => {
    simulateAddToCartSafely(testMenuItem);
    if (i === 4) {
      console.log(`Final cart state: ${testCart[0]?.quantity || 0} items`);
      console.log("Expected: 5, Actual:", testCart[0]?.quantity || 0);
      console.log("Test 1 Result:", testCart[0]?.quantity === 5 ? "PASS" : "FAIL");
    }
  }, i * 300);
}

// Test 2: Simulate rapid taps (should be debounced)
setTimeout(() => {
  console.log("\n--- Test 2: Rapid Taps (Debounce Test) ---");
  testCart = [];
  lastMenuTap = {};
  
  console.log("Simulating 5 rapid taps within 50ms intervals:");
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      simulateAddToCartSafely(testMenuItem);
      if (i === 4) {
        setTimeout(() => {
          console.log(`Final cart state after rapid taps: ${testCart[0]?.quantity || 0} items`);
          console.log("Expected: 1 (others debounced), Actual:", testCart[0]?.quantity || 0);
          console.log("Test 2 Result:", testCart[0]?.quantity === 1 ? "PASS" : "FAIL");
        }, 100);
      }
    }, i * 50);
  }
}, 2000);

console.log("\n=== Tests will complete in ~3 seconds ===");