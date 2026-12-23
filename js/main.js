/* =========================================================
   战火英雄 · 前线突围 —— 主站交互
   只做几件小事：导航栏变色、定位到游戏、全屏、滚动出现动画。
   ========================================================= */
(() => {
  'use strict';

  const header = document.getElementById('siteHeader');
  const gameFrame = document.getElementById('gameFrame');
  const gameWindow = document.querySelector('.terminal-window');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const fullscreenLabel = fullscreenBtn ? fullscreenBtn.querySelector('.tool-label') : null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1. 页面向下滚动后，给顶部导航加一层深色底 */
  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* 2. 点「立即开战 / 开始作战」时，直接滚到游戏窗口，并把键盘焦点交给它 */
  if (gameWindow && gameFrame) {
    document.querySelectorAll('[data-enter-game]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        gameWindow.scrollIntoView({
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
          block: 'start'
        });
        window.setTimeout(
          () => gameFrame.focus({ preventScroll: true }),
          reduceMotion.matches ? 50 : 750
        );
      });
    });
  }

  /* 3. 全屏作战：直接让游戏 iframe 全屏，按 Esc 退出 */
  if (fullscreenBtn) {
    const syncFullscreen = () => {
      const active = document.fullscreenElement === gameFrame;
      fullscreenLabel.textContent = active ? '退出全屏' : '全屏作战';
      fullscreenBtn.setAttribute('aria-pressed', String(active));
    };

    fullscreenBtn.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === gameFrame) {
          await document.exitFullscreen();
        } else if (gameFrame.requestFullscreen) {
          await gameFrame.requestFullscreen();
        } else {
          window.open('game/index.html', '_blank', 'noopener');
        }
      } catch (error) {
        /* 个别浏览器不允许 iframe 全屏时，退而求其次：在新窗口打开游戏 */
        window.open('game/index.html', '_blank', 'noopener');
      }
    });

    document.addEventListener('fullscreenchange', syncFullscreen);
    syncFullscreen();
  }

  /* 4. 元素进入视口时播放一次出现动画（配合 CSS 里的 .reveal） */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* 5. 页脚年份自动更新 */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
