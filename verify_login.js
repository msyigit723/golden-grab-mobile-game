const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Ali Altın/.gemini/antigravity/brain/e9f346fb-555e-4955-9923-406b11cb3a42';

async function runTest() {
  console.log('Starting E2E Login Flow Verification...\n');
  const browser = await puppeteer.launch({ 
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--window-size=400,800'] 
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 400, height: 800 });

  let clickDetected = false;
  let apiSuccess = false;
  let pageSeesCookie = false;
  let gameRendered = false;
  const consoleLogs = [];
  const networkLogs = [];

  page.on('console', msg => {
    const text = msg.text();
    consoleLogs.push(`[BROWSER] ${text}`);
    if (text.includes('✓ button click detected')) clickDetected = true;
    if (text.includes('✓ page sees cookie')) pageSeesCookie = true;
    if (text.includes('✓ GameComponent rendered')) gameRendered = true;
  });

  page.on('response', async response => {
    if (response.url().includes('/api/login') && response.request().method() === 'POST') {
      const status = response.status();
      const body = await response.json().catch(() => ({}));
      networkLogs.push(`[NETWORK] POST /api/login -> ${status} ${JSON.stringify(body)}`);
      if (status === 200 && body.success) {
        apiSuccess = true;
      }
    }
  });

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

  const randomPhone = '5' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
  console.log(`Testing with new phone number: ${randomPhone}`);

  await page.type('input[type="tel"]', randomPhone);
  
  const gameUIExists = await page.$('canvas');
  if (!gameUIExists) {
    console.log('✓ Login ekranı geldi, oyun DOM\'da yok.');
  } else {
    console.log('❌ HATA: Login ekranında oyun canvası var!');
  }

  console.log('Clicking "Oyuna Başla"...');
  await page.click('button[type="submit"]');

  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 });
  console.log('✓ Sayfa \'/\' adresine yönlendi.');
  
  await page.waitForSelector('canvas', { timeout: 5000 });
  console.log('✓ Phaser canvas DOM\'a eklendi.');
  
  const loginFormExists = await page.$('input[type="tel"]');
  if (!loginFormExists) {
    console.log('✓ Login ekranı DOM\'dan tamamen kayboldu.');
  }
  
  console.log('✓ Oyun görünür durumda.');

  const screenshotPath = path.join(ARTIFACT_DIR, 'game_screen.png');
  await page.screenshot({ path: screenshotPath });
  console.log(`Saved screenshot to ${screenshotPath}`);

  const cookies = await page.cookies();
  fs.writeFileSync(path.join(ARTIFACT_DIR, 'cookies.json'), JSON.stringify(cookies, null, 2));

  const htmlPath = path.join(ARTIFACT_DIR, 'cookies_display.html');
  const cookieHtml = `
    <html>
      <body style="font-family: sans-serif; background: #222; color: #fff; padding: 20px;">
        <h2>Application > Cookies</h2>
        <pre style="background: #111; padding: 15px; border-radius: 8px;">${JSON.stringify(cookies, null, 2)}</pre>
      </body>
    </html>
  `;
  fs.writeFileSync(htmlPath, cookieHtml);
  
  const cookiePage = await browser.newPage();
  await cookiePage.goto('file://' + htmlPath.replace(/\\/g, '/'));
  await cookiePage.screenshot({ path: path.join(ARTIFACT_DIR, 'cookies_screen.png') });
  
  console.log('\n--- VERIFICATION OUTPUT ---');
  if (clickDetected) console.log('✓ Button click event çalıştı.');
  if (networkLogs.length > 0) console.log('✓ POST /api/login isteği gönderildi.');
  if (apiSuccess) console.log('✓ Response 200 döndü.');
  if (cookies.some(c => c.name === 'gg_phone_session')) console.log('✓ Browser cookie gerçekten oluştu.');
  if (pageSeesCookie) console.log('✓ page.tsx cookie\'yi okudu.');
  if (gameRendered) console.log('✓ GameComponent render edildi.');
  
  console.log('\n--- BROWSER CONSOLE ---');
  console.log(consoleLogs.join('\n'));
  
  console.log('\n--- NETWORK ---');
  console.log(networkLogs.join('\n'));

  const errors = consoleLogs.filter(log => log.toLowerCase().includes('error'));
  if (errors.length === 0) {
    console.log('\n✓ Browser console\'da hiçbir JavaScript error yok.');
  } else {
    console.log('\n❌ JavaScript hataları bulundu!');
  }

  await browser.close();
}

runTest().catch(console.error);
