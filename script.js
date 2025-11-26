// script.js — simple animations and micro-interactions

// Micro-animation: center icon hover pulse
const centerIcon = document.querySelector('.center-icon');
if(centerIcon){
  centerIcon.addEventListener('mouseenter', () => {
    centerIcon.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.06)' },
      { transform: 'scale(1)' }
    ], { duration: 600, easing: 'ease-in-out' });
  });
}
