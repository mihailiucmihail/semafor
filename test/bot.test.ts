import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uaBot, hostBot, botOf } from '../core/bot.ts';

test('robots by user agent', () => {
  assert.equal(uaBot('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko; compatible; Storebot-Google/1.0) Chrome/120 Safari/537.36')?.label, 'Google (проверка товаров)');
  assert.equal(uaBot('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/121.0 Safari/537.36')?.kind, 'bot');
  assert.equal(uaBot('facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)')?.label, 'Meta (проверка каталога)');
  assert.equal(uaBot('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 360.0'), null);
  assert.equal(uaBot('Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'), null);
  assert.equal(uaBot(null), null);
});

test('robots and data centres by host name', () => {
  assert.equal(hostBot('crawl-66-249-66-1.googlebot.com')?.kind, 'bot');
  assert.equal(hostBot('ec2-3-120-1-1.eu-central-1.compute.amazonaws.com')?.kind, 'datacenter');
  assert.equal(hostBot('static.88-198-1-1.clients.your-server.de')?.label, 'Сервер Hetzner');
  assert.equal(hostBot('x1-2-3.bc.googleusercontent.com')?.label, 'Сервер Google Cloud');
  assert.equal(hostBot('dynamic-078-054-001-001.78.54.pool.telefonica.de'), null);
  assert.equal(hostBot('5-12-33-1.rdsnet.ro'), null);
  assert.equal(botOf('Mozilla/5.0 (iPhone)', 'fwdproxy-xyz.fbsv.net')?.kind, 'bot');
});
