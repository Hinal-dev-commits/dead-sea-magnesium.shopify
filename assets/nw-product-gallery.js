(function () {
  // time (in milliseconds) each image stays on screen
  var delay = 3000;

  function initNwProductGallery(gallery) {
    // do not start twice
    if (gallery.dataset.nwReady) return;

    var viewer = gallery.querySelector('.nw-product-gallery__viewer');
    if (!viewer || typeof Swiper === 'undefined') return;
    gallery.dataset.nwReady = 'true';

    var hasDots = gallery.querySelector('.nw-product-gallery__dots');

    // 1. Start Swiper
    var swiper = new Swiper(viewer, {
      slidesPerView: 1,
      speed: 500,
      rewind: true, // after the last image, go back to the first
      autoplay: {
        delay: delay,
        disableOnInteraction: false,
      },
      pagination: hasDots
        ? {
            el: '.nw-product-gallery__dots',
            clickable: true,
            bulletClass: 'nw-product-gallery__dot',
            bulletActiveClass: 'nw-product-gallery__dot--active',
            modifierClass: 'nw-product-gallery__dots--',
            // every dot gets a small "fill" inside it
            renderBullet: function (index, className) {
              return '<span class="' + className + '"><span class="nw-product-gallery__fill"></span></span>';
            },
          }
        : false,
      on: {
        // runs again and again while waiting for the next slide
        // percentage goes from 1 down to 0, so fill goes from 0% to 100%
        autoplayTimeLeft: function (s, timeLeft, percentage) {
          var fill = gallery.querySelector('.nw-product-gallery__dot--active .nw-product-gallery__fill');
          if (fill) fill.style.width = (1 - percentage) * 100 + '%';
        },
        // new slide: empty all the fills
        slideChange: function () {
          gallery.querySelectorAll('.nw-product-gallery__fill').forEach(function (fill) {
            fill.style.width = '0%';
          });
        },
      },
    });

    // 2. Pause / play button
    var pauseButton = gallery.querySelector('.nw-product-gallery__pause');
    if (pauseButton) {
      pauseButton.addEventListener('click', function () {
        var isPaused = pauseButton.classList.toggle('is-paused');

        if (isPaused) {
          swiper.autoplay.stop();
          pauseButton.setAttribute('aria-label', pauseButton.dataset.playLabel);
        } else {
          swiper.autoplay.start();
          pauseButton.setAttribute('aria-label', pauseButton.dataset.pauseLabel);
        }
      });
    }

    // 3. Variant change: Dawn moves the variant image to the first place,
    //    so we refresh Swiper and show the first slide
    var sectionId = gallery.id.replace('MediaGallery-', '');

    if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
      subscribe(PUB_SUB_EVENTS.variantChange, function (event) {
        if (event.data.sectionId !== sectionId) return;
        if (!event.data.variant || !event.data.variant.featured_media) return;

        swiper.update();
        swiper.slideTo(0, 0);
      });
    }
  }

  function initAll() {
    document.querySelectorAll('.nw-product-gallery').forEach(initNwProductGallery);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  // theme editor: start again when the section is reloaded
  document.addEventListener('shopify:section:load', initAll);
})();
