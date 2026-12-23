// A toll gate. The barrier arm is the whole price, and its colored tip is the fee, at true scale.
import { ink, label, pointer, text } from '../lib.mjs';

export default function draw(s, { w, h, fs, cover }) {
  const road = h - 34, bx = 6, bw = w * .2, bt = h * .3, arm = w - bw - 26, ax = bx + bw + 8, ay = h * .5, ah = cover ? 60 : 72, tip = arm * s.N.share.value / 100;
  const booth = `<rect x="${bx + 8}" y="${bt}" width="${bw - 16}" height="${road - bt}" fill="var(--body)"/><path d="M${bx - 4} ${bt}L${bx + 14} ${bt - 34}H${bx + bw - 14}L${bx + bw + 4} ${bt}Z" fill="var(--shade)"/>` +
    `<rect x="${bx + 30}" y="${bt + 28}" width="${bw - 60}" height="${(road - bt) * .3}" fill="var(--glass)"/><path d="M${bx + 22} ${bt + 28 + (road - bt) * .3 + 9}H${bx + bw - 22}" fill="none"/>` +
    `<rect x="${bx + 34}" y="${road - (road - bt) * .36}" width="${bw - 68}" height="${(road - bt) * .22}" fill="var(--inside)" stroke-width="3"/>`;
  const barrier = `<rect x="${ax - 14}" y="${ay + ah / 2}" width="34" height="${road - ay - ah / 2}" fill="var(--shade)"/><rect x="${ax}" y="${ay}" width="${arm}" height="${ah}" fill="var(--body)"/><rect x="${ax + arm - tip}" y="${ay}" width="${tip}" height="${ah}" fill="var(--hot)"/><circle cx="${ax + 3}" cy="${ay + ah / 2}" r="15" fill="var(--inside)"/>` +
    `<path d="M${ax + arm - tip * 2.2} ${road}V${ay + ah + 4}M${ax + arm - tip * 2.2 - 16} ${ay + ah + 4}h32" fill="none"/>`;
  const px = ax + arm - tip / 2;
  return ink(`<path d="M0 ${road}H${w}" fill="none"/><path d="M20 ${road + 18}h${w * .1}M${w * .22} ${road + 18}h${w * .1}M${w * .42} ${road + 18}h${w * .1}M${w * .62} ${road + 18}h${w * .1}M${w * .82} ${road + 18}h${w * .1}" stroke-width="3" fill="none"/>` + booth + barrier) +
    text(ax + arm * .46, ay + ah * .5 + fs * .37, `${s.N.equity.shown} price`, fs * 1.1, { mono: true, fill: 'var(--line)' }) +
    text(w - 4, ay - fs * 4.1, `${s.N.fee.shown} fee`, fs * 1.35, { anchor: 'end', mono: true }) + text(w - 4, ay - fs * 2.8, `${s.N.share.shown} of the price`, fs, { anchor: 'end' }) + pointer(px, ay - fs * 2.35, px, ay - 9) +
    label(ax + 44, ay + ah + fs * 1.45, ['The rival bidder paid', 'this toll to get through'], fs);
}
