/**
 * The signature touch: pressing. On "Press again" the matrix comes down onto the wax, the wax
 * spreads to its new edge with a soft thud, and the matrix lifts. Browser only; never called
 * when the visitor asked for less motion (calm()), when the new seal simply appears.
 *
 * It works on the seal's SVG as the page shows it: the renderer marks the wax (`.seal-wax`)
 * and the impression (`.seal-matrix`). The die is a plain shape, the matrix's own outline in
 * metal, with a handle: flat, two tones, added for the press and taken away after.
 */
import { edgePoints, PENDANT_SPILL, smoothPath, spillFor, WAX_SPILL } from '../seal/edge';
import { pathData } from '../seal/geometry';
import { hasWax, shapeOf, type Seal } from '../seal/model';
import { CENTRE, HALF, outline } from '../seal/shapes';
import { playTones } from '@eurth/style';

const NS = 'http://www.w3.org/2000/svg';
const METAL = { face: '#9a9385', edge: '#5f5a50' } as const;

const DOWN = 170;
const SPREAD = 300;
const LIFT = 190;

/** A soft thud: low, short, rounded off. Silent unless sound is on. */
export const thud = (): void => playTones([[66, 0, 0.18], [98, 0, 0.09], [47, 0.015, 0.12]], { length: 0.2, cutoff: 500 });

const easeOut = (t: number): number => 1 - (1 - t) ** 3;

let running = 0;

/** Presses the seal now shown in `holder` (already the new one). Resolves when it has lifted. */
export async function press(holder: HTMLElement, seal: Seal): Promise<void> {
  const svg = holder.querySelector('svg');
  const impression = svg?.querySelector<SVGGElement>('.seal-matrix') ?? null;
  const target = impression?.parentNode ?? null;
  if (!svg || !target) return;
  const mine = ++running;
  const shape = shapeOf(seal);
  const wax = svg.querySelector<SVGPathElement>('.seal-wax');
  const finalEdge = wax?.getAttribute('d') ?? '';
  const spill = hasWax(seal) ? spillFor(seal.seed, seal.kind === 'pendant' ? PENDANT_SPILL : WAX_SPILL) : [];

  // The die: the matrix's outline in metal, and a handle above it.
  const die = document.createElementNS(NS, 'g');
  die.setAttribute('aria-hidden', 'true');
  const handleTop = CENTRE[1] - HALF[shape].b - 260;
  die.innerHTML = `<rect x="${CENTRE[0] - 26}" y="${handleTop}" width="52" height="${CENTRE[1] - HALF[shape].b - handleTop + 8}" rx="10" fill="${METAL.edge}"/><path d="${pathData(outline(shape, 0))}" fill="${METAL.face}" stroke="${METAL.edge}" stroke-width="6"/>`;
  target.appendChild(die);

  // Before the press the wax is a pool, and stamps show nothing yet. The bubbles in the spilled
  // wax wait until it has spread, or they would sit outside the pool.
  const bubbles = svg.querySelector<SVGGElement>('.seal-bubbles');
  bubbles?.setAttribute('visibility', 'hidden');
  if (wax) wax.setAttribute('d', smoothPath(edgePoints(shape, spill, 0.25)));
  if (!wax) impression?.setAttribute('visibility', 'hidden');

  const lifted = 'translate(0px, -480px)';
  const down = die.animate([{ transform: lifted }, { transform: 'translate(0px, 0px)' }], { duration: DOWN, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
  await down.finished.catch(() => undefined);
  if (mine !== running) {
    bubbles?.removeAttribute('visibility');
    return die.remove();
  }
  thud();
  impression?.removeAttribute('visibility');

  if (wax) {
    const start = performance.now();
    await new Promise<void>((done) => {
      const step = (now: number) => {
        if (mine !== running || !wax.isConnected) return done();
        const t = Math.min(1, (now - start) / SPREAD);
        wax.setAttribute('d', smoothPath(edgePoints(shape, spill, 0.25 + 0.75 * easeOut(t))));
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
    if (wax.isConnected) wax.setAttribute('d', finalEdge);
    bubbles?.removeAttribute('visibility');
  } else {
    await new Promise((done) => setTimeout(done, 120));
  }

  const up = die.animate([{ transform: 'translate(0px, 0px)' }, { transform: lifted }], { duration: LIFT, easing: 'cubic-bezier(0,.55,.45,1)', fill: 'forwards' });
  await up.finished.catch(() => undefined);
  die.remove();
}
