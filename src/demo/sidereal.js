const { PI, sin, cos } = Math;
const rad = PI/180;
const hour = 3600000;
const latitude = 43.65*rad, longitude = -79.38;

// A single sky for the whole night, changing at local noon. At 05:00 UTC
// Toronto is either at midnight or one hour past it, even on DST weekends.
export function midnight(now) {
  const clock = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', hourCycle: 'h23'
  });
  const local = ms => Object.fromEntries(clock.formatToParts(ms).map(p => [p.type, +p.value]));
  const here = local(now);
  const five = Date.UTC(here.year, here.month-1, here.day + Number(here.hour >= 12), 5);
  return five - (local(five).hour % 24)*hour;
}

// J2000 equatorial coordinates to Toronto's east, north and up unit vectors.
// Mean sidereal time, using UTC for UT1 (USNO, aa.usno.navy.mil/faq/GAST).
// Precess the catalogue to the observation date with the IAU 1976 angles.
// The unit-vector form stays well behaved within a degree of the pole.
export function horizon(ms) {
  const days = (ms - Date.UTC(2000,0,1,12))/(24*hour);
  const t = days/36525;
  const sidereal = 15*((18.697375 + 24.065709824279*days + .0000258*t*t) % 24) + longitude;
  const arc = t*rad/3600;
  const zeta  = arc*(2306.2181 + t*(.30188 + t*.017998));
  const z     = arc*(2306.2181 + t*(1.09468 + t*.018203));
  const theta = arc*(2004.3109 - t*(.42665 + t*.041833));
  const meridian = sidereal*rad - z;

  return (ra, dec) => {
    const a = ra*rad + zeta, d = dec*rad;
    const x = cos(d)*cos(a), y = cos(d)*sin(a);
    const equator = x*cos(theta) - sin(d)*sin(theta);
    const pole = x*sin(theta) + sin(d)*cos(theta);
    const along = equator*cos(meridian) + y*sin(meridian);
    return {
      east: y*cos(meridian) - equator*sin(meridian),
      north: pole*cos(latitude) - along*sin(latitude),
      up: pole*sin(latitude) + along*cos(latitude)
    };
  };
}
