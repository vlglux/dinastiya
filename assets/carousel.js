'use strict';

function setupCarousel(root) {
  const track = root.querySelector('.track');
  const strip = track.querySelector('.slide-strip');
  const slides = [...(strip || track).children];
  const controls = root.querySelector('.controls');
  const buttons = controls.querySelectorAll('button');
  const status = controls.querySelector('[role="status"]');
  const mobileOnly = root.hasAttribute("data-mobile-only");
  const mobile = matchMedia("(max-width: 700px)");
  const enabled = () => !mobileOnly || mobile.matches;
  let current = -1;
  let touch;

  function fitActiveSlide() {
    if (strip && enabled() && slides[current]) {
      track.style.height = Math.ceil(slides[current].getBoundingClientRect().height) + 'px';
    }
  }

  if (strip) {
    const observer = new ResizeObserver(fitActiveSlide);
    slides.forEach(slide => observer.observe(slide));
  }

  function show(index) {
    if (!enabled() || index === current || !slides[index]) return;
    const previous = current;
    if (slides[current]?.contains(document.activeElement)) track.focus({preventScroll: true});
    current = index;
    track.style.setProperty('--slide-shift', index > previous ? '10px' : '-10px');
    if (strip) {
      strip.style.setProperty('--slide-index', current);
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle('active', active);
        slide.inert = !active;
        slide.setAttribute('aria-hidden', String(!active));
      });
      fitActiveSlide();
      if (previous !== -1 && track.getBoundingClientRect().top < -80) {
        track.scrollIntoView({block: 'start'});
      }
    } else {
      slides.forEach((slide, i) => {
        slide.hidden = i !== current;
        slide.classList.toggle('enter', i === current && previous !== -1);
      });
    }
    for (const button of buttons) {
      button.setAttribute('aria-disabled', String(!slides[current + Number(button.dataset.step)]));
    }
    if (previous !== -1) {
      status.textContent = (index + 1) + ' из ' + slides.length + '. ' + slides[index].querySelector('h3').textContent;
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  }
  root.addEventListener('keydown', event => {
    if (!enabled()) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const targets = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    show(targets[event.key]);
  });
  track.addEventListener('touchstart', event => {
    if (!enabled()) return;
    touch = event.touches.length === 1 ? event.touches[0] : null;
    if (!touch) releaseDrag();
  }, {passive: true});
  if (strip) {
    track.addEventListener('touchmove', event => {
      if (!enabled() || !touch || event.touches.length !== 1) return;
      const dx = event.touches[0].clientX - touch.clientX;
      const dy = event.touches[0].clientY - touch.clientY;
      if (!strip.classList.contains('dragging') && Math.abs(dx) < Math.max(10, Math.abs(dy) * 1.4)) return;
      const beyondEdge = (current === 0 && dx > 0) || (current === slides.length - 1 && dx < 0);
      strip.classList.add('dragging');
      strip.style.setProperty('--drag-offset', (beyondEdge ? dx * .25 : dx) + 'px');
    }, {passive: true});
  }
  function releaseDrag() {
    if (!strip) return;
    strip.classList.remove('dragging');
    strip.style.removeProperty('--drag-offset');
  }
  track.addEventListener('touchcancel', () => {
    touch = null;
    releaseDrag();
  });
  track.addEventListener('touchend', event => {
    if (!touch || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    releaseDrag();
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) show(current - Math.sign(dx));
  }, {passive: true});

  function fromHash() {
    return slides.findIndex(slide => [slide.id, slide.querySelector('h3')?.id].some(id => id && '#' + id === location.hash));
  }
  function syncCarousel() {
    if (!enabled()) {
      if (controls.contains(document.activeElement)) track.focus({preventScroll: true});
      controls.hidden = true;
      root.classList.remove('sliding-carousel');
      track.style.removeProperty('height');
      strip?.style.removeProperty('--slide-index');
      touch = null;
      releaseDrag();
      track.tabIndex = -1;
      slides.forEach(slide => {
        slide.hidden = false;
        slide.inert = false;
        slide.removeAttribute('aria-hidden');
        slide.classList.remove('active', 'enter');
      });
      current = -1;
      return;
    }
    if (strip) root.classList.add('sliding-carousel');
    track.tabIndex = 0;
    const focusedSlide = slides.findIndex(slide => slide.contains(document.activeElement));
    show(focusedSlide >= 0 ? focusedSlide : Math.max(0, fromHash(), current));
    controls.hidden = false;
  }
  if (mobileOnly) mobile.addEventListener('change', syncCarousel);
  syncCarousel();
  window.addEventListener('hashchange', () => {
    const index = fromHash();
    if (!enabled() || index < 0) return;
    show(index);
    slides[index].scrollIntoView();
    slides[index].focus({preventScroll: true});
  });
}

document.querySelectorAll('.carousel').forEach(setupCarousel);

