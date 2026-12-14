import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const password=(await readFile('beta-local/private/acesso.txt','utf8')).match(/Senha: (.+)/)[1];
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:412,height:915}});page.setDefaultTimeout(60000);
 await page.goto('http://127.0.0.1:4788/mobile/');await page.locator('#login [name=username]').fill('beta');await page.locator('#login [name=password]').fill(password);await page.locator('#login button[type=submit]').click();await page.locator('[data-workflow=methods]').waitFor();
 assert.equal(await page.title(),'Abençoada Beta');assert.match(await page.locator('#app-version').textContent(),/BETA/);
 await page.locator('#change-home-context').click();await page.locator('#context-form [name=localCode]').fill('900001');await page.locator('#context-form [name=materialCode]').fill('900003');await page.locator('#context-form [name=workFront]').fill('TESTE DE NAVEGADOR');await page.locator('#context-form button').click();await page.locator('[data-workflow=methods]').waitFor();assert.match(await page.locator('.home-context').textContent(),/900001.*900003/s);
 await mkdir('output/beta',{recursive:true});await page.screenshot({path:'output/beta/mobile-local.png',fullPage:true});
 const admin=await browser.newPage();admin.setDefaultTimeout(60000);await admin.goto('http://127.0.0.1:4788/admin.html');await admin.locator('#login-form [name=username]').fill('beta');await admin.locator('#login-form [name=password]').fill(password);await admin.locator('#login-form button').click();await admin.locator('[data-view=history]').waitFor();await admin.locator('[data-view=history]').click();await admin.locator('table tbody tr').first().waitFor();await admin.screenshot({path:'output/beta/painel-local.png',fullPage:true});
 console.log('Interface beta validada com API e SQL locais: login mobile, menu, rodapé beta, painel e histórico fictício.');
}finally{await browser.close()}
