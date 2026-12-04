import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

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
  assert.match(ui,/__minmaxOpenCrmUrl\(url\.href\)/);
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
test('Accounting lives on its own tab and is not embedded in SO', () => {
  assert.match(ui,/\['accounting','Accounting','Accounting'\]/);
  assert.match(ui,/if \(item\.module === 'Accounting'\) return accountingCard\(item\)/);
  const so = ui.slice(ui.indexOf('function salesOrderCard'),ui.indexOf('function accountingCard'));
  assert.doesNotMatch(so,/accounting_records|crm-so-accounting|Pending Payment/);
  assert.match(so,/soRow\('Accounting status'/);
  assert.match(so,/soRow\('Logistics status'/);
  assert.match(ui,/conversation_accounting/);
  assert.match(ui,/CustomModule19/);
  assert.match(ui,/function accountingCard/);
});
test('Only available transitions are rendered', () => {
  assert.match(ui,/filter\(t => t\.available\)/);
  assert.doesNotMatch(ui,/crm-transition-unavailable/);
});
test('Accounting status remains read-only with no direct API status updates', () => {
  const card = ui.slice(ui.indexOf('function accountingCard'),ui.indexOf('function recordCard'));
  assert.match(card,/soRow\('Status',status,true\)/);
  assert.doesNotMatch(card,/data-accounting-pending|Pending Payment/);
  assert.doesNotMatch(ui,/accounting_status_update/);
});
test('Zoho links for SO, PO, Shipment, Accounting and Blueprint use the same Front openUrl as Supplier', () => {
  assert.match(ui,/__minmaxOpenCrmUrl\(url.href\)/);
  assert.match(ui,/const link = event.target.closest\('a\[href\]'\)/);
  assert.doesNotMatch(ui,/target="_blank"/);
  assert.match(ui,/blueprintCache\.clear\(\);/);
});
test('Sales Order owner remains read-only in its view', () => {
  const block = ui.slice(ui.indexOf('function salesOrderCard'),ui.indexOf('function recordCard'));
  assert.doesNotMatch(block,/crm-order-owner/);
});

test('Accounting hides Owner/Due date and formats Created as MM/DD/YYYY', () => {
  const block = ui.slice(ui.indexOf('function accountingCard'),ui.indexOf('function recordCard'));
  assert.ok(!block.includes("soRow('Owner'"));
  assert.ok(!block.includes("soRow('Due date'"));
  assert.ok(block.includes("soRow('Created',formatCrmDateUS(item.created))"));
  const dateCode = ui.slice(ui.indexOf('function formatCrmDateUS'),ui.indexOf('function accountingCard'));
  assert.ok(dateCode.includes("match(/^(\\d{4})-(\\d{2})-(\\d{2})/)"));
  assert.ok(dateCode.includes("match[2] + '/' + match[3] + '/' + match[1]"));
});

test('Sales Order Created uses shared MM/DD/YYYY helper (Accounting unchanged)', () => {
  const so = ui.slice(ui.indexOf('function salesOrderCard'),ui.indexOf('function formatCrmDateUS'));
  assert.ok(so.includes("soRow('Created',formatCrmDateUS(item.created))"));
  assert.ok(!so.includes("item.created.slice(0,10)"));
  const accounting = ui.slice(ui.indexOf('function accountingCard'),ui.indexOf('function recordCard'));
  assert.ok(accounting.includes("soRow('Created',formatCrmDateUS(item.created))"));
});

test('shared US date formatter converts ISO dates without timezone shifting', () => {
  const helper = ui.slice(ui.indexOf('  function formatCrmDateUS'), ui.indexOf('  function accountingCard'));
  const formatCrmDateUS = runInNewContext(helper + '\nformatCrmDateUS');
  assert.equal(formatCrmDateUS('2026-12-04T23:59:59-08:00'),'12/04/2026');
  assert.equal(formatCrmDateUS('2026-01-02'),'01/02/2026');
  assert.equal(formatCrmDateUS(''),'—');
});
