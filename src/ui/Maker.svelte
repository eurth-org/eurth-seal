<script lang="ts">
  /*
   * The maker: one Svelte component, hydrated on the start page.
   *   - The seal lives in its link (?s=1.…), read safely on arrival and kept in step after.
   *   - Nothing is stored: "save" is the link, a picture or the nation's profile file, whose
   *     `seal` section is the only one Seal writes.
   *   - Settings sit in cards under headings with icons, numbered in the order a seal is made.
   *   - The result leaves in two cards, "Save & share" and "Export"; the picture's own
   *     downloads sit with the picture.
   *   - Press again is the signature touch (./press.ts); nothing moves for reduced motion.
   * Browser code never imports eurth.config.mjs: the page hands over what is needed as props.
   */
  import { faMarkdown, faWikipediaW } from '@fortawesome/free-brands-svg-icons';
  import { faCheck, faChevronDown, faChevronUp, faCrown, faDroplet, faFileExport, faFileImport, faFileLines, faFont, faRotateLeft, faShapes, faShareNodes, faStamp } from '@fortawesome/free-solid-svg-icons';
  import { parseProfile, pickProfile, type EurthProfile, type ProfileError } from '@eurth/profile';
  import ProfileButtons from '@eurth/profile/ProfileButtons.svelte';
  import { calm, download, fileSlug, niceWatcher, pictureFilename, svgToPicture, toast } from '@eurth/style';
  import ExportPanel, { type ExportFormat } from '@eurth/style/components/ExportPanel.svelte';
  import Icon from '@eurth/style/components/Icon.svelte';
  import Line from '@eurth/style/components/Line.svelte';
  import RandomButton from '@eurth/style/components/RandomButton.svelte';
  import ShareButtons from '@eurth/style/components/ShareButtons.svelte';
  import { lineDownloadOutline } from '@eurth/style/line';
  import { onMount, tick } from 'svelte';
  import { CHARGE_GROUPS, CHARGES, chargeInfo } from '../seal/catalogue';
  import { chargeArt } from '../seal/charges/index';
  import { artCredits } from '../seal/charges/credits';
  import { describe, sealName } from '../seal/describe';
  import { markdown, wikitext } from '../seal/exports';
  import { decodeSeal, encodeSeal, PARAM, sealLink } from '../seal/link';
  import { cleanChars, cleanLetters, defaults, isSealOfApproval, isWaxy, LIMITS, RIM_IDS, texture, type RimStyle, type Seal } from '../seal/model';
  import { legendName, nationOf, profileArt, sealFromProfile, sealSection, withSeal } from '../seal/profile';
  import { randomSeal } from '../seal/random';
  import { creditLine, renderSeal, type ProfileArt, type RenderOptions } from '../seal/render';
  import { freshSeed } from '../seal/rng';
  import { RIMS } from '../seal/rims';
  import { SHAPES } from '../seal/shapes';
  import { INKS, WAXES } from '../seal/wax';
  import { press } from './press';
  import SealPeek from './SealPeek.svelte';
  import { keepInRange, keptNote } from './range';
  import { fitTips } from './tipfit';
  import { MAX_BUBBLES } from '../seal/bubbles';
