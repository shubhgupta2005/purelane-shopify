/**
 * Manual pause/play for the reviews marquee, so keyboard and touch users
 * (not just mouse-hover users) can stop the auto-scrolling content per
 * WCAG 2.2.2. Hover/focus-within pausing is handled entirely in CSS.
 */
document.querySelectorAll('.pl-revpause').forEach((button) => {
  const track = document.getElementById(button.dataset.track);
  if (!track) return;

  button.addEventListener('click', () => {
    const paused = track.classList.toggle('is-paused');
    button.classList.toggle('is-paused', paused);
    button.setAttribute('aria-label', paused ? button.dataset.playLabel : button.dataset.pauseLabel);
  });
});
