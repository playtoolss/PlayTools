(function () {
  'use strict';

  var games = Array.isArray(window.PLAYTOOLS_GAMES) ? window.PLAYTOOLS_GAMES : [];
  var grid = document.getElementById('gameGrid');
  var search = document.getElementById('gameSearch');
  var filters = document.querySelectorAll('[data-filter]');
  var resultsLabel = document.getElementById('resultsLabel');
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  var currentFilter = 'all';
  var FAVORITES_KEY = 'playtools:favorites:v2';

  function readFavorites() {
    try {
      var saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  }

  var favorites = readFavorites();

  function saveFavorites() {
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch (e) {}
  }

  function isFavorite(id) {
    return favorites.indexOf(id) !== -1;
  }

  function categoryLabel(game) {
    if (game.external) return 'APK';
    if (game.categories.indexOf('action') !== -1) return 'Экшен';
    if (game.categories.indexOf('logic') !== -1) return 'Логика';
    if (game.categories.indexOf('arcade') !== -1) return 'Аркада';
    return 'Мини-игра';
  }

  function cardMarkup(game, index) {
    var favorite = isFavorite(game.id);
    var target = game.external ? ' target="_blank" rel="noopener noreferrer"' : '';
    var cta = game.external ? 'Открыть APK ↗' : 'Играть →';
    return '' +
      '<article class="game-card" data-game-id="' + game.id + '" style="--card-index:' + index + '">' +
        '<div class="game-card__top">' +
          '<span class="game-card__eyebrow">' + categoryLabel(game) + '</span>' +
          '<button class="favorite-btn' + (favorite ? ' is-active' : '') + '" type="button" data-favorite="' + game.id + '" aria-label="' + (favorite ? 'Убрать из избранного' : 'Добавить в избранное') + '" aria-pressed="' + favorite + '">' + (favorite ? '♥' : '♡') + '</button>' +
        '</div>' +
        '<a class="game-card__link" href="' + game.link + '"' + target + '>' +
          '<div class="game-card__visual"><span aria-hidden="true">' + game.icon + '</span></div>' +
          '<div class="game-card__body">' +
            '<div class="game-card__title-row"><h3>' + game.title + '</h3><span class="game-card__tag">' + game.tag + '</span></div>' +
            '<p>' + game.description + '</p>' +
            '<span class="game-card__cta">' + cta + '</span>' +
          '</div>' +
        '</a>' +
      '</article>';
  }

  function visibleGames() {
    var q = (search ? search.value : '').trim().toLowerCase();
    return games.filter(function (game) {
      var matchesCategory = currentFilter === 'all' ||
        (currentFilter === 'favorites' ? isFavorite(game.id) : game.categories.indexOf(currentFilter) !== -1);
      var haystack = (game.title + ' ' + game.description + ' ' + game.tag).toLowerCase();
      return matchesCategory && (!q || haystack.indexOf(q) !== -1);
    });
  }

  function renderGames() {
    if (!grid) return;
    var list = visibleGames();
    grid.innerHTML = list.map(cardMarkup).join('');
    if (resultsLabel) {
      resultsLabel.textContent = list.length ? 'Показано: ' + list.length : 'Ничего не найдено';
    }
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state"><span>⌁</span><h3>Нет совпадений</h3><p>Попробуй другой запрос или категорию.</p></div>';
    }
  }

  function setFilter(next) {
    currentFilter = next;
    filters.forEach(function (button) {
      var active = button.getAttribute('data-filter') === next;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderGames();
  }

  filters.forEach(function (button) {
    button.addEventListener('click', function () { setFilter(button.getAttribute('data-filter')); });
  });

  if (search) search.addEventListener('input', renderGames);

  if (grid) {
    grid.addEventListener('click', function (event) {
      var button = event.target.closest('[data-favorite]');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      var id = Number(button.getAttribute('data-favorite'));
      if (isFavorite(id)) favorites = favorites.filter(function (favoriteId) { return favoriteId !== id; });
      else favorites.push(id);
      saveFavorites();
      renderGames();
    });
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var open = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.classList.toggle('is-open', open);
    });
    siteNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        siteNav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var reveal = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveal.forEach(function (el) { observer.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  renderGames();
})();
