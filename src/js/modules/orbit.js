import { $$, prefersReducedMotion } from './dom.js';

/** @type {ResizeObserver|null} Observer watching the avatar container for size changes. */
let observer = null;

/**
 * @description Initializes the orbital icon animations around the hero avatar.
 * Each `.orbit-wrapper` element is assigned a randomised start angle, orbit
 * duration, and direction. Under `prefers-reduced-motion`, the icons are
 * placed at static positions instead. A `ResizeObserver` recalculates orbit
 * radii whenever the avatar container resizes.
 * @returns {(() => void)|undefined} A cleanup function that disconnects the
 *   ResizeObserver, or `undefined` if no `.orbit-wrapper` elements were found.
 */
export function initOrbitAnimations() {
  const wrappers = $$('.orbit-wrapper');
  if (!wrappers.length) return;

  const reducedMotion = prefersReducedMotion();

  wrappers.forEach((wrapper, index) => {
    const icon = wrapper.querySelector('.orbit-icon');
    
    if (!wrapper.dataset.initialized) {
      const startAngle = Math.floor(Math.random() * 360);
      // More variance to prevent clustering
      const orbitDuration = (15 + (Math.random() * 25) + (index * 2)).toFixed(1); 
      const floatDuration = (3 + (Math.random() * 4)).toFixed(1);
      const direction = Math.random() > 0.5 ? 'normal' : 'reverse';
      
      wrapper.style.setProperty('--start-angle', `${startAngle}deg`);
      wrapper.dataset.angle = startAngle;
      
      if (!reducedMotion) {
        wrapper.style.animation = `universal-orbit ${orbitDuration}s linear infinite ${direction}`;
        if (icon) {
          icon.style.animation = `float-wiggle ${floatDuration}s ease-in-out infinite alternate`;
          icon.style.animationDelay = `-${Math.random() * 5}s`;
        }
      } else {
        wrapper.style.transform = `rotate(${startAngle}deg) translateX(var(--radius)) rotate(-${startAngle}deg)`;
      }
      
      wrapper.dataset.initialized = 'true';

      if (!reducedMotion) {
        wrapper.addEventListener('mouseenter', () => {
          wrapper.style.animationPlayState = 'paused';
          if (icon) icon.style.animationPlayState = 'paused';
        });

        wrapper.addEventListener('mouseleave', () => {
          wrapper.style.animationPlayState = 'running';
          if (icon) icon.style.animationPlayState = 'running';
        });
      }
    }
  });

  const updateRadii = () => {
    const isMobile = window.innerWidth < 768;
    const isSmallMobile = window.innerWidth < 480;

    const baseRadius = isSmallMobile ? 3.5 : (isMobile ? 4.5 : 7.5);
    const radiusStep = isSmallMobile ? 1.0 : (isMobile ? 1.5 : 2.5);

    wrappers.forEach((wrapper, index) => {
      const radius = (baseRadius + (index * radiusStep)).toFixed(2); 
      wrapper.style.setProperty('--radius', `${radius}rem`);
      
      if (reducedMotion) {
        const startAngle = wrapper.dataset.angle;
        wrapper.style.transform = `rotate(${startAngle}deg) translateX(${radius}rem) rotate(-${startAngle}deg)`;
      }
    });
  };

  updateRadii();

  if (!observer) {
    observer = new ResizeObserver(() => {
      window.requestAnimationFrame(updateRadii);
    });
    const container = document.querySelector('.avatar-container');
    if (container) observer.observe(container);
  }
  
  return () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };
}
