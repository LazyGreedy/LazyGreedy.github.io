// carousel.js — support multiple independent carousels and tabs
document.addEventListener('DOMContentLoaded', () => {
  // Initialize each carousel container separately
  const carousels = document.querySelectorAll('.carousel-container');

  carousels.forEach(container => {
    const track = container.querySelector('.carousel-track');
    const items = container.querySelectorAll('.carousel-item');
    const prev = container.querySelector('.carousel-btn.prev');
    const next = container.querySelector('.carousel-btn.next');
    let current = 0;

    // compute dimensions in pixels to avoid percent rounding issues
    let itemFullWidth = 0; // px (item width + gap)
    const computeSizes = () => {
      if (!items.length) return;
      const itemRect = items[0].getBoundingClientRect();
      const gapStr = getComputedStyle(track).gap || '0px';
      const gap = parseFloat(gapStr);
      itemFullWidth = itemRect.width + gap;
    };

    function move(i) {
      if (items.length === 0) return;
      if (i < 0) current = items.length - 1;
      else if (i >= items.length) current = 0;
      else current = i;
      const offsetPx = Math.round(current * itemFullWidth);
      track.style.transform = `translateX(${-offsetPx}px)`;
    }

    if (prev) prev.addEventListener('click', () => move(current - 1));
    if (next) next.addEventListener('click', () => move(current + 1));

    // play/pause when clicking inside the video-thumb (keeps controls usable)
    container.addEventListener('click', (e) => {
      const thumb = e.target.closest('.video-thumb');
      if (!thumb) return;
      // ignore clicks on controls/links
      if (e.target.tagName === 'VIDEO' || e.target.closest('video')) return;
      const vid = thumb.querySelector('video');
      if (vid) {
        if (vid.paused) vid.play(); else vid.pause();
      }
    });

    // recompute sizes on load and resize, then reposition
    const onResize = () => {
      computeSizes();
      move(current);
    };
    window.addEventListener('resize', onResize);
    // initial
    computeSizes();
    move(0);
  });

  // Optional: global keyboard navigation for visible carousel only
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const visibleCarousel = Array.from(document.querySelectorAll('.carousel-container'))
      .find(c => c.offsetParent !== null);
    if (!visibleCarousel) return;
    const track = visibleCarousel.querySelector('.carousel-track');
    const items = visibleCarousel.querySelectorAll('.carousel-item');
    if (!items.length) return;
    // compute current index from transform
    const style = getComputedStyle(track);
    const matrix = style.transform;
    let current = 0;
    if (matrix && matrix !== 'none') {
      const values = matrix.match(/matrix.*\((.+)\)/)[1].split(',');
      const tx = parseFloat(values[4]);
      // tx in px — compute percent by comparing to track width
      const trackWidth = track.getBoundingClientRect().width;
      const percent = (tx / trackWidth) * 100;
      current = Math.round(Math.abs(percent) / 100);
    }
    if (e.key === 'ArrowLeft') visibleCarousel.querySelector('.carousel-btn.prev')?.click();
    if (e.key === 'ArrowRight') visibleCarousel.querySelector('.carousel-btn.next')?.click();
  });

  // Tab functionality (unchanged behavior), but also toggle which carousel is visible
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const promotionSimples = document.querySelector('.promotion-simples');
  const promotionComplexo = document.querySelector('.promotion-complexo');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-tab');

      // Remove active class from all buttons and contents
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      // Add active class to clicked button and corresponding content
      btn.classList.add('active');
      document.getElementById(tabName).classList.add('active');

      // Show/hide promotions based on active tab
      if (tabName === 'shorts-simples') {
        promotionSimples.style.display = 'flex';
        promotionComplexo.style.display = 'none';
      } else if (tabName === 'shorts-complexo') {
        promotionSimples.style.display = 'none';
        promotionComplexo.style.display = 'flex';
      } else {
        promotionSimples.style.display = 'none';
        promotionComplexo.style.display = 'none';
      }

      // Toggle carousels: show simples container when simples active, complex when complexo active
      const simplesCarousel = document.querySelector('.carousel-container[data-carousel="simples"]');
      const complexoCarousel = document.querySelector('.carousel-container[data-carousel="complexo"]');
      if (simplesCarousel) simplesCarousel.style.display = (tabName === 'shorts-simples') ? '' : 'none';
      if (complexoCarousel) complexoCarousel.style.display = (tabName === 'shorts-complexo') ? '' : 'none';

      // trigger resize so hidden carousels recompute their sizes when shown
      window.dispatchEvent(new Event('resize'));
    });
  });
});

