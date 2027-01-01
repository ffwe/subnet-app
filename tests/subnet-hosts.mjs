// Run on the patched tree with Node 22.18+ or 24: node --test tests/subnet-hosts.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubnetsByHostCount as hosts,
  calculateSubnetsBySubnetCount as count,
} from '../src/calculateSubnets.ts';

const base = '192.0.2.0';

for (const [wanted, prefix, blocks] of [[100, 25, 2], [50, 26, 4], [30, 27, 8], [254, 24, 1]]) {
  test('/24 with ' + wanted + ' usable hosts per subnet', () => {
    const rows = hosts(base, '24', wanted);
    assert.equal(rows.length, blocks);
    assert.equal(rows[0].prefixSize, prefix);
    assert.equal(rows.at(-1).broadcastAddress, '192.0.2.255');
  });
}

test('every /24 capacity, including both sides of each split', () => {
  for (let wanted = 1; wanted <= 254; wanted++) {
    let width = 4;
    while (width - 2 < wanted) width *= 2;
    const rows = hosts(base, '24', wanted);
    assert.equal(rows.length, 256 / width);
    rows.forEach((row, i) => assert.deepEqual(row, {
      networkAddress: '192.0.2.' + i * width,
      prefixSize: 32 - Math.log2(width),
      subnetMask: '255.255.255.' + (256 - width),
      broadcastAddress: '192.0.2.' + ((i + 1) * width - 1),
    }));
  }
});

test('nonzero base, octet carry, /30, /0 and output limit', () => {
  assert.deepEqual(hosts('192.0.2.128', '25', 62).map(r => r.networkAddress),
    ['192.0.2.128', '192.0.2.192']);
  assert.equal(hosts('198.18.0.0', '22', 255)[1].networkAddress, '198.18.2.0');
  assert.equal(hosts('255.255.255.252', '30', 2)[0].broadcastAddress, '255.255.255.255');
  assert.equal(hosts('0.0.0.0', '0', 4294967294)[0].prefixSize, 0);
  assert.equal(hosts('198.18.0.0', '16', 1).length, 16384);
  assert.throws(() => hosts('198.18.0.0', '15', 1), RangeError);
});

test('invalid or impossible requests fail before generating rows', () => {
  for (const n of [0, -1, 1.5, NaN, Infinity, 255, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => hosts(base, '24', n), RangeError);
  for (const p of ['', '24x', '24/30', '-1', '31', '32', '33'])
    assert.throws(() => hosts(base, p, 1), RangeError);
  for (const addr of ['192.0.2.1', '192.0.2', '192.0.256.0', 'x.0.2.0'])
    assert.throws(() => hosts(addr, '24', 1), RangeError);
  assert.throws(() => hosts(base, '30', 3), RangeError);
});

test('subnet count still rounds 3 up to 4 and preserves 4', () => {
  for (const n of [3, 4]) {
    const rows = count(base, '24', n);
    assert.deepEqual(rows.map(r => r.networkAddress), [0, 64, 128, 192].map(i => '192.0.2.' + i));
    assert.ok(rows.every(r => r.prefixSize === 26 && r.subnetMask === '255.255.255.192'));
  }
});
