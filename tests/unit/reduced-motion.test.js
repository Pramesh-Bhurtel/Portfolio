import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const animationsPath = join(process.cwd(), 'src', 'styles', 'animations.css');

describe('P7 — Reduced Motion CSS', () => {
  let css;

  beforeAll(() => {
    css = readFileSync(animationsPath, 'utf-8');
  });

  it('animations.css exists', () => {
    expect(existsSync(animationsPath)).toBe(true);
  });

  it('contains @media (prefers-reduced-motion: reduce) block', () => {
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('suppresses .orbit-wrapper animation in reduced-motion block', () => {
    // The reduce block must include orbit-wrapper
    const reduceBlock = css.slice(css.indexOf('prefers-reduced-motion: reduce'));
    expect(reduceBlock).toContain('.orbit-wrapper');
  });

  it('suppresses .grain-canvas in reduced-motion block', () => {
    const reduceBlock = css.slice(css.indexOf('prefers-reduced-motion: reduce'));
    expect(reduceBlock).toContain('.grain-canvas');
  });

  it('suppresses .reveal-init in reduced-motion block', () => {
    const reduceBlock = css.slice(css.indexOf('prefers-reduced-motion: reduce'));
    expect(reduceBlock).toContain('.reveal-init');
  });

  it('suppresses slide-in animations in reduced-motion block', () => {
    const reduceBlock = css.slice(css.indexOf('prefers-reduced-motion: reduce'));
    expect(reduceBlock).toContain('.slide-in-');
  });

  it('contains body.reduced-motion JS fallback class', () => {
    expect(css).toContain('body.reduced-motion');
  });

  it('body.reduced-motion covers orbit-wrapper', () => {
    const jsBlock = css.slice(css.indexOf('body.reduced-motion'));
    expect(jsBlock).toContain('.orbit-wrapper');
  });
});
