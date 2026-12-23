(function () {
  function initCarousel(root, options) {
    var wrapper = root.querySelector('.swiper-wrapper');
    var slides = wrapper ? Array.prototype.slice.call(wrapper.querySelectorAll('.swiper-slide')) : [];
    if (!wrapper || slides.length < 2) return;

    var prevBtn = root.querySelector('.swiper-button-prev');
    var nextBtn = root.querySelector('.swiper-button-next');
    var pagination = root.querySelector('.swiper-pagination');
    var isRtl = document.documentElement.dir === 'rtl';
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var timer = null;
    var isVisible = false;
    var isPaused = false;
    var activeIndex = 0;

    function getStep() {
      if (slides.length >= 2) {
        var delta = Math.abs(slides[1].offsetLeft - slides[0].offsetLeft);
        if (delta > 0) return delta;
      }
      return slides[0].getBoundingClientRect().width || wrapper.clientWidth || 1;
    }

    function getMaxIndex() {
      var step = getStep();
      var maxScroll = Math.max(0, wrapper.scrollWidth - wrapper.clientWidth);
      return Math.max(0, Math.round(maxScroll / step));
    }

    function getCurrentIndex() {
      var step = getStep();
      var pos = Math.abs(wrapper.scrollLeft);
      var maxIdx = getMaxIndex();
      return Math.min(maxIdx, Math.max(0, Math.round(pos / step)));
    }

    function goTo(index) {
      var maxIdx = getMaxIndex();
      var target = index;
      if (target > maxIdx) target = 0;
      if (target < 0) target = maxIdx;
      var step = getStep();
      var left = target * step;
      wrapper.scrollTo({ left: isRtl ? -left : left, behavior: reducedMotion ? 'auto' : 'smooth' });
      activeIndex = target;
      updateDots();
    }

    var bullets = [];
    function buildDots() {
      if (!pagination) return;
      var count = getMaxIndex() + 1;
      if (bullets.length === count) {
        updateDots();
        return;
      }
      pagination.innerHTML = '';
      bullets = [];
      for (var i = 0; i < count; i++) {
        (function (idx) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'swiper-pagination-bullet';
          dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
          dot.addEventListener('click', function () { goTo(idx); });
          pagination.appendChild(dot);
          bullets.push(dot);
        })(i);
      }
      updateDots();
    }

    function updateDots() {
      for (var i = 0; i < bullets.length; i++) {
        bullets[i].classList.toggle('swiper-pagination-bullet-active', i === activeIndex);
      }
    }

    if (prevBtn) {
      prevBtn.setAttribute('role', 'button');
      prevBtn.setAttribute('tabindex', '0');
      prevBtn.setAttribute('aria-label', 'Previous');
      prevBtn.addEventListener('click', function () { goTo(getCurrentIndex() - 1); });
      prevBtn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(getCurrentIndex() - 1); }
      });
    }
    if (nextBtn) {
      nextBtn.setAttribute('role', 'button');
      nextBtn.setAttribute('tabindex', '0');
      nextBtn.setAttribute('aria-label', 'Next');
      nextBtn.addEventListener('click', function () { goTo(getCurrentIndex() + 1); });
      nextBtn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(getCurrentIndex() + 1); }
      });
    }

    var rafId = 0;
    wrapper.addEventListener('scroll', function () {
      if (rafId) return;
      rafId = requestAnimationFrame(function () {
        rafId = 0;
        var next = getCurrentIndex();
        if (next !== activeIndex) {
          activeIndex = next;
          updateDots();
        }
      });
    }, { passive: true });

    function startAutoplay() {
      if (timer || !options.autoplayDelay || reducedMotion || !isVisible || isPaused) return;
      timer = setInterval(function () {
        if (!document.hidden && isVisible && !isPaused) {
          goTo(getCurrentIndex() + 1);
        }
      }, options.autoplayDelay);
    }

    function stopAutoplay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    root.addEventListener('mouseenter', function () { isPaused = true; stopAutoplay(); });
    root.addEventListener('mouseleave', function () { isPaused = false; startAutoplay(); });
    root.addEventListener('focusin', function () { isPaused = true; stopAutoplay(); });
    root.addEventListener('focusout', function () { isPaused = false; startAutoplay(); });
    root.addEventListener('touchstart', function () { isPaused = true; stopAutoplay(); }, { passive: true });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        isVisible = entries.some(function (entry) { return entry.isIntersecting; });
        if (isVisible) startAutoplay();
        else stopAutoplay();
      }, { threshold: 0.25 });
      io.observe(root);
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildDots, 150);
    }, { passive: true });

    buildDots();
  }

  function init() {
    var teamCarousel = document.querySelector('.team-carousel');
    if (teamCarousel) {
      initCarousel(teamCarousel, { autoplayDelay: 4000 });
    }

    var patientCarousel = document.querySelector('.patient-carousel');
    if (patientCarousel) {
      initCarousel(patientCarousel, { autoplayDelay: 5000 });
    }

    var reviewCards = document.querySelectorAll('.review-card');
    if (reviewCards.length) {
      var expandable = [];
      reviewCards.forEach(function (card) {
        var element = card.querySelector('.review-card__text');
        var button = card.querySelector('.review-card__more');
        if (element && button && element.scrollHeight > element.clientHeight) {
          expandable.push({ element: element, button: button });
        }
      });
      expandable.forEach(function (item) {
        item.button.style.display = '';
        item.button.addEventListener('click', function () {
          var isExpanded = item.element.classList.toggle('expanded');
          item.button.textContent = isExpanded ? (item.button.dataset.less || 'Show less') : (item.button.dataset.more || 'Show more');
          item.button.setAttribute('aria-label', item.button.textContent);
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
