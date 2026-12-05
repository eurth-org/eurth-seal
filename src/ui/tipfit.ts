/**
 * Tooltips that stay on the screen. The suite (@eurth/style) puts a tooltip under its button,
 * lined up with the button's right edge, up to 320px wide. On a phone a pill on the left of its
 * row then pushes the tooltip off the left of the screen (Stijn, 5 December 2026: the wax
 * colours). Here each tooltip, as it shows, takes the side with the most room and is never
 * wider than that room, so it always fits between the screen's edges.
 *
 * The suite's own data-tip-align="start" is left alone where a page sets it by hand.
 */

/** Space kept between a tooltip and the edge of the screen, in CSS pixels: the page's gutter. */
export const TIP_MARGIN = 16;

export interface TipFit {
  /** 'end' lines the tooltip up with the button's right edge (the suite's way), 'start' with its left. */
  align: 'start' | 'end';
  /** The widest the tooltip may be on that side, in CSS pixels. */
  room: number;
}

/**
 * Where a tooltip goes, for a button from `left` to `right` on a screen `screen` wide. The
 * suite's side wins while it has room for the widest tooltip (`widest`); otherwise the side
 * with more room.
 */
export function fitTip(left: number, right: number, screen: number, widest: number, margin = TIP_MARGIN): TipFit {
  const endRoom = Math.max(0, right - margin);
  const startRoom = Math.max(0, screen - margin - left);
  if (endRoom >= widest || endRoom >= startRoom) return { align: 'end', room: Math.floor(endRoom) };
  return { align: 'start', room: Math.floor(startRoom) };
}

/** The suite's widest tooltip: min(320px, 80vw). */
export const widestTip = (screen: number): number => Math.min(320, 0.8 * screen);

const MANAGED = 'tipFit';

function place(target: EventTarget | null): void {
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLElement>('[data-tip]');
  if (!button) return;
  // A page that chose a side by hand keeps it.
  if (button.dataset.tipAlign && !(MANAGED in button.dataset)) return;
  const screen = document.documentElement.clientWidth;
  const box = button.getBoundingClientRect();
  const fit = fitTip(box.left, box.right, screen, widestTip(screen));
  button.dataset[MANAGED] = '';
  if (fit.align === 'start') button.dataset.tipAlign = 'start';
  else delete button.dataset.tipAlign;
  button.style.setProperty('--tip-room', `${fit.room}px`);
}

/** Starts placing tooltips as they show (pointer, touch or keyboard). Returns a stop function. */
export function fitTips(root: Document = document): () => void {
  const onEvent = (event: Event) => place(event.target);
  root.addEventListener('pointerover', onEvent, { passive: true });
  root.addEventListener('focusin', onEvent);
  return () => {
    root.removeEventListener('pointerover', onEvent);
    root.removeEventListener('focusin', onEvent);
  };
}
