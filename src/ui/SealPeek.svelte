<script lang="ts">
  /*
   * SEAL-08, the easter egg: choose the seal (the animal) as the figure, and at the foot of the
   * screen a small oval of water opens and stretches wide, a seal comes up out of it, squinting,
   * looks about, and dips under again; the water closes in a few ripples and is gone. If sound
   * is on, it barks: Stijn's own voice, recorded for Seal (the original is in art/sounds).
   *
   * The seal here is drawn from the front, at Stijn's request (5 December 2026): the figure in
   * the library is a heraldic seal in profile, and this one should look you in the face. Its
   * eyes squint shut, and it is a true seal, with ear holes and no ear flaps.
   * Flat, no flashing, nothing to press, hidden from screen readers. For reduced motion the
   * seal shows still, above the water, for a moment.
   */
  import { calm, soundOn } from '@eurth/style';
  import { onMount } from 'svelte';
  import bark from '../assets/seal-bark.mp3?url';

  let { onend }: { onend: () => void } = $props();

  const still = calm();

  const BODY = '#8c959d';
  const SPOT = '#737d86';
  const MUZZLE = '#d6dbdf';
  const LINE = '#2b3137';
  const WATER = '#2a8bc4';
  const SHINE = '#45a6dd';
  const FOAM = '#bfe4f7';

  // Each side's three whiskers, drawn on the left and mirrored.
  const WHISKERS = ['M-27 -72 Q-49 -80 -73 -80', 'M-29 -67 Q-51 -68 -77 -64', 'M-27 -62 Q-47 -56 -71 -46'];
  // The dots the whiskers grow from, on the left cheek.
  const DOTS = [
    [-20, -71],
    [-12, -67],
    [-21, -64],
    [-14, -61],
  ] as const;
  // A harbour seal's mottling, kept off the face.
  const SPOTS = [
    [-30, -122, 5, 3, -20],
    [19, -127, 4, 2.4, 10],
    [42, -110, 3, 2, 40],
    [-40, -34, 3, 4, 0],
    [44, -22, 3.5, 2.5, 20],
    [-54, -10, 4, 2.6, -10],
  ] as const;

  onMount(() => {
    // The bark starts on the same click that chose the seal (Safari plays sound only then), and
    // the file opens with a second of quiet, so it is heard just as the seal is up. Standing
    // still, the seal is up at once: skip the quiet. Silent unless sound is on.
    if (soundOn()) {
      const voice = new Audio(still ? `${bark}#t=1` : bark);
      voice.play().catch(() => {});
    }
    if (still) {
      const timer = setTimeout(onend, 2600);
      return () => clearTimeout(timer);
    }
  });
</script>

