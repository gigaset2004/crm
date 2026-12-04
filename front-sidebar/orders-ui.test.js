import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const ui = readFileSync(new URL('./orders-tabs.js',import.meta.url),'utf8');
const deployed = readFileSync(new URL('./public/app-2.0.1.js',import.meta.url),'utf8');
const bridge = readFileSync(new URL('./src.js',import.meta.url),'utf8');
const bundledBridge = readFileSync(new URL('./public/app-2.0.js',import.meta.url),'utf8');

test('Editable source and deployed tabs remain in sync', () => {
  assert.equal(ui,deployed);
});
test('Tabs have short singular labels without counters', () => {
  assert.match(ui,/\['shipments','Shipment','Shipments'\]/);
  assert.match(ui,/escapeHtml\(label\) \+ '<\/button>'/);
  assert.doesNotMatch(ui,/escapeHtml\(label \+ count\)/);
});
test('Blueprint uses inline forms for safe fields and CRM links for widgets', () => {
  assert.match(ui,/data-blueprint-inline/);
  assert.match(ui,/data-blueprint-link/);
  assert.match(ui,/transition\.mode === 'inline'/);
  assert.match(ui,/data-blueprint-submit/);
  assert.match(ui,/blueprint_transition/);
  assert.match(ui,/__minmaxOpenCrmUrl\(link\.href\)/);
  assert.match(ui,/crm\.zoho\.com\/crm\/minmaxdeals\/tab\//);
  assert.match(ui,/data-blueprint-cancel/);
});
test('Both source and bundle expose the existing Front openUrl operation', () => {
  assert.match(bridge,/return next\.openUrl\(url\)/);
  assert.match(bundledBridge,/return e\.openUrl\(url\)/);
});
test('Shipment current status and type share one badge row', () => {
  assert.match(ui,/crm-order-badges/);
  assert.match(ui,/statusTag \+ typeTag/);
  assert.doesNotMatch(ui,/crm-shipment-status/);
});

test('SO displays ordered status rows and read-only Owner', () => {
  assert.match(ui,/if \(item\.module === 'Sales_Orders'\) return salesOrderCard\(item, link\)/);
  const block = ui.slice(ui.indexOf("'<div class=\"crm-so-detail-list\">'"),ui.indexOf('function recordCard'));
  assert.ok(block.indexOf("soRow('Created'") < block.indexOf("soRow('Owner',owner)"));
  assert.ok(block.indexOf("soRow('Owner',owner)") < block.indexOf("soRow('Status'"));
  assert.ok(block.indexOf("soRow('Status'") < block.indexOf("soRow('Accounting status'"));
  assert.ok(block.indexOf("soRow('Accounting status'") < block.indexOf("soRow('Logistics status'"));
  assert.match(block,/soRow\('Owner',owner\)/);
  assert.doesNotMatch(block,/ownerRow\(item\)/);
});
test('SO linked Accounting records open their native named CRM records', () => {
  assert.match(ui,/CustomModule19/);
  assert.match(ui,/record\.name \|\| 'Accounting'/);
  assert.match(ui,/crm-so-accounting-links/);
  assert.match(ui,/accounting_lookup_error/);
});
test('Only available transitions are rendered', () => {
  assert.match(ui,/filter\(t => t\.available\)/);
  assert.doesNotMatch(ui,/crm-transition-unavailable/);
});
test('Accounting is a separate action section with exact pending value', () => {
  assert.match(ui,/<h3 class="crm-so-section-label">Accounting<\/h3>/);
  assert.match(ui,/data-accounting-pending/);
  assert.match(ui,/Pending Payment/);
  assert.match(ui,/target_status:'Pending'/);
  assert.match(ui,/expected_status:originalStatus/);
  assert.match(ui,/crm-so-accounting-item/);
});
test('Sales Order owner remains read-only in its view', () => {
  const block = ui.slice(ui.indexOf('function salesOrderCard'),ui.indexOf('function recordCard'));
  assert.doesNotMatch(block,/crm-order-owner/);
});
