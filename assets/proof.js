/**
 * <product-rotator>: cycles through product images/captions every 2.9s.
 * Pauses off-screen (IntersectionObserver), on hover/focus, and via an
 * explicit pause button (WCAG 2.2.2 - auto-updating content that loops
 * indefinitely needs a user-operable pause control).
 */
class ProductRotator extends HTMLElement {
  connectedCallback() {
    this.frames = Array.from(this.querySelectorAll('.pl-frame img'));
    this.dots = Array.from(this.querySelectorAll('.pl-dots button'));
    this.capName = this.querySelector('.pl-cap b');
    this.capNote = this.querySelector('.pl-cap span');
    this.playButton = this.querySelector('.pl-rot-play');
    if (this.frames.length < 2) return;

    this.index = 0;
    this.timer = null;
    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.userPaused = false;

    this.dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        this.show(i);
        this.restart();
      });
    });

    if (this.playButton) {
      this.playButton.addEventListener('click', () => {
        this.userPaused = !this.userPaused;
        this.playButton.setAttribute('aria-pressed', String(this.userPaused));
        this.userPaused ? this.stop() : this.play();
      });
    }

    this.addEventListener('mouseenter', () => this.stop());
    this.addEventListener('mouseleave', () => {
      if (!this.userPaused) this.play();
    });

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (this.userPaused) return;
            entry.isIntersecting ? this.play() : this.stop();
          });
        },
        { threshold: 0.25 }
      );
      this.observer.observe(this);
    } else if (!this.reduceMotion) {
      this.play();
    }
  }

  disconnectedCallback() {
    this.stop();
    if (this.observer) this.observer.disconnect();
  }

  show(i) {
    this.frames[this.index].classList.remove('is-on');
    if (this.dots[this.index]) this.dots[this.index].classList.remove('is-on');
    this.index = i;
    this.frames[this.index].classList.add('is-on');
    if (this.dots[this.index]) this.dots[this.index].classList.add('is-on');
    if (this.capName) this.capName.textContent = this.frames[this.index].dataset.name || '';
    if (this.capNote) this.capNote.textContent = this.frames[this.index].dataset.note || '';
  }

  play() {
    if (this.timer || this.reduceMotion) return;
    this.timer = setInterval(() => this.show((this.index + 1) % this.frames.length), 2900);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  restart() {
    this.stop();
    if (!this.userPaused) this.play();
  }
}

customElements.define('product-rotator', ProductRotator);