import { WORN } from '../seal/wear';

  let {
    siteName,
    siteUrl,
    makers = [],
    hub,
  }: {
    siteName: string;
    siteUrl: string;
    /** The Eurth tools that put arms or a flag into a profile, once open. */
    makers?: { id: 'arms' | 'flag'; name: string; url: string }[];
    /** Where every Eurth tool is listed. */
    hub?: string;
  } = $props();

  let seal = $state<Seal>(structuredClone(defaults));
  let profile = $state.raw<EurthProfile | null>(null);
  let art = $state.raw<ProfileArt>({});
  let nation = $state('');
  let ready = $state(false);
  let holder: HTMLDivElement | undefined = $state();
  /** On a phone the seal stays in view while the settings scroll by; it can be folded away. */
  let folded = $state(false);
  let stageHeight = $state(0);

  // A control reached with Tab never hides under the seal that stays in view (WCAG 2.4.12):
  // the page's scroll padding takes the seal's height in too, while it stays in view.
  $effect(() => {
    document.documentElement.style.setProperty('--seal-stage', `${Math.ceil(stageHeight)}px`);
  });

  const KINDS = [
    { id: 'wax', name: 'Wax seal', note: 'Pressed onto the page.' },
    { id: 'pendant', name: 'Pendant seal', note: 'Hanging from the document.' },
    { id: 'stamp', name: 'Ink stamp', note: 'One colour of ink.' },
    { id: 'name', name: 'Name seal', note: 'Square, in red paste, as in East Asia.' },
  ] as const;
  const HANGS = [
    { id: 'ribbon', name: 'Ribbon' },
    { id: 'cords', name: 'Cords' },
    { id: 'tag', name: 'Parchment tag' },
  ] as const;
  const MARKS = [
    { id: 'cross', name: 'Cross' },
    { id: 'star', name: 'Star' },
    { id: 'none', name: 'Nothing' },
  ] as const;
  const DEVICES = [
    { id: 'yurt', name: 'Yurt' },
    { id: 'monogram', name: 'Monogram' },
    { id: 'charge', name: 'Figure' },
    { id: 'arms', name: 'Arms' },
    { id: 'flag', name: 'Flag' },
    { id: 'none', name: 'Nothing' },
  ] as const;

  const options = $derived<RenderOptions>({ art, nation: nation || undefined });
  const shown = $derived(renderSeal(seal, { ...options, id: 'maker' }));
  const description = $derived(describe(seal, { nation: nation || undefined, hasArms: Boolean(art.arms), hasFlag: Boolean(art.flag) }));
  const credit = $derived(creditLine(seal));
  const base = $derived(ready ? location.href : `${siteUrl}/`);
  const link = $derived(sealLink(seal, base));
  const name = $derived(sealName(seal, nation || undefined));
  const slug = $derived(fileSlug(nation || seal.legend || seal.chars, 'seal'));
  const changed = $derived(encodeSeal(seal) !== '');
  const isName = $derived(seal.kind === 'name');
  const waxy = $derived(isWaxy(seal.kind));
  const inner = $derived<RimStyle | 'none'>(seal.rims[1] ?? 'none');

  const formats: ExportFormat[] = [
    { id: 'markdown', label: 'Markdown', icon: faMarkdown, extension: 'md', type: 'text/markdown', help: 'For a post on the Eurth forum or a wiki: the seal in words, a table, and the link back.', make: () => markdown(seal, link, { nation: nation || undefined, hasArms: Boolean(art.arms), hasFlag: Boolean(art.flag) }) },
    { id: 'wikitext', label: 'Wikitext', icon: faWikipediaW, extension: 'txt', type: 'text/plain', help: 'For IIWiki: upload the SVG, then paste this file link with its caption. IIWiki’s infobox has no field for a seal.', make: () => wikitext(seal, { nation: nation || undefined, hasArms: Boolean(art.arms), hasFlag: Boolean(art.flag) }) },
  ];

  const thumb = (id: string): string => {
    const a = chargeArt[id];
    if (!a) return '';
    const [x0, y0, x1, y1] = a.box;
    return `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="28" height="28" aria-hidden="true" focusable="false"><g fill="currentColor" stroke="none">${a.body.replace(/%[BWTK]/g, 'currentColor')}</g></svg>`;
  };

  onMount(() => {
    // A link is someone else's input: decodeSeal never throws, and every value is cleaned.
    const arrived = decodeSeal(new URLSearchParams(location.search).get(PARAM));
    if (arrived) seal = arrived;
    ready = true;
    // Tooltips stay on the screen, on phones too.
    return fitTips();
  });

  // The address bar follows the seal, so the link can be copied from there too.
  $effect(() => {
    const next = sealLink(seal, location.href);
    if (ready && next !== location.href) history.replaceState(history.state, '', next);
  });

  // The easter egg: a legend that reads SEAL OF APPROVAL.
  let approved = false;
  $effect(() => {
    const now = isSealOfApproval(seal);
    if (ready && now && !approved) toast('Approved. Somewhere, a seal claps.');
    approved = now;
  });

  // SEAL-07: how many bubbles and worn spots. The number box keeps to the slider's limits and
  // says so; past a limit it does one full spin (SEAL-09), and the suite says "Nice." at 69
  // (SEAL-10). Nothing moves for reduced motion.
  let bubblesRange: HTMLInputElement | undefined = $state();
  let spinning = $state(false);
  const nice = niceWatcher();
  $effect(() => nice(seal.bubbles, () => bubblesRange));

  /** While typing: a number already past the top is kept at once, without waiting for Enter. */
  function typingBubbles(box: HTMLInputElement) {
    if (Number(box.value) > MAX_BUBBLES) typedBubbles(box);
  }

  function typedBubbles(box: HTMLInputElement) {
    const n = Number(box.value);
    if (box.value === '' || !Number.isFinite(n)) {
      box.value = String(seal.bubbles);
      return;
    }
    const kept = keepInRange(n, 0, MAX_BUBBLES);
    box.value = String(kept.value);
    seal.bubbles = kept.value;
    if (!kept.past) return;
    toast(keptNote(waxy ? 'Bubbles and wear' : 'Wear', kept, 0, MAX_BUBBLES));
    if (!calm()) spinning = true;
  }

  // SEAL-08: choose the seal (the animal) as the figure, and one pops up out of the water at the
  // foot of the screen. Not for a seal that arrives in a link, only for one chosen here.
  let peeking = $state(false);
  let wasSeal = false;
  $effect(() => {
    const now = seal.kind !== 'name' && seal.device === 'charge' && seal.charge === 'seal';
    if (ready && now && !wasSeal) peeking = true;
    wasSeal = now;
  });

  function setKind(kind: Seal['kind']) {
    // Between wax and ink or paste, an untouched amount moves to the new kind's own start:
    // clean wax, and the usual wear in a stamp or name seal.
    if (seal.bubbles === texture(seal.kind)) seal.bubbles = texture(kind);
    seal.kind = kind;
    if (kind === 'name' && !seal.chars) seal.chars = '永安';
  }

  function setInner(value: RimStyle | 'none') {
    seal.rims = value === 'none' ? [seal.rims[0] ?? 'line'] : [seal.rims[0] ?? 'line', value];
  }

  async function pressAgain() {
    seal.seed = freshSeed();
    if (calm() || !holder) return;
    await tick();
    await press(holder, $state.snapshot(seal) as Seal);
  }

  function startAgain() {
    seal = structuredClone(defaults);
    toast('A fresh blob of wax.');
  }

  const profileError = (errors: ProfileError[]) => toast(errors[0]?.message ?? 'That file isn’t a nation profile. Pick one that ends in .eurth.json.');

  // SEAL-04: Arms and Flag without a profile say what to do next, right there.
  async function loadForDevice() {
    const keep = seal.device;
    const result = await pickProfile();
    if (!result) return;
    if (!result.ok) return profileError(result.errors);
    loaded(result.profile);
    seal.device = keep;
  }

  async function trySample() {
    const keep = seal.device;
    // The sample nation (src/pages/sample/), fetched only when asked for.
    let text = '';
    try {
      const response = await fetch('/sample/calderwyn.eurth.json');
      if (response.ok) text = await response.text();
    } catch {
      // Offline, before the file was ever fetched.
    }
    if (!text) return toast('Calderwyn couldn’t be fetched just now. Try again once you’re online.');
    const result = parseProfile(text);
    if (!result.ok) return profileError(result.errors);
    loaded(result.profile);
    seal.device = keep;
  }

  function loaded(next: EurthProfile) {
    profile = next;
    art = profileArt(next);
    nation = nationOf(next);
    const { seal: back, fromSection } = sealFromProfile(next, $state.snapshot(seal) as Seal);
    seal = back;
    const who = nation || 'Your nation';
    toast(fromSection ? `${who}’s seal is back, ready to change.` : `${who} is loaded: the legend now reads “Seal of ${legendName(next)}”.`);
  }

  // What "Save profile" writes: the seal section, with the picture and its credit, and nothing else.
  const saved = $derived.by(() => {
    if (!profile && !changed) return null;
    const svg = renderSeal(seal, { ...options, credit: true, document: false }).svg;
    return withSeal(profile, nation, sealSection(seal, link, svg, description));
  });

  async function savePicture(type: 'svg' | 'png' | 'webp', onDocument: boolean) {
    const picture = renderSeal(seal, { ...options, credit: true, document: onDocument });
    const file = `${slug}-${onDocument ? 'seal-on-document' : 'seal'}`;
    if (type === 'svg') return download(picture.svg, `${file}.svg`, 'image/svg+xml');
    const scale = onDocument ? 2 : 3;
    const asked = type === 'png' ? 'image/png' : 'image/webp';
    try {
      const made = await svgToPicture(picture.svg, { width: picture.width * scale, height: picture.height * scale, type: asked });
      const named = pictureFilename(file, made, asked);
      download(made, named.filename);
      if (named.note) toast(named.note);
    } catch {
      toast('The picture couldn’t be drawn. The SVG download has everything in it.');
    }
  }

  const PICTURES = [
    { type: 'svg', label: 'SVG' },
    { type: 'png', label: 'PNG' },
    { type: 'webp', label: 'WebP' },
  ] as const;

  const copyPicture = () => {
    const picture = renderSeal(seal, { ...options, credit: true, document: false });
    return svgToPicture(picture.svg, { width: picture.width * 3, height: picture.height * 3 });
  };
