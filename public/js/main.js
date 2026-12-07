(function () {
  'use strict'

  var root = document.documentElement
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ---------- Theme ---------- */

  var themeButtons = document.querySelectorAll('.theme-toggle')
  var themeMeta = document.querySelector('meta[name="theme-color"]')

  function syncThemeButton() {
    var dark = root.dataset.theme === 'dark'
    themeButtons.forEach(function (btn) {
      btn.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式')
      btn.setAttribute('aria-pressed', String(dark))
    })
    if (themeMeta) {
      themeMeta.setAttribute('content', dark ? '#101216' : '#f7f5f0')
    }
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark'
      root.dataset.theme = next
      try {
        localStorage.setItem('theme', next)
      } catch (e) {
        /* storage unavailable */
      }
      syncThemeButton()
    })
  })

  syncThemeButton()

  /* ---------- Header on scroll ---------- */

  var header = document.getElementById('site-header')

  function onHeaderScroll() {
    if (!header) return
    header.classList.toggle('is-scrolled', window.scrollY > 12)
  }

  onHeaderScroll()

  /* ---------- Mobile menu ---------- */

  var menuToggle = document.querySelector('.menu-toggle')
  var mobileMenu = document.getElementById('mobile-menu')

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return
    menuToggle.setAttribute('aria-expanded', String(open))
    menuToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单')
    mobileMenu.setAttribute('aria-hidden', String(!open))
    mobileMenu.classList.toggle('is-open', open)
    document.body.classList.toggle('no-scroll', open)

    if (open) {
      var firstLink = mobileMenu.querySelector('a')
      if (firstLink) firstLink.focus({ preventScroll: true })
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true')
    })

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false)
      })
    })

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenu(false)
        menuToggle.focus()
      }
    })

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && mobileMenu.classList.contains('is-open')) {
        setMenu(false)
      }
    })
  }

  /* ---------- Reveal on scroll ---------- */

  var revealItems = document.querySelectorAll('[data-reveal]')

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible')
    })
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -10% 0px' }
    )

    revealItems.forEach(function (el) {
      revealObserver.observe(el)
    })
  }

  /* ---------- Nav scroll spy ---------- */

  var navLinks = document.querySelectorAll('[data-nav]')
  var navSections = document.querySelectorAll('[data-nav-section]')

  if (navLinks.length && navSections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return
          var name = entry.target.getAttribute('data-nav-section')
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('data-nav') === name)
          })
        })
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    )

    navSections.forEach(function (section) {
      spy.observe(section)
    })
  }

  /* ---------- Works track ---------- */

  var track = document.getElementById('works-track')

  if (track) {
    var cards = track.querySelectorAll('.work-card')
    var currentEl = document.getElementById('works-current')
    var progressEl = document.getElementById('works-progress')
    var ticking = false

    function trackGap() {
      var styles = window.getComputedStyle(track)
      return parseFloat(styles.columnGap || styles.gap) || 0
    }

    function updateWorks() {
      ticking = false
      var max = track.scrollWidth - track.clientWidth
      var ratio = max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0

      if (progressEl) {
        progressEl.style.transform = 'scaleX(' + (0.08 + ratio * 0.92).toFixed(4) + ')'
      }

      if (cards.length && currentEl) {
        var step = cards[0].offsetWidth + trackGap()
        var index = step > 0 ? Math.round(track.scrollLeft / step) : 0
        index = Math.min(cards.length - 1, Math.max(0, index))
        currentEl.textContent = String(index + 1).padStart(2, '0')
      }
    }

    function requestWorksUpdate() {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(updateWorks)
    }

    track.addEventListener('scroll', requestWorksUpdate, { passive: true })
    window.addEventListener('resize', requestWorksUpdate)
    updateWorks()

    var isDown = false
    var startX = 0
    var startScroll = 0

    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      isDown = true
      startX = e.clientX
      startScroll = track.scrollLeft
      track.classList.add('is-dragging')
      track.setPointerCapture(e.pointerId)
    })

    track.addEventListener('pointermove', function (e) {
      if (!isDown) return
      track.scrollLeft = startScroll - (e.clientX - startX)
    })

    function endDrag(e) {
      if (!isDown) return
      isDown = false
      track.classList.remove('is-dragging')
      if (e.pointerId !== undefined && track.hasPointerCapture(e.pointerId)) {
        track.releasePointerCapture(e.pointerId)
      }
    }

    track.addEventListener('pointerup', endDrag)
    track.addEventListener('pointercancel', endDrag)
    track.addEventListener('mouseleave', function () {
      if (isDown) {
        isDown = false
        track.classList.remove('is-dragging')
      }
    })

    track.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      var step = cards[0].offsetWidth + trackGap()
      track.scrollBy({
        left: e.key === 'ArrowRight' ? step : -step,
        behavior: reduceMotion ? 'auto' : 'smooth'
      })
    })
  }

  /* ---------- Seamless marquee ---------- */

  if (!reduceMotion) {
    var marqueeTracks = document.querySelectorAll('.marquee-track')

    function fitMarquee(track) {
      var group = track.querySelector('.marquee-group')
      var container = track.parentElement
      if (!group || !container) return

      if (!track.dataset.baseDuration) {
        var dur = parseFloat(window.getComputedStyle(track).animationDuration)
        track.dataset.baseDuration = String(dur || 42)
      }
      var baseDuration = parseFloat(track.dataset.baseDuration)

      var groupWidth = group.getBoundingClientRect().width
      var containerWidth = container.clientWidth
      if (groupWidth <= 0 || containerWidth <= 0) return

      // translateX(-50%) 无缝循环要求「半条轨道」至少和视口一样宽
      var needed = Math.ceil((containerWidth * 2) / groupWidth)
      if (needed < 2) needed = 2
      if (needed % 2) needed += 1

      var count = track.children.length
      while (count < needed) {
        track.appendChild(group.cloneNode(true))
        count += 1
      }

      track.style.animationDuration = baseDuration * (count / 2) + 's'
    }

    function fitAllMarquees() {
      marqueeTracks.forEach(fitMarquee)
    }

    fitAllMarquees()

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        fitAllMarquees()
      }).catch(function () {})
    }

    var marqueeTimer
    window.addEventListener('resize', function () {
      window.clearTimeout(marqueeTimer)
      marqueeTimer = window.setTimeout(fitAllMarquees, 200)
    })
  }

  /* ---------- Reading progress ---------- */

  var readingBar = document.querySelector('.reading-progress')

  function updateReadingProgress() {
    if (!readingBar) return
    var max = document.documentElement.scrollHeight - window.innerHeight
    var ratio = max > 0 ? window.scrollY / max : 0
    readingBar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, ratio)).toFixed(4) + ')'
  }

  /* ---------- Scroll listener ---------- */

  var scrollTicking = false

  window.addEventListener(
    'scroll',
    function () {
      if (scrollTicking) return
      scrollTicking = true
      window.requestAnimationFrame(function () {
        onHeaderScroll()
        updateReadingProgress()
        scrollTicking = false
      })
    },
    { passive: true }
  )

  updateReadingProgress()
})()
