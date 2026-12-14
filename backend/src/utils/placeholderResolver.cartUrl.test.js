// Run: node --test backend/src/utils/placeholderResolver.cartUrl.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderTemplate, safeCartShareUrl } from './placeholderResolver.js';

const SITE = 'https://www.raynatours.com';
const good = `${SITE}/c/k7Pq2x_AbC-9`;

test('CART_URL uses the shareable cart link when the event carries one', () => {
  assert.equal(renderTemplate('{{CART_URL}}', { payload: { cartShareUrl: good } }), good);
  assert.equal(renderTemplate('{{CART_SHARE_URL}}', { payload: { cartShareUrl: good } }), good);
});

test('CART_URL falls back to /cart when there is no link', () => {
  assert.equal(renderTemplate('{{CART_URL}}', { payload: {} }), `${SITE}/cart`);
  assert.equal(renderTemplate('{{CART_SHARE_URL}}', { payload: {} }), '');
});

test('forged or malformed links are rejected', () => {
  for (const bad of [
    'https://evil.example/c/k7Pq2x_AbC-9',          // foreign host
    'http://www.raynatours.com/c/k7Pq2x_AbC-9',     // wrong scheme
    `${SITE}/c/short`,                              // wrong token length
    `${SITE}/c/k7Pq2x_AbC-9/extra`,                 // extra path
    `${SITE}/cart`,                                 // not a share link
    'javascript:alert(1)', '', null, 42, {},
  ]) assert.equal(safeCartShareUrl(bad), '', String(bad));
});

test('query string and fragment are stripped', () => {
  assert.equal(safeCartShareUrl(`${good}?next=https://evil.example#x`), good);
});
