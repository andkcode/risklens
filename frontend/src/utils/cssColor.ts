/**
 * Canvas drawing cannot read var(--token) or color-mix(): let the browser resolve any CSS
 * colour to rgb first. `host` decides which element's custom properties apply.
 */
export function resolveCssColor(css: string, host?: Element | null): [number, number, number] {
  const probe = document.createElement('span');
  probe.style.color = css;
  (host ?? document.body).append(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(resolved);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [128, 128, 128];
}
