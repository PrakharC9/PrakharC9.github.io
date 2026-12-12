import test from 'node:test';
import assert from 'node:assert/strict';
import { midnight, horizon } from '../src/demo/sidereal.js';
import { stars } from '../src/demo/north.js';

test('one Toronto midnight per night, including the clock changes', () => {
  for (const [now,expected] of [
    ['2026-12-12T16:59Z','2026-12-12T05:00Z'],
    ['2026-12-12T17:00Z','2026-12-13T05:00Z'],
    ['2026-12-31T23:00Z','2027-01-01T05:00Z'],
    ['2026-03-08T09:00Z','2026-03-08T05:00Z'],
    ['2026-03-08T16:00Z','2026-03-09T04:00Z'],
    ['2026-11-01T07:00Z','2026-11-01T04:00Z'],
    ['2026-11-01T17:00Z','2026-11-02T05:00Z']
  ]) assert.equal(midnight(Date.parse(now)),Date.parse(expected),now);
});

// Reference altitudes and azimuths from ERFA atco13 (PyERFA 2.0.1.5).
// Unrounded HYG v4.1 positions with proper motion, parallax, radial velocity.
// 43.65 N, 79.38 W, zero elevation, pressure, polar motion and UT1-UTC.
// The renderer uses mean places, rounded coordinates and no refraction.
test('northern stars agree with ERFA to within 0.04 degrees', () => {
  for (const [date,name,az,alt] of [
    ['2026-12-13T05:00Z','Polaris',359.56440,44.18407],
    ['2026-12-13T05:00Z','Alioth',33.19177,23.01142],
    ['2026-12-13T05:00Z','Vega',343.00586,-5.18702],
    ['2026-06-13T04:00Z','Polaris',0.23626,43.04587],
    ['2026-06-13T04:00Z','Deneb',62.71624,42.66321],
    ['2027-03-15T04:00Z','Mirfak',315.58509,25.77934],
    ['2027-09-17T04:00Z','Kochab',341.96746,35.68119],
    ['2027-09-17T04:00Z','Arcturus',306.16725,-8.04303]
  ]) {
    const local = horizon(Date.parse(date));
    const {east,north,up} = local(...stars.find(row=>row[3]===name));
    const bearing = (Math.atan2(east,north)*180/Math.PI+360)%360;
    const height = Math.asin(up)*180/Math.PI;
    assert.ok(Math.abs(bearing-az)<.04,`${date} ${name} azimuth ${bearing}`);
    assert.ok(Math.abs(height-alt)<.04,`${date} ${name} altitude ${height}`);
  }
});