<div class={['peek', still && 'still']} aria-hidden="true" onanimationend={(e) => e.target === e.currentTarget && !still && onend()}>
  <svg viewBox="0 0 320 200" width="320" height="200" focusable="false">
    <defs>
      <clipPath id="peek-above">
        <rect x="0" y="0" width="320" height="173" />
      </clipPath>
    </defs>

    <g class="water">
      <ellipse cx="160" cy="172" rx="128" ry="22" fill={WATER} />
      <ellipse cx="160" cy="174" rx="98" ry="14" fill={SHINE} />
    </g>
    <ellipse class="splash" cx="160" cy="172" rx="96" ry="15" fill="none" stroke={FOAM} stroke-width="2.5" />

    <g clip-path="url(#peek-above)">
      <g class="seal" transform="translate(160 172)">
        <g class="sway">
          <path d="M-68 0 C-62 -22 -50 -38 -49 -58 C-57 -76 -58 -116 -32 -130 C-13 -139 13 -139 32 -130 C58 -116 57 -76 49 -58 C50 -38 62 -22 68 0 Z" fill={BODY} stroke={LINE} stroke-width="3" />
          {#each SPOTS as [x, y, rx, ry, turn], i (i)}
            <ellipse cx={x} cy={y} {rx} {ry} transform="rotate({turn} {x} {y})" fill={SPOT} />
          {/each}
          <!-- Ear holes, no ear flaps: a true seal. -->
          <ellipse cx="-48" cy="-102" rx="1.6" ry="2.3" fill={LINE} />
          <ellipse cx="48" cy="-102" rx="1.6" ry="2.3" fill={LINE} />
          <g class="eyes" fill="none" stroke={LINE} stroke-width="3.5" stroke-linecap="round">
            <path d="M-33 -94 Q-24 -104 -15 -94" />
            <path d="M15 -94 Q24 -104 33 -94" />
          </g>
          <path d="M0 -79 C-6 -85 -31 -85 -31 -68 C-31 -55 -14 -51 0 -59 C14 -51 31 -55 31 -68 C31 -85 6 -85 0 -79 Z" fill={MUZZLE} stroke={LINE} stroke-width="2.5" />
          {#each [1, -1] as side (side)}
            <g transform="scale({side} 1)">
              {#each DOTS as [x, y], i (i)}
                <circle cx={x} cy={y} r="1.4" fill={LINE} />
              {/each}
              <g class="whiskers" fill="none" stroke={LINE} stroke-width="1.8" stroke-linecap="round">
                {#each WHISKERS as d (d)}
                  <path {d} />
                {/each}
              </g>
            </g>
          {/each}
          <path d="M-9 -82 C-9 -88 9 -88 9 -82 C9 -77 3 -74 0 -74 C-3 -74 -9 -77 -9 -82 Z" fill={LINE} />
          <ellipse cx="-3" cy="-84" rx="2.2" ry="1.2" fill={MUZZLE} />
          <path d="M0 -74 V-61" stroke={LINE} stroke-width="2" />
          <path d="M-8 -58 Q0 -45 8 -58 Q0 -55 -8 -58 Z" fill={LINE} stroke={LINE} stroke-width="1.5" stroke-linejoin="round" />
          <path d="M-4.5 -52.5 Q0 -47.5 4.5 -52.5 Q0 -54 -4.5 -52.5 Z" fill="#e48a95" />
          <path d="M-12 -43 Q0 -36 12 -43" fill="none" stroke={LINE} stroke-width="2" stroke-linecap="round" />
        </g>
      </g>
    </g>

    <!-- Where the seal meets the water, in front of it. -->
    <path class="collar" d="M90 172 A70 9 0 0 0 230 172" fill="none" stroke={FOAM} stroke-width="3" stroke-linecap="round" />

    {#each [0, 1, 2] as n (n)}
      <ellipse class="ripple" style:animation-delay="{n * 0.22}s" cx="160" cy="172" rx="128" ry="22" fill="none" stroke={WATER} stroke-width="2.5" />
    {/each}
  </svg>
</div>

<style>
  .peek {
    position: fixed;
    z-index: 40;
    left: 50%;
    bottom: 0;
    width: min(360px, 90vw);
    transform: translateX(-50%);
    pointer-events: none;
    /* The whole show, ripples included: when this ends, the seal is gone. */
    animation: peek-life 4.1s linear both;
  }

  .peek svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .water,
  .splash,
  .collar,
  .ripple,
  .eyes,
  .whiskers {
    transform-box: fill-box;
    transform-origin: 50% 50%;
  }

  .sway {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }

  .water {
    animation: peek-water 3.6s ease-out both;
  }

  .splash {
    animation: peek-splash 3.6s ease-out both;
  }

  .seal .sway {
    animation: peek-rise 3.6s ease-in-out both;
  }

  .eyes {
    animation: peek-squint 3.6s ease-in-out both;
  }

  .whiskers {
    animation: peek-whiskers 3.6s ease-in-out both;
  }

  .collar {
    animation: peek-collar 3.6s ease-out both;
  }

  .ripple {
    opacity: 0;
    animation: peek-ripple 3.6s ease-out both;
  }

  @keyframes peek-life {
    to {
      opacity: 1;
    }
  }

  /* A small oval opens, stretches wide, waits, and fades as it closes. */
  @keyframes peek-water {
    0% {
      transform: scale(0.05, 0.2);
    }
    7% {
      transform: scale(0.35, 0.6);
    }
    16%,
    78% {
      transform: scale(1, 1);
      opacity: 1;
    }
    94%,
    100% {
      transform: scale(1.08, 0.8);
      opacity: 0;
    }
  }

  /* A ring of foam as the seal breaks the surface. */
  @keyframes peek-splash {
    0%,
    18% {
      transform: scale(0.4);
      opacity: 0;
    }
    21% {
      opacity: 1;
    }
    36%,
    100% {
      transform: scale(1.25, 1.35);
      opacity: 0;
    }
  }

  /* Up out of the water, a look one way and the other, and down again. */
  @keyframes peek-rise {
    0%,
    16% {
      transform: translateY(150px);
    }
    30% {
      transform: translateY(-5px);
    }
    35% {
      transform: translateY(0);
    }
    44% {
      transform: rotate(-7deg);
    }
    54% {
      transform: rotate(6deg);
    }
    62% {
      transform: translateY(-3px) rotate(-2deg);
    }
    68%,
    70% {
      transform: translateY(0);
    }
    82%,
    100% {
      transform: translateY(150px);
    }
  }

  /* A happy squeeze of the eyes while it looks about. */
  @keyframes peek-squint {
    0%,
    44%,
    58%,
    100% {
      transform: scaleY(1);
    }
    48%,
    54% {
      transform: scaleY(0.55);
    }
  }

  @keyframes peek-whiskers {
    0%,
    40%,
    50%,
    100% {
      transform: rotate(0);
    }
    44% {
      transform: rotate(-4deg);
    }
    47% {
      transform: rotate(3deg);
    }
  }

  @keyframes peek-collar {
    0%,
    20% {
      transform: scaleX(0.2);
      opacity: 0;
    }
    30%,
    74% {
      transform: scaleX(1);
      opacity: 1;
    }
    84%,
    100% {
      transform: scaleX(0.3);
      opacity: 0;
    }
  }

  /* As the water closes: rings that widen and fade, one after another. */
  @keyframes peek-ripple {
    0%,
    78% {
      transform: scale(0.8);
      opacity: 0;
    }
    81% {
      opacity: 0.9;
    }
    100% {
      transform: scale(1.22, 1.6);
      opacity: 0;
    }
  }

  /* Reduced motion: the seal is simply there, above the water, and then gone. */
  .still,
  .still :global(*) {
    animation: none !important;
  }

  .still .ripple,
  .still .splash {
    opacity: 0;
  }
</style>
