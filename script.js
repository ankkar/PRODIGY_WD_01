(function() {
  'use strict';
  const navbar = document.getElementById('mainNav');
  const body = document.body;
  const revealElements = document.querySelectorAll('.reveal');
  let ticking = false;

  // Smooth mouse-based background movement using a lightweight lerp
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let animatingBg = false;
  let lastMoveTs = 0;
  let rafId = null;

  function updateNavbar() {
    const scrolled = window.scrollY > 10;
    navbar.classList.toggle('scrolled', scrolled);
    body.classList.toggle('bg-active', scrolled);
    ticking = false;
  }

  function animateBg() {
    const now = performance.now();
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;

    // Smoother lerp with better easing
    const lerpFactor = 0.08;
    currentX += (targetX - currentX) * lerpFactor;
    currentY += (targetY - currentY) * lerpFactor;

    // Use transform instead of CSS custom properties for better performance
    const xPercent = ((currentX / vw) * 100).toFixed(1);
    const yPercent = ((currentY / vh) * 100).toFixed(1);
    
    body.style.setProperty('--bg-x', xPercent + '%');
    body.style.setProperty('--bg-y', yPercent + '%');

    const dx = Math.abs(targetX - currentX);
    const dy = Math.abs(targetY - currentY);
    const still = (now - lastMoveTs) > 200;

    if ((dx > 0.3 || dy > 0.3) && !still) {
      rafId = requestAnimationFrame(animateBg);
    } else {
      animatingBg = false;
      rafId = null;
    }
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  }

  function onMouseMove(e) {
    targetX = e.clientX;
    targetY = e.clientY;
    lastMoveTs = performance.now();
    
    if (!animatingBg && !rafId) {
      animatingBg = true;
      rafId = requestAnimationFrame(animateBg);
    }
  }

  function initReveal() {
    if (!revealElements.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          // Add a small delay for smoother staggered animations
          setTimeout(function() {
            entry.target.classList.add('visible');
          }, 100);
          observer.unobserve(entry.target);
        }
      });
    }, { 
      root: null, 
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px' // Trigger slightly earlier
    });
    revealElements.forEach(function(el) { observer.observe(el); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      updateNavbar();
      initReveal();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    });
  } else {
    updateNavbar();
    initReveal();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
  }
})();
