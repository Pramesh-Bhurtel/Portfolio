import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const stylesDir = join(process.cwd(), 'src', 'styles');

describe('P2 — Responsive Layout (CSS static analysis)', () => {
  let layoutCss, sectionsCss, heroCss, navCss, componentsCss;

  beforeAll(() => {
    layoutCss     = readFileSync(join(stylesDir, 'layout.css'), 'utf-8');
    sectionsCss   = readFileSync(join(stylesDir, 'sections.css'), 'utf-8');
    heroCss       = readFileSync(join(stylesDir, 'hero.css'), 'utf-8');
    navCss        = readFileSync(join(stylesDir, 'navigation.css'), 'utf-8');
    componentsCss = readFileSync(join(stylesDir, 'components.css'), 'utf-8');
  });

  it('container uses fluid padding (clamp or percentage), not fixed px gutters', () => {
    // Container must use clamp() for horizontal padding — Requirement 5.2
    expect(layoutCss).toMatch(/padding-inline\s*:\s*clamp/);
  });

  it('container has max-width set (prevents overflow on ultrawide)', () => {
    expect(layoutCss).toMatch(/max-width\s*:\s*var\(--max-width\)/);
  });

  it('no hardcoded width > 100% on containers or sections', () => {
    const allCss = [layoutCss, sectionsCss, heroCss, componentsCss].join('\n');
    // Look for explicit width values over 100% that could cause overflow
    const problematic = allCss.match(/width\s*:\s*(?:1[1-9]\d|[2-9]\d\d|\d{4,})px/g);
    expect(problematic).toBeNull();
  });

  it('projects grid uses auto-fill with minmax for responsive columns', () => {
    // Requirement 5.4 — single column ≤768 px via auto-fill minmax
    expect(sectionsCss).toMatch(/repeat\s*\(\s*auto-fill/);
    expect(sectionsCss).toMatch(/minmax/);
  });

  it('mobile navigation collapses at 768px or less (48rem breakpoint)', () => {
    // The nav CSS uses rem units: 48rem = 768px. Accept either form.
    // Requirement 5.3 — hamburger visible ≤768 px
    expect(navCss).toMatch(/@media.*(?:768|48rem)/);
  });

  it('hero uses grid with responsive column change', () => {
    // Hero should have grid-template-columns that changes at a media query breakpoint
    // Requirement 5.1 — fluid, responsive hero
    expect(heroCss).toMatch(/grid-template-columns/);
    expect(heroCss).toMatch(/@media/);
  });

  it('no bare "width: 100vw" on main layout containers (can cause horizontal scrollbar)', () => {
    // vw includes scrollbar width on some browsers — should not be used for
    // horizontal sizing on main containers (layout.css, sections.css)
    const allCss = [layoutCss, sectionsCss].join('\n');
    const bareVw = allCss.match(/(?:^|[^-])\bwidth\s*:\s*100vw/gm);
    expect(bareVw).toBeNull();
  });
});
