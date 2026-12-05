<script lang="ts">
  /*
   * SEAL-08, the easter egg: choose the seal (the animal) as the figure, and at the foot of the
   * screen a little water rises, a seal's head pops up out of it, squinting, and goes back down,
   * with a short honk if sound is on. The seal is the figure itself (Kuivaniemi's, from
   * Wikimedia Commons, credited with the other figures); the water is two plain wavy shapes.
   * Flat, no flashing, nothing to press, hidden from screen readers. For reduced motion the
   * seal shows still, above the water, for a moment.
   */
  import { calm, playTones } from '@eurth/style';
  import { onMount } from 'svelte';
  import { chargeArt } from '../seal/charges/index';

  let { onend }: { onend: () => void } = $props();

  const still = calm();
  const art = chargeArt.seal;
  // The head and shoulders of the drawing, in its own units.
  const HEAD = [48, 44, 196, 128] as const;
  const body = (art?.body ?? '').replace(/%B/g, '#8a929a').replace(/%K/g, '#2b3137').replace(/%W|%T/g, '#eef1f4');

  /** A row of waves across 320 units, its crests at `y`, filled down to the bottom. */
  const wave = (y: number, phase: number): string => {
    let d = `M${-40 + phase} ${y}`;
    for (let x = -40 + phase; x < 360; x += 40) d += ` q10 -7 20 0 t20 0`;
    return `${d} V150 H-40 Z`;
  };

  onMount(() => {
    // A short, low bark: two notes, the second a little lower. Silent unless sound is on.
    playTones(
      [
        [262, 0, 0.12],
        [524, 0, 0.04],
        [233, 0.17, 0.12],
        [466, 0.17, 0.04],
      ],
      { length: 0.13, cutoff: 1400 },
    );
    if (still) {
      const timer = setTimeout(onend, 2600);
      return () => clearTimeout(timer);
    }
  });
</script>

<div class={['peek', still && 'still']} aria-hidden="true">
  <svg viewBox="0 0 320 150" width="320" height="150" focusable="false">
    <path class="back" d={wave(104, 20)} fill="#2698d4" />
    <g class="head" onanimationend={() => !still && onend()}>
      <svg x="76" y="14" width="168" height={(168 * (HEAD[3] - HEAD[1])) / (HEAD[2] - HEAD[0])} viewBox={HEAD.join(' ')} overflow="hidden">
        <g stroke="#2b3137" stroke-width="2.5" stroke-linejoin="round">{@html body}</g>
      </svg>
    </g>
    <path class="front" d={wave(114, 0)} fill="#1d78a8" />
  </svg>
</div>

<style>
  .peek {
    position: fixed;
    z-index: 40;
    left: 50%;
    bottom: 0;
    width: min(320px, 80vw);
    transform: translateX(-50%);
    pointer-events: none;
    animation: peek-water 2.4s ease-in-out both;
  }

  .peek svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .head {
    animation: peek-head 2.4s cubic-bezier(0.3, 1.3, 0.5, 1) both;
  }

  .back,
  .front {
    animation: peek-sway 2.4s ease-in-out both;
  }

  .front {
    animation-direction: reverse;
  }

  /* The water comes up, waits, and goes down again. */
  @keyframes peek-water {
    0% {
      transform: translate(-50%, 60%);
    }
    12%,
    88% {
      transform: translate(-50%, 0);
    }
    100% {
      transform: translate(-50%, 60%);
    }
  }

  /* The head pops up, looks about, and sinks. */
  @keyframes peek-head {
    0%,
    15% {
      transform: translateY(100px);
    }
    35% {
      transform: translateY(0);
    }
    55% {
      transform: translateY(4px) rotate(-3deg);
    }
    68% {
      transform: translateY(0) rotate(2deg);
    }
    82% {
      transform: translateY(0);
    }
    96%,
    100% {
      transform: translateY(100px);
    }
  }

  @keyframes peek-sway {
    50% {
      transform: translateX(-10px);
    }
  }

  .head {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }

  /* Reduced motion: the seal is simply there, above the water, and then gone. */
  .still,
  .still .head,
  .still .back,
  .still .front {
    animation: none;
  }
</style>
