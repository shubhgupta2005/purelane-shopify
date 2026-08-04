/**
 * <hero-carousel> cycles the hero's price slides (1 / 2 / 3 products) and
 * stays in sync with the theme editor: selecting a slide's block pauses
 * autoplay and jumps to it, deselecting resumes.
 */
if (!customElements.get('hero-carousel')) {
  customElements.define(
    'hero-carousel',
    class HeroCarousel extends HTMLElement {
      connectedCallback() {
        this.slides = Array.from(this.querySelectorAll('.pl-hslide'));
        this.dots = Array.from(this.querySelectorAll('.pl-hdots button'));
        this.playButton = this.querySelector('.pl-hplay');
        this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.index = 0;
        this.timer = null;
        this.userPaused = false;

        if (this.slides.length < 2) return;

        this.dots.forEach((dot, i) => {
          dot.addEventListener('click', () => {
            this.stop();
            this.goTo(i);
            this.play();
          });
        });

        if (this.playButton) {
          if (this.reduceMotion) {
            this.playButton.hidden = true;
          } else {
            this.playButton.addEventListener('click', () => {
              this.userPaused = !this.userPaused;
              if (this.userPaused) this.stop();
              else this.play();
            });
          }
        }

        this.addEventListener('mouseenter', () => this.stop());
        this.addEventListener('mouseleave', () => this.play());
        this.addEventListener('focusin', () => this.stop());
        this.addEventListener('focusout', () => this.play());

        this._onBlockSelect = (event) => {
          const slide = this.slides.find((s) => s.contains(event.target) || s === event.target);
          if (!slide) return;
          this.stop();
          this.goTo(this.slides.indexOf(slide));
        };
        this._onBlockDeselect = () => this.play();
        document.addEventListener('shopify:block:select', this._onBlockSelect);
        document.addEventListener('shopify:block:deselect', this._onBlockDeselect);

        if ('IntersectionObserver' in window) {
          this._io = new IntersectionObserver(
            (entries) => entries.forEach((entry) => (entry.isIntersecting ? this.play() : this.stop())),
            { threshold: 0.2 }
          );
          this._io.observe(this);
        } else {
          this.play();
        }
      }

      disconnectedCallback() {
        this.stop();
        if (this._io) this._io.disconnect();
        document.removeEventListener('shopify:block:select', this._onBlockSelect);
        document.removeEventListener('shopify:block:deselect', this._onBlockDeselect);
      }

      goTo(next) {
        this.index = (next + this.slides.length) % this.slides.length;
        this.slides.forEach((slide, i) => slide.classList.toggle('is-active', i === this.index));
        this.dots.forEach((dot, i) => dot.classList.toggle('is-active', i === this.index));
      }

      play() {
        if (this.userPaused || this.reduceMotion || this.slides.length < 2) return;
        if (!this.timer) this.timer = setInterval(() => this.goTo(this.index + 1), 3800);
        this.syncPlayButton();
      }

      stop() {
        if (this.timer) {
          clearInterval(this.timer);
          this.timer = null;
        }
        this.syncPlayButton();
      }

      syncPlayButton() {
        if (!this.playButton) return;
        const playing = Boolean(this.timer);
        this.playButton.classList.toggle('is-paused', !playing);
        this.playButton.setAttribute(
          'aria-label',
          playing ? this.playButton.dataset.pauseLabel : this.playButton.dataset.playLabel
        );
      }
    }
  );
}
