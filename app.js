(function () {
  'use strict';

  // 复制按钮：[data-copy] 的值写入剪贴板，按钮文字短暂变成「已复制」
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      area.remove();
      if (ok) resolve();
      else reject(new Error('copy failed'));
    });
  }

  function bindCopy(button) {
    var original = button.textContent;
    var timer = 0;
    button.addEventListener('click', function () {
      copyText(button.getAttribute('data-copy')).then(
        function () {
          button.textContent = '已复制';
          button.setAttribute('data-state', 'copied');
        },
        function () {
          button.textContent = '复制失败，请手动选择';
          button.setAttribute('data-state', 'failed');
        }
      ).then(function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          button.textContent = original;
          button.removeAttribute('data-state');
        }, 1600);
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), bindCopy);

  // 首屏演示视频：只在未开启减弱动态效果时自动播放，被拦截时保留封面
  var heroVideo = document.getElementById('hero-video');
  if (heroVideo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroVideo.muted = true;
    var heroPlay = heroVideo.play();
    if (heroPlay && heroPlay.catch) heroPlay.catch(function () {});
  }

  // 试听曲目表
  var video = document.getElementById('demo-video');
  var stage = document.getElementById('demo-stage');
  if (!video || !stage) return;

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.track'));
  var noEl = document.getElementById('demo-no');
  var titleEl = document.getElementById('demo-title');
  var metaEl = document.getElementById('demo-meta');
  var total = String(tabs.length).padStart(2, '0');
  var current = 0;

  function select(index, autoplay) {
    var tab = tabs[index];
    var sameTrack = current === index && video.getAttribute('src') === tab.getAttribute('data-src');
    current = index;

    tabs.forEach(function (item, i) {
      item.setAttribute('aria-selected', i === index ? 'true' : 'false');
      item.tabIndex = i === index ? 0 : -1;
    });

    stage.setAttribute('data-orient', tab.getAttribute('data-orient'));
    stage.setAttribute('aria-labelledby', tab.id);
    noEl.textContent = 'TRACK ' + tab.getAttribute('data-no') + ' / ' + total;
    titleEl.textContent = tab.getAttribute('data-title');
    metaEl.textContent = tab.getAttribute('data-meta');

    if (!sameTrack) {
      video.setAttribute('poster', tab.getAttribute('data-poster'));
      video.setAttribute('src', tab.getAttribute('data-src'));
      video.load();
    } else if (autoplay) {
      video.currentTime = 0;
    }

    if (autoplay) {
      var playing = video.play();
      if (playing && playing.catch) playing.catch(function () {});
    }
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      select(i, true);
    });
    tab.addEventListener('keydown', function (event) {
      var next = -1;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      select(next, true);
    });
  });

  video.addEventListener('ended', function () {
    if (current < tabs.length - 1) select(current + 1, true);
  });
})();
