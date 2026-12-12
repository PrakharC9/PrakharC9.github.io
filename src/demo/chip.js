// Small mono tracker shared by the terminal and the three classical themes.
// Work in sample offsets so repeated bars stay in time on slower devices.
export const rate = 24000;

export function chip(ctx, samples) {
  const buffer = ctx.createBuffer(1, samples, rate);
  const pcm = buffer.getChannelData(0);
  function voice(offset, channel, key, duration, volume, duty = .25) {
    if (!key) return;
    const pitch = 440 * 2**((key-69)/12) / rate;
    let phase = 0;
    for (let i=0; i<duration; i++) {
      const t = i/duration;
      phase += pitch;
      const p = phase%1;
      let wave;
      if (channel === 0) {
        // Pulse with zero DC offset and a quieter tail.
        wave = (p < duty ? 1 : -duty/(1-duty)) * (.64+.36*Math.exp(-8*t));
      } else if (channel === 1) {
        wave = (p < .5 ? 1 : -1) * (1-t)**2;
      } else if (channel === 2) {
        wave = 4*Math.abs(Math.floor(32*p)/32-.5)-1;
      } else {
        wave = (2*Math.random()-1) * (1-t)**4;
      }
      const envelope = Math.min(1,i/60,(duration-i)/230);
      pcm[offset+i] += volume * wave * envelope;
    }
  }
  return {buffer, voice};
}