</script>

{#if peeking}
  <SealPeek onend={() => (peeking = false)} />
{/if}

<div class="maker">
  <form class="controls" onsubmit={(e) => e.preventDefault()}>
    <div class="eu-row">
      <RandomButton onrandom={() => (seal = randomSeal())} guard={changed} what="seal" tip="A random seal, with a new edge" />
      <button type="button" class={['eu-btn', changed && 'eu-btn--risky']} data-click="spin" data-tip={changed ? 'Goes back to the plain red seal' : undefined} onclick={startAgain}>
        <Icon icon={faRotateLeft} /> Start again
      </button>
    </div>

    <section class="eu-card" aria-labelledby="kind-title">
      <h2 class="eu-card-title" id="kind-title"><span class="eu-step">1</span><Icon icon={faStamp} /> Kind</h2>
      <fieldset class="group">
        <legend class="eu-visually-hidden">Kind of seal</legend>
        <div class="eu-row">
          {#each KINDS as kind (kind.id)}
            <label class="eu-pill" data-tip={kind.note}>
              <input type="radio" name="kind" value={kind.id} checked={seal.kind === kind.id} onchange={() => setKind(kind.id)} />
              <span class="eu-check"><Icon icon={faCheck} /></span>
              {kind.name}
            </label>
          {/each}
        </div>
      </fieldset>
      {#if seal.kind === 'pendant'}
        <fieldset class="group">
          <legend class="eu-label">Hanging from</legend>
          <div class="eu-row">
            {#each HANGS as hang (hang.id)}
              <label class="eu-pill">
                <input type="radio" name="hang" value={hang.id} bind:group={seal.hang} />
                <span class="eu-check"><Icon icon={faCheck} /></span>
                {hang.name}
              </label>
            {/each}
          </div>
        </fieldset>
      {/if}
    </section>

    {#if !isName}
      <section class="eu-card" aria-labelledby="matrix-title">
        <h2 class="eu-card-title" id="matrix-title"><span class="eu-step">2</span><Icon icon={faShapes} /> Matrix</h2>
        <p class="eu-help">The engraved die the seal is pressed with: its shape, and the rims round its edge.</p>
        <fieldset class="group">
          <legend class="eu-label">Shape</legend>
          <div class="eu-row">
            {#each SHAPES as shape (shape.id)}
              <label class="eu-pill" data-tip={shape.note}>
                <input type="radio" name="shape" value={shape.id} bind:group={seal.shape} />
                <span class="eu-check"><Icon icon={faCheck} /></span>
                {shape.name}
              </label>
            {/each}
          </div>
        </fieldset>
        <fieldset class="group">
          <legend class="eu-label">Outer rim</legend>
          <div class="eu-row">
            {#each RIMS as rim (rim.id)}
              <label class="eu-pill">
                <input type="radio" name="outer" value={rim.id} checked={seal.rims[0] === rim.id} onchange={() => (seal.rims = [rim.id, ...seal.rims.slice(1)])} />
                <span class="eu-check"><Icon icon={faCheck} /></span>
                {rim.name}
              </label>
            {/each}
          </div>
        </fieldset>
        <fieldset class="group">
          <legend class="eu-label">Inner rim, between the legend and the device</legend>
          <div class="eu-row">
            {#each [...RIM_IDS, 'none' as const] as id (id)}
              <label class="eu-pill">
                <input type="radio" name="inner" value={id} checked={inner === id} onchange={() => setInner(id)} />
                <span class="eu-check"><Icon icon={faCheck} /></span>
                {id === 'none' ? 'None' : RIMS.find((r) => r.id === id)?.name}
              </label>
            {/each}
          </div>
        </fieldset>
      </section>
    {/if}

    <section class="eu-card" aria-labelledby="legend-title">
      <h2 class="eu-card-title" id="legend-title"><span class="eu-step">{isName ? 2 : 3}</span><Icon icon={faFont} /> {isName ? 'Characters' : 'Legend'}</h2>
      {#if isName}
        <label class="eu-field">
          <span class="eu-label">One to four characters</span>
          <input class="eu-input" value={seal.chars} oninput={(e) => (seal.chars = cleanChars(e.currentTarget.value))} maxlength="8" autocomplete="off" aria-describedby="chars-help" />
          <span class="eu-help" id="chars-help">Read top to bottom, the right column first. They show in your device’s own fonts.</span>
        </label>
        <fieldset class="group">
          <legend class="eu-label">Carved</legend>
          <div class="eu-row">
            <label class="eu-pill" data-tip="Zhuwen: the characters stand up from the stone">
              <input type="radio" name="carve" value="relief" bind:group={seal.carve} />
              <span class="eu-check"><Icon icon={faCheck} /></span>
              Red characters
            </label>
            <label class="eu-pill" data-tip="Baiwen: the characters are cut into the stone">
              <input type="radio" name="carve" value="intaglio" bind:group={seal.carve} />
              <span class="eu-check"><Icon icon={faCheck} /></span>
              White characters
            </label>
          </div>
        </fieldset>
      {:else}
        <label class="eu-field">
          <span class="eu-label">Words round the rim</span>
          <input class="eu-input" bind:value={seal.legend} maxlength={LIMITS.legend} autocomplete="off" placeholder="Seal of the Republic of …" aria-describedby="legend-help" />
          <span class="eu-help" id="legend-help">It starts at the top and fits itself: a long legend takes a second, inner line. Up to {LIMITS.legend} characters.</span>
        </label>
        <fieldset class="group">
          <legend class="eu-label">At the top, before the first word</legend>
          <div class="eu-row">
            {#each MARKS as mark (mark.id)}
              <label class="eu-pill">
                <input type="radio" name="mark" value={mark.id} bind:group={seal.mark} />
                <span class="eu-check"><Icon icon={faCheck} /></span>
                {mark.name}
              </label>
            {/each}
            <label class="eu-pill">
              <input type="checkbox" bind:checked={seal.caps} />
              <span class="eu-check"><Icon icon={faCheck} /></span>
              Capitals
            </label>
          </div>
        </fieldset>
      {/if}
    </section>

    {#if !isName}
      <section class="eu-card" aria-labelledby="device-title">
        <h2 class="eu-card-title" id="device-title"><span class="eu-step">4</span><Icon icon={faCrown} /> Device</h2>
        <p class="eu-help">What sits in the middle. Arms and Flag come from your nation’s profile file.</p>
        <fieldset class="group">
          <legend class="eu-visually-hidden">Device</legend>
          <div class="eu-row">
            {#each DEVICES as device (device.id)}
              <label class="eu-pill">
                <input type="radio" name="device" value={device.id} bind:group={seal.device} />
                <span class="eu-check"><Icon icon={faCheck} /></span>
                {device.name}
              </label>
            {/each}
          </div>
        </fieldset>
        {#if seal.device === 'monogram'}
          <label class="eu-field">
            <span class="eu-label">Letters</span>
            <input class="eu-input" value={seal.letters} oninput={(e) => (seal.letters = cleanLetters(e.currentTarget.value))} maxlength="6" autocomplete="off" placeholder="VM" aria-describedby="letters-help" />
            <span class="eu-help" id="letters-help">One to three letters or digits.</span>
          </label>
        {:else if seal.device === 'charge'}
          {#each CHARGE_GROUPS as group (group.id)}
            <fieldset class="group">
              <legend class="eu-label">{group.name}</legend>
              <div class="eu-row">
                {#each CHARGES.filter((c) => c.group === group.id) as charge (charge.id)}
                  <label class="eu-pill figure">
                    <input type="radio" name="charge" value={charge.id} bind:group={seal.charge} />
                    {#if charge.id === 'star'}
                      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 1.5l3.1 7.6 8.2.6-6.3 5.3 2 8-7-4.3-7 4.3 2-8L.7 9.7l8.2-.6z" /></svg>
                    {:else}
                      {@html thumb(charge.id)}
                    {/if}
                    {charge.name}
                  </label>
                {/each}
              </div>
            </fieldset>
          {/each}
        {:else if (seal.device === 'arms' && !art.arms) || (seal.device === 'flag' && !art.flag)}
          {@const what = seal.device === 'arms' ? 'arms' : 'flag'}
          {@const maker = makers.find((m) => m.id === seal.device)}
          <div class="eu-note need-profile">
            <Icon icon={faFileImport} />
            <div class="eu-stack need-profile-body">
              {#if nation}
                <p><strong>{nation}’s profile has no {what} in it yet.</strong> Load another, or try Seal with Calderwyn, a sample nation.</p>
              {:else}
                <p>
                  <strong>The {what} come{what === 'flag' ? 's' : ''} from your nation’s profile</strong>: the <span class="eu-data">.eurth.json</span> file every Eurth tool saves and reads. Load
                  one, or try Seal with Calderwyn, a sample nation.
                </p>
              {/if}
              <div class="eu-row">
                <button type="button" class="eu-btn eu-btn--primary" onclick={loadForDevice}><Icon icon={faFileImport} /> Load profile</button>
                <button type="button" class="eu-btn" onclick={trySample}>Try Calderwyn</button>
              </div>
              <p class="eu-help">
                {#if maker}
                  No profile yet? Make the {what} in <a href={maker.url}>{maker.name}</a> and save it as a profile, then load that file here.
                {:else}
                  No profile yet? Every Eurth tool saves its part of one with Save profile.
                {/if}
                {#if hub}<a href={hub}>See all the Eurth tools</a>.{/if}
              </p>
            </div>
          </div>
        {/if}
      </section>
    {/if}

    <section class="eu-card" aria-labelledby="wax-title">
      <h2 class="eu-card-title" id="wax-title"><span class="eu-step">{isName ? 3 : 5}</span><Icon icon={faDroplet} /> {waxy ? 'Wax' : isName ? 'Paste' : 'Ink'}</h2>
      {#if waxy}
        <fieldset class="group">
          <legend class="eu-visually-hidden">Wax colour</legend>
          <div class="eu-row">
            {#each WAXES as wax (wax.id)}
              <label class="eu-pill" data-tip={wax.note}>
                <input type="radio" name="wax" value={wax.id} bind:group={seal.wax} />
                <span class="eu-swatch" style:--swatch={wax.wax}></span>
                {wax.name}
              </label>
            {/each}
          </div>
        </fieldset>
      {:else if seal.kind === 'stamp'}
        <fieldset class="group">
          <legend class="eu-visually-hidden">Ink colour</legend>
          <div class="eu-row">
            {#each INKS as ink (ink.id)}
              <label class="eu-pill">
                <input type="radio" name="ink" value={ink.id} bind:group={seal.ink} />
                <span class="eu-swatch" style:--swatch={ink.ink}></span>
                {ink.name}
              </label>
            {/each}
          </div>
        </fieldset>
      {:else}
        <p class="eu-help">Name seals are printed in red paste: cinnabar, ground in oil.</p>
      {/if}
      <div class="amount">
        <label class="eu-label" for="bubbles-range">{waxy ? 'Bubbles and wear' : 'Wear'}</label>
        <div class="amount-row">
          <input
            id="bubbles-range"
            class="eu-range"
            type="range"
            min="0"
            max={MAX_BUBBLES}
            step="1"
            value={seal.bubbles}
            style:--fill="{seal.bubbles}%"
            aria-describedby="bubbles-help"
            bind:this={bubblesRange}
            oninput={(e) => (seal.bubbles = keepInRange(Number(e.currentTarget.value), 0, MAX_BUBBLES).value)}
          />
          <input
            class={['eu-input', 'amount-box', spinning && 'spinning']}
            type="number"
            min="0"
            max={MAX_BUBBLES}
            step="1"
            inputmode="numeric"
            value={seal.bubbles}
            aria-label="{waxy ? 'Bubbles and wear' : 'Wear'}, from 0 to {MAX_BUBBLES}"
            oninput={(e) => typingBubbles(e.currentTarget)}
            onchange={(e) => typedBubbles(e.currentTarget)}
            onanimationend={() => (spinning = false)}
          />
        </div>
        <span class="eu-help" id="bubbles-help"
          >{waxy
            ? '0 is clean wax. Higher gives air bubbles in the wax and worn spots on the rims and letters, placed by the seed.'
            : `0 is a clean print. Higher leaves more gaps where the ${isName ? 'paste' : 'ink'} didn’t take, placed by the seed; ${WORN} is the usual wear.`}</span
        >
      </div>
      <p class="eu-help">Seed <span class="eu-data">{seal.seed}</span>: the same seed always makes the same {waxy ? 'edge' : 'wear'}. Press again, by the seal, for a new one.</p>
    </section>
  </form>

  <section class={['eu-card', 'stage', folded && 'folded']} aria-label="Your seal" bind:offsetHeight={stageHeight}>
    <div class="seal" id="stage-seal" bind:this={holder} hidden={folded}>{@html shown.svg}</div>
    <div class="stage-bar">
      <button type="button" class="eu-btn eu-btn--primary" onclick={pressAgain}><Icon icon={faStamp} /> Press again</button>
      <span class="eu-help press-note">A new {waxy ? 'edge for the wax' : 'wear for the ' + (isName ? 'paste' : 'ink')}</span>
      <button type="button" class="eu-btn fold" aria-expanded={!folded} aria-controls="stage-seal" onclick={() => (folded = !folded)}>
        <Icon icon={folded ? faChevronDown : faChevronUp} />
        {folded ? 'Show the seal' : 'Hide'}
      </button>
    </div>
  </section>

  <div class="result">
    <section class="eu-card" aria-labelledby="result-title">
      <h2 class="eu-card-title" id="result-title"><Icon icon={faStamp} /> {name}</h2>
      <p class="eu-muted" aria-hidden="true">{description}</p>
      <div class="eu-row">
        <label class="eu-pill">
          <input type="checkbox" bind:checked={seal.onDocument} />
          <span class="eu-check"><Icon icon={faCheck} /></span>
          <Icon icon={faFileLines} /> On a document
        </label>
      </div>
      <div class="eu-row">
        <span class="eu-help">Download the seal as</span>
        {#each PICTURES as p (p.type)}
          <button type="button" class="eu-btn" data-click="bounce" onclick={() => savePicture(p.type, false)}><Line icon={lineDownloadOutline} /> {p.label}</button>
        {/each}
      </div>
      <div class="eu-row">
        <span class="eu-help">On its document, as</span>
        {#each PICTURES as p (p.type)}
          <button type="button" class="eu-btn" data-click="bounce" onclick={() => savePicture(p.type, true)}><Line icon={lineDownloadOutline} /> {p.label}</button>
        {/each}
      </div>
      {#if credit}
        {@const source = artCredits[seal.charge]}
        <p class="eu-help">
          The {chargeInfo(seal.charge)?.name.toLowerCase()} is by {source?.author.replace(/\.$/, '')}, from <a href={source?.page}>Wikimedia Commons</a>{source?.licenceUrl ? ', under ' : ', '}{#if source?.licenceUrl}<a href={source.licenceUrl}>{source.licence}</a>{:else}{source?.licence}{/if}{source?.licence === 'Public domain' ? '' : ', recoloured'}. Every download names it.
          {#if /SA/.test(source?.licence ?? '')}A picture made with it is under {source?.licence} too.{/if}
        </p>
      {/if}
    </section>

    <section class="eu-card" aria-labelledby="share-title">
      <h2 class="eu-card-title" id="share-title"><Icon icon={faShareNodes} /> Save &amp; share</h2>
      <ShareButtons
        url={link}
        title={name}
        text={`${description} Made with ${siteName}.`}
        description={() => description}
        markdown={() => formats[0]!.make()}
        picture={copyPicture}
        heading={nation ? `Share the seal of ${nation}` : 'Share your seal'}
        said={{ link: 'Link copied: the seal is in it.' }}
      >
        <ProfileButtons profile={saved} onload={loaded} onerror={profileError} />
      </ShareButtons>
      <p class="eu-help">
        The link holds the whole seal, edge and all, so it brings this one back exactly. The profile file carries it to the other Eurth tools, and back here for editing. Nothing is kept in this browser.
      </p>
    </section>

    <section class="eu-card" aria-labelledby="export-title">
      <h2 class="eu-card-title" id="export-title"><Icon icon={faFileExport} /> Export</h2>
      <ExportPanel name={`${slug}-seal`} {formats} />
    </section>
  </div>
</div>

<style>
  /* Tooltips no wider than the room on their side (set by ./tipfit as each one shows). */
  :global(:root [data-tip]:hover::after, :root [data-tip]:focus-visible::after) {
    max-width: min(320px, 80vw, var(--tip-room, 100vw));
  }

  .maker {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    grid-template-rows: auto 1fr;
    grid-template-areas:
      'controls stage'
      'result stage';
    column-gap: var(--space-6);
    row-gap: var(--space-4);
    align-items: start;
  }

  .controls {
    grid-area: controls;
  }

  .stage {
    grid-area: stage;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .result {
    grid-area: result;
  }

  .stage-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
  }

  .press-note {
    flex: 1 1 8rem;
  }

  /* On a wide screen the seal stays beside the settings as they scroll by, the downloads and
     exports following the settings on the left. Not on a short screen (WCAG 1.4.10). */
  @media (min-width: 801px) and (min-height: 560px) {
    .stage {
      position: sticky;
      top: calc(var(--eu-sticky-top, 0px) + var(--space-4));
      align-self: start;
    }

    .stage .seal :global(svg) {
      width: auto;
      max-width: 100%;
      max-height: calc(100vh - var(--eu-sticky-top, 0px) - 10rem);
    }
  }

  /* Folding is for a phone, where the seal stays at the top of the screen. */
  .fold {
    display: none;
  }

  .controls,
  .result {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
  }

  .group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }

  .need-profile {
    background: var(--surface);
  }

  .need-profile-body {
    gap: var(--space-2);
  }

  .need-profile p {
    margin: 0;
  }

  .amount {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .amount-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .amount-box {
    flex: none;
    width: 5.5rem;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  /* Nosrama's full tilt spin, once, when a typed number went past the limit (SEAL-09). */
  .amount-box.spinning {
    animation: amount-spin 0.6s cubic-bezier(0.3, 1.2, 0.5, 1);
  }

  @keyframes amount-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .figure :global(svg) {
    flex: none;
  }

  .seal {
    display: flex;
    justify-content: center;
    overflow: hidden;
  }

  .seal :global(svg) {
    display: block;
    width: 100%;
    max-width: 30rem;
    height: auto;
  }

  @media (max-width: 800px) {
    /* On a phone the seal comes first, and the settings follow. A flex column, not a grid, so
       the seal can stay in view the whole way down (a grid item sticks only within its row). */
    .maker {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .stage {
      order: -1;
    }
  }

  /* SEAL-02: while the settings scroll by, a compact seal stays at the top of a phone's screen,
     under the suite's pinned header, with Press again beside it; it folds away to a bar. On a
     short screen (a phone on its side, or the page zoomed in) it scrolls with the page instead,
     so it never covers the settings (WCAG 1.4.10). */
  @media (max-width: 800px) and (min-height: 560px) {
    :global(html) {
      scroll-padding-top: calc(var(--eu-sticky-top, 0px) + var(--seal-stage, 0px) + var(--space-4));
    }

    .stage {
      position: sticky;
      top: var(--eu-sticky-top, 0px);
      z-index: 2;
      flex-direction: row;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3);
    }

    .stage .seal {
      flex: 0 1 auto;
      min-width: 0;
    }

    .stage .seal :global(svg) {
      width: auto;
      max-width: 100%;
      max-height: min(24vh, 11rem);
    }

    .stage-bar {
      flex: 1 1 9rem;
      flex-direction: column;
      align-items: stretch;
    }

    .stage-bar .eu-btn {
      justify-content: center;
      white-space: nowrap;
    }

    .press-note {
      flex: none;
    }

    .folded .stage-bar {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }

    .folded .press-note {
      display: none;
    }

    .fold {
      display: inline-flex;
    }
  }
</style>
