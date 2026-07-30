const puppeteer = require('puppeteer');

async function runTest() {
  console.log('Starting E2E Login Flow Verification...\n');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  let clickDetected = false;
  let apiSuccess = false;
  let pageSeesCookie = false;
  let gameRendered = false;

  // Listen to browser console logs
  page.on('console', msg => {
    const text = msg.text();
    if (text.includes('✓ button click detected')) clickDetected = true;
    if (text.includes('✓ page sees cookie')) pageSeesCookie = true;
    if (text.includes('✓ GameComponent rendered')) gameRendered = true;
    if (text.startsWith('✓')) {
      console.log('BROWSER LOG:', text);
    }
  });

  // Listen to network requests to see API response
  page.on('response', async response => {
    if (response.url().includes('/api/login') && response.request().method() === 'POST') {
      const status = response.status();
      const body = await response.json().catch(() => ({}));
      if (status === 200 && body.success) {
        apiSuccess = true;
      }
    }
  });

  // Step 1: Go to homepage (should show LoginForm)
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

  // Generate a random 10-digit phone number starting with 5
  const randomPhone = '5' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
  console.log(`Testing with new phone number: ${randomPhone}`);

  // Step 2: Type phone number
  await page.type('input[type="tel"]', randomPhone);

  // Step 3: Click the submit button
  await page.click('button[type="submit"]');

  // Wait for navigation (the window.location.href = '/' will cause this)
  try {
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 5000 });
  } catch (e) {
    console.log('Navigation timeout or already navigated');
  }

  // Step 4: Verify results
  console.log('\n--- VERIFICATION RESULTS ---');
  if (clickDetected) console.log('✓ button click detected');
  else console.log('❌ button click NOT detected');

  if (apiSuccess) console.log('✓ API received request & returned success');
  else console.log('❌ API did NOT return success');

  // We can't easily capture the server-side logs ("✓ user created", "✓ cookie written") 
  // directly from the browser script, but if pageSeesCookie is true, we know they happened.
  // Actually, we can check the server logs by reading the task log.
  
  if (pageSeesCookie) console.log('✓ page sees cookie');
  else console.log('❌ page did NOT see cookie');

  if (gameRendered) console.log('✓ GameComponent rendered');
  else console.log('❌ GameComponent did NOT render');

  await browser.close();
  
  if (clickDetected && apiSuccess && pageSeesCookie && gameRendered) {
    console.log('\n✅ ALL E2E BROWSER TESTS PASSED END-TO-END');
  } else {
    console.log('\n❌ TEST FAILED');
    process.exit(1);
  }
}

runTest().catch(console.error);
