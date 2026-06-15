/* ============================================================
   SENSUS — Клиентская валидация и маска телефона
   ============================================================ */

(function () {
  'use strict';

  /**
   * Применяет маску телефона к полю ввода.
   * Формат: +7 (XXX) XXX-XX-XX
   */
  function applyPhoneMask(input) {
    input.addEventListener('input', function () {
      let value = input.value.replace(/\D/g, '');

      if (value.startsWith('8')) {
        value = '7' + value.slice(1);
      }

      if (value.length > 0 && !value.startsWith('7')) {
        value = '7' + value;
      }

      value = value.slice(0, 11);

      let formatted = '+7';
      if (value.length > 1) {
        formatted += ' (' + value.slice(1, 4);
      }
      if (value.length >= 4) {
        formatted += ') ' + value.slice(4, 7);
      }
      if (value.length >= 7) {
        formatted += '-' + value.slice(7, 9);
      }
      if (value.length >= 9) {
        formatted += '-' + value.slice(9, 11);
      }

      input.value = formatted;
    });

    input.addEventListener('paste', function (e) {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text');
      input.value = '';
      document.execCommand('insertText', false, pasted);
    });

    input.addEventListener('keydown', function (e) {
      const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'];
      if (allowedKeys.includes(e.key)) return;
      if ((e.ctrlKey || e.metaKey) && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) return;
      if (!/\d/.test(e.key)) {
        e.preventDefault();
      }
    });
  }

  function showFieldError(input, message) {
    clearFieldError(input);
    if (!message) return;
    const errorEl = document.createElement('span');
    errorEl.className = 'field-error visible';
    errorEl.textContent = message;
    input.classList.add('input-error');
    input.parentNode.appendChild(errorEl);
  }

  function clearFieldError(input) {
    input.classList.remove('input-error');
    const parent = input.parentNode;
    const existing = parent.querySelector('.field-error');
    if (existing) existing.remove();
  }

  function clearAllErrors(form) {
    form.querySelectorAll('.field-input').forEach(function (input) {
      clearFieldError(input);
    });
  }

  function validatePhone(value) {
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 11) return 'Введите номер телефона полностью (11 цифр).';
    if (!digits.startsWith('7')) return 'Номер должен начинаться с +7.';
    return null;
  }

  function validatePassword(value) {
    if (value.length < 6) return 'Пароль должен содержать минимум 6 символов.';
    return null;
  }

  function validateName(value) {
    const trimmed = value.trim();
    if (!trimmed) return 'Имя не может быть пустым.';
    if (trimmed.length < 2) return 'Имя должно содержать минимум 2 символа.';
    return null;
  }

  // --- Инициализация масок ---
  document.addEventListener('DOMContentLoaded', function () {
    const phoneInputs = document.querySelectorAll('input[type="tel"][id="phone"]');
    phoneInputs.forEach(function (input) { applyPhoneMask(input); });

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        clearAllErrors(loginForm);
        const phoneInput = loginForm.querySelector('#phone');
        const passwordInput = loginForm.querySelector('#password');
        const phoneErr = validatePhone(phoneInput.value);
        const passwordErr = validatePassword(passwordInput.value);
        if (phoneErr) { showFieldError(phoneInput, phoneErr); e.preventDefault(); }
        if (passwordErr) { showFieldError(passwordInput, passwordErr); e.preventDefault(); }
      });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
      registerForm.addEventListener('submit', function (e) {
        clearAllErrors(registerForm);
        const nameInput = registerForm.querySelector('#name');
        const phoneInput = registerForm.querySelector('#phone');
        const passwordInput = registerForm.querySelector('#password');
        const confirmInput = registerForm.querySelector('#confirm_password');
        const nameErr = validateName(nameInput.value);
        const phoneErr = validatePhone(phoneInput.value);
        const passwordErr = validatePassword(passwordInput.value);
        let hasError = false;
        if (nameErr) { showFieldError(nameInput, nameErr); hasError = true; }
        if (phoneErr) { showFieldError(phoneInput, phoneErr); hasError = true; }
        if (passwordErr) { showFieldError(passwordInput, passwordErr); hasError = true; }
        if (!passwordErr && passwordInput.value !== confirmInput.value) {
          showFieldError(confirmInput, 'Пароли не совпадают.');
          hasError = true;
        }
        if (hasError) e.preventDefault();
      });
    }
  });

  // --- Онбординг ---
  var onboardingForm1 = document.getElementById('onboardingForm1');
  if (onboardingForm1) {
    var checkboxes = onboardingForm1.querySelectorAll('.onboarding-checkbox');
    var nextBtn = document.getElementById('step1NextBtn');
    function updateNextBtn() {
      var anyChecked = false;
      checkboxes.forEach(function (cb) { if (cb.checked) anyChecked = true; });
      if (nextBtn) nextBtn.disabled = !anyChecked;
    }
    checkboxes.forEach(function (cb) { cb.addEventListener('change', updateNextBtn); });
    updateNextBtn();
  }

  var onboardingForm2 = document.getElementById('onboardingForm2');
  if (onboardingForm2) {
    onboardingForm2.querySelectorAll('.onboarding-radio').forEach(function (radio) {
      radio.addEventListener('change', function () { onboardingForm2.submit(); });
    });
  }

  var onboardingForm3 = document.getElementById('onboardingForm3');
  if (onboardingForm3) {
    onboardingForm3.querySelectorAll('.onboarding-radio').forEach(function (radio) {
      radio.addEventListener('change', function () { onboardingForm3.submit(); });
    });
  }

  // ============================================================
  //   Аудио-плеер (саундбар)
  // ============================================================

  var audioPlayer = document.getElementById('audioPlayer');
  var audioEl = document.getElementById('playerAudio');
  var playerTitle = document.getElementById('playerTitle');
  var playerDuration = document.getElementById('playerDuration');
  var playerPlayBtn = document.getElementById('playerPlay');
  var playerProgress = document.getElementById('playerProgress');
  var playerFavBtn = document.getElementById('playerFav');
  var playerCurrentTimeDisplay = document.getElementById('playerCurrentTimeDisplay');
  var playerTotalTimeDisplay = document.getElementById('playerTotalTimeDisplay');
  var playerInfoClick = document.getElementById('playerInfoClick');

  var trackQueue = [];
  var currentTrackIndex = -1;
  var isPlaying = false;
  var currentTrackId = null;

  function loadPlayerState() {
    var saved = sessionStorage.getItem('meditation_player_v2');
    if (saved) {
      try {
        var state = JSON.parse(saved);
        trackQueue = state.trackQueue || [];
        currentTrackIndex = state.currentTrackIndex;
        currentTrackId = state.currentTrackId;
        if (trackQueue.length > 0 && typeof currentTrackIndex === 'number' && currentTrackIndex >= 0) {
          showPlayer(true);
          loadTrack(currentTrackIndex, false);
        }
      } catch (e) { resetPlayerState(); }
    }
  }

  function savePlayerState() {
    var state = {
      trackQueue: trackQueue,
      currentTrackIndex: currentTrackIndex,
      currentTrackId: currentTrackId
    };
    sessionStorage.setItem('meditation_player_v2', JSON.stringify(state));
  }

  function resetPlayerState() {
    trackQueue = [];
    currentTrackIndex = -1;
    currentTrackId = null;
    isPlaying = false;
    sessionStorage.removeItem('meditation_player_v2');
    if (audioEl) { audioEl.pause(); audioEl.src = ''; }
    showPlayer(false);
  }

  function showPlayer(visible) {
    if (audioPlayer) audioPlayer.style.display = visible ? 'flex' : 'none';
  }

  function formatTime(seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function loadTrack(index, autoPlay) {
    if (index < 0 || index >= trackQueue.length) return;
    currentTrackIndex = index;
    var track = trackQueue[index];
    currentTrackId = track.id;

    if (playerTitle) playerTitle.textContent = track.title;
    if (playerDuration) playerDuration.textContent = track.title;
    if (playerTotalTimeDisplay) playerTotalTimeDisplay.textContent = formatTime(track.duration);
    if (playerProgress) playerProgress.value = 0;
    if (playerCurrentTimeDisplay) playerCurrentTimeDisplay.textContent = '00:00';

    if (audioEl) {
      audioEl.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      audioEl.load();
      if (autoPlay) {
        audioEl.play().then(function () { isPlaying = true; updatePlayBtn(); }).catch(function () {});
      }
    }

    savePlayerState();
    updatePlayBtn();
    updateFavBtn();
  }

  function updatePlayBtn() {
    if (!playerPlayBtn) return;
    playerPlayBtn.textContent = isPlaying ? '⏸' : '▶';
  }

  function updateFavBtn() {
    if (!playerFavBtn || !currentTrackId) return;
    // Всегда показываем неактивное сердечко; статус обновляется при клике
    playerFavBtn.classList.remove('fav-active');
    playerFavBtn.textContent = '🤍';
  }

  function togglePlay() {
    if (!audioEl || currentTrackIndex < 0) return;
    if (isPlaying) {
      audioEl.pause();
      isPlaying = false;
    } else {
      audioEl.play().then(function () { isPlaying = true; }).catch(function () { isPlaying = false; });
    }
    updatePlayBtn();
  }

  function playNext() {
    if (currentTrackIndex < trackQueue.length - 1) {
      loadTrack(currentTrackIndex + 1, isPlaying);
    }
  }

  function playPrev() {
    if (currentTrackIndex > 0) {
      loadTrack(currentTrackIndex - 1, isPlaying);
    }
  }

  // Обработчики саундбара
  if (playerPlayBtn) {
    playerPlayBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      togglePlay();
    });
  }
  if (playerFavBtn) {
    playerFavBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!currentTrackId) return;
      var self = this;
      fetch('/api/toggle-favorite/' + encodeURIComponent(currentTrackId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.status === 'ok') {
          if (data.action === 'added') {
            self.classList.add('fav-active');
            self.textContent = '❤️';
          } else {
            self.classList.remove('fav-active');
            self.textContent = '🤍';
          }
        }
      });
    });
  }
  if (playerProgress) {
    playerProgress.addEventListener('input', function (e) {
      e.stopPropagation();
      if (audioEl && audioEl.duration) {
        audioEl.currentTime = (playerProgress.value / 100) * audioEl.duration;
      }
    });
  }
  if (playerInfoClick && audioPlayer) {
    playerInfoClick.addEventListener('click', function (e) {
      e.stopPropagation();
      if (currentTrackId) {
        window.location.href = '/meditation/' + encodeURIComponent(currentTrackId);
      }
    });
    audioPlayer.addEventListener('click', function () {
      if (currentTrackId) {
        window.location.href = '/meditation/' + encodeURIComponent(currentTrackId);
      }
    });
  }

  if (audioEl) {
    audioEl.addEventListener('timeupdate', function () {
      if (audioEl.duration && playerProgress) {
        playerProgress.value = (audioEl.currentTime / audioEl.duration) * 100;
        if (playerCurrentTimeDisplay) {
          playerCurrentTimeDisplay.textContent = formatTime(Math.floor(audioEl.currentTime));
        }
      }
      sessionStorage.setItem('meditation_player_currentTime', audioEl.currentTime);
    });
    audioEl.addEventListener('ended', function () {
      isPlaying = false;
      updatePlayBtn();
      playNext();
    });
    audioEl.addEventListener('play', function () { isPlaying = true; updatePlayBtn(); });
    audioEl.addEventListener('pause', function () { isPlaying = false; updatePlayBtn(); });
  }

  // --- Обработчики кнопок Play в списке медитаций ---
  function attachPlayHandlers() {
    var playBtns = document.querySelectorAll('.track-play-btn');
    playBtns.forEach(function (btn) {
      var clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);
      clone.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = this.getAttribute('data-id');
        var title = this.getAttribute('data-title');
        var duration = parseInt(this.getAttribute('data-duration'), 10) || 0;

        trackQueue = [{ id: id, title: title, duration: duration }];
        loadTrack(0, true);
        showPlayer(true);
      });
    });
  }

  // --- Обработчики Избранного ---
  function attachFavHandlers() {
    var favBtns = document.querySelectorAll('.fav-btn');
    favBtns.forEach(function (btn) {
      var clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);
      clone.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = this.getAttribute('data-id');
        var self = this;
        fetch('/api/toggle-favorite/' + encodeURIComponent(id), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.status === 'ok') {
            if (data.action === 'added') {
              self.classList.add('fav-active');
              self.innerHTML = '❤️';
            } else {
              self.classList.remove('fav-active');
              self.innerHTML = '🤍';
            }
            var largeBtn = document.querySelector('.fav-btn-large[data-id="' + id + '"]');
            if (largeBtn) {
              if (data.action === 'added') {
                largeBtn.classList.add('fav-active');
                largeBtn.innerHTML = '❤️ В избранном';
              } else {
                largeBtn.classList.remove('fav-active');
                largeBtn.innerHTML = '🤍 Добавить в избранное';
              }
            }
            if (data.action === 'removed' && window.location.pathname === '/favorites') {
              location.reload();
            }
            // Обновить fav на детальном экране
            var detailFav = document.getElementById('favBtnDetail');
            if (detailFav && detailFav.getAttribute('data-id') === id) {
              if (data.action === 'added') {
                detailFav.classList.add('fav-active');
                detailFav.innerHTML = '❤️';
              } else {
                detailFav.classList.remove('fav-active');
                detailFav.innerHTML = '🤍';
              }
            }
          }
        });
      });
    });
  }

  // --- Обработчики кнопок «+» (плейлист) ---
  function attachPlaylistHandlers() {
    var btns = document.querySelectorAll('.track-playlist-btn');
    btns.forEach(function (btn) {
      var clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);
      clone.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = this.getAttribute('data-id');
        // Находим данные медитации в DOM
        var row = this.closest('.meditation-track-row');
        var titleEl = row ? row.querySelector('.track-title') : null;
        var durEl = row ? row.querySelector('.track-duration') : null;
        var playBtn = row ? row.querySelector('.track-play-btn') : null;
        var title = titleEl ? titleEl.textContent : '';
        var duration = playBtn ? parseInt(playBtn.getAttribute('data-duration'), 10) || 0 : 0;

        // Добавляем в очередь
        if (!trackQueue.some(function (t) { return t.id === id; })) {
          trackQueue.push({ id: id, title: title, duration: duration });
          savePlayerState();
        }

        // Визуальный фидбек
        this.textContent = '✓';
        this.style.color = '#4318ff';
        setTimeout(function () {
          if (clone) { clone.textContent = '+'; clone.style.color = ''; }
        }, 1000);
      });
    });
  }

  // --- Инициализация ---
  document.addEventListener('DOMContentLoaded', function () {
    loadPlayerState();
    attachPlayHandlers();
    attachFavHandlers();
    attachPlaylistHandlers();
    initDetailPlayer();
    initFavMenuHandlers();
  });

  // ============================================================
  //   Выпадающее меню в избранном
  // ============================================================

  function initFavMenuHandlers() {
    // Открытие/закрытие меню по кнопке ☰
    var menuBtns = document.querySelectorAll('.track-menu-btn');
    menuBtns.forEach(function (btn) {
      var clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);
      clone.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var wrapper = this.closest('.fav-menu-wrapper');
        if (!wrapper) return;
        var dropdown = wrapper.querySelector('.fav-dropdown');
        if (!dropdown) return;
        // Закрыть все другие
        document.querySelectorAll('.fav-dropdown.show').forEach(function (d) {
          if (d !== dropdown) d.classList.remove('show');
        });
        dropdown.classList.toggle('show');
      });
    });

    // Кнопка «Удалить из избранного»
    var removeBtns = document.querySelectorAll('.fav-dropdown-item[data-action="remove-fav"]');
    removeBtns.forEach(function (btn) {
      var clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);
      clone.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = this.getAttribute('data-id');
        var self = this;
        fetch('/api/toggle-favorite/' + encodeURIComponent(id), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.status === 'ok' && data.action === 'removed') {
            // Удалить строку из DOM
            var row = self.closest('.meditation-track-row');
            if (row) {
              row.style.transition = 'opacity 0.3s';
              row.style.opacity = '0';
              setTimeout(function () {
                row.remove();
                // Если список пуст — показать empty state
                var list = document.querySelector('.meditations-list-full');
                if (list && list.querySelectorAll('.meditation-track-row').length === 0) {
                  location.reload();
                }
              }, 300);
            }
            // Синхронизировать сердечки на других страницах
            syncFavState(id, false);
          }
        });
      });
    });

    // Закрытие меню при клике вне
    document.addEventListener('click', function () {
      document.querySelectorAll('.fav-dropdown.show').forEach(function (d) {
        d.classList.remove('show');
      });
    });
  }

  /**
   * Синхронизирует состояние сердечка во всех видимых элементах.
   */
  function syncFavState(id, isFav) {
    // На детальном экране
    var detailFav = document.getElementById('favBtnDetail');
    if (detailFav && detailFav.getAttribute('data-id') === id) {
      if (isFav) {
        detailFav.classList.add('fav-active');
        detailFav.innerHTML = '❤️';
      } else {
        detailFav.classList.remove('fav-active');
        detailFav.innerHTML = '🤍';
      }
    }
    // В списках медитаций
    document.querySelectorAll('.fav-btn[data-id="' + id + '"]').forEach(function (btn) {
      if (isFav) {
        btn.classList.add('fav-active');
        btn.innerHTML = '❤️';
      } else {
        btn.classList.remove('fav-active');
        btn.innerHTML = '🤍';
      }
    });
    // В саундбаре
    if (playerFavBtn && currentTrackId === id) {
      if (isFav) {
        playerFavBtn.classList.add('fav-active');
        playerFavBtn.textContent = '❤️';
      } else {
        playerFavBtn.classList.remove('fav-active');
        playerFavBtn.textContent = '🤍';
      }
    }
  }

  // ============================================================
  //   Детальный плеер (страница meditation.html)
  // ============================================================

  var detailPlaylist = [];
  var detailCurrentIndex = -1;
  var isDetailPlaying = false;

  function initDetailPlayer() {
    var playBtn = document.getElementById('playerPlayDetail');
    var prevBtn = document.getElementById('playerPrevDetail');
    var nextBtn = document.getElementById('playerNextDetail');
    var progressBar = document.getElementById('playerProgressDetail');
    var currentTimeEl = document.getElementById('playerCurrentTime');
    var favBtn = document.getElementById('favBtnDetail');

    if (!playBtn) return;

    var playlistEl = document.getElementById('playlistData');
    if (playlistEl) {
      try { detailPlaylist = JSON.parse(playlistEl.textContent); } catch (e) { detailPlaylist = []; }
    }

    var currentId = window.CURRENT_MEDITATION_ID;
    for (var i = 0; i < detailPlaylist.length; i++) {
      if (detailPlaylist[i].id === currentId) { detailCurrentIndex = i; break; }
    }

    isDetailPlaying = tryRestoreDetailState();

    if (isDetailPlaying && audioEl && audioEl.src && audioEl.duration) {
      var savedTime = sessionStorage.getItem('meditation_player_currentTime');
      if (savedTime) audioEl.currentTime = parseFloat(savedTime);
    }

    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (isDetailPlaying) {
          audioEl.pause();
        } else {
          if (!audioEl.src || audioEl.src.indexOf('base64') < 0) {
            loadDetailTrack(detailCurrentIndex);
          }
          audioEl.play().then(function () { isDetailPlaying = true; updateDetailPlayBtn(); })
            .catch(function () { isDetailPlaying = false; updateDetailPlayBtn(); });
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (detailCurrentIndex > 0) {
          saveDetailState(detailPlaylist[detailCurrentIndex - 1].id);
          var nextUrl = '/meditation/' + encodeURIComponent(detailPlaylist[detailCurrentIndex - 1].id);
          if (window.SOURCE_PARAM) nextUrl += '?source=' + window.SOURCE_PARAM;
          window.location.href = nextUrl;
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (detailCurrentIndex < detailPlaylist.length - 1) {
          saveDetailState(detailPlaylist[detailCurrentIndex + 1].id);
          var nextUrl = '/meditation/' + encodeURIComponent(detailPlaylist[detailCurrentIndex + 1].id);
          if (window.SOURCE_PARAM) nextUrl += '?source=' + window.SOURCE_PARAM;
          window.location.href = nextUrl;
        }
      });
    }

    if (progressBar) {
      progressBar.addEventListener('input', function () {
        if (audioEl && audioEl.duration) {
          audioEl.currentTime = (progressBar.value / 100) * audioEl.duration;
          updateDetailCurrentTime();
        }
      });
    }

    if (favBtn) {
      favBtn.addEventListener('click', function () {
        var id = this.getAttribute('data-id');
        var self = this;
        fetch('/api/toggle-favorite/' + encodeURIComponent(id), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.status === 'ok') {
            if (data.action === 'added') {
              self.classList.add('fav-active');
              self.innerHTML = '❤️';
            } else {
              self.classList.remove('fav-active');
              self.innerHTML = '🤍';
            }
          }
        });
      });
    }

    // Кнопка «+» на детальном экране
    var plusBtn = document.getElementById('plusBtnDetail');
    if (plusBtn) {
      plusBtn.addEventListener('click', function () {
        var id = this.getAttribute('data-id');
        var track = detailPlaylist[detailCurrentIndex];
        if (track && !trackQueue.some(function (t) { return t.id === id; })) {
          trackQueue.push({ id: track.id, title: track.title, duration: track.duration_sec || 0 });
          savePlayerState();
        }
        this.textContent = '✓';
        this.style.color = '#4318ff';
        this.style.borderColor = '#4318ff';
        var self = this;
        setTimeout(function () {
          self.textContent = '+';
          self.style.color = '';
          self.style.borderColor = '';
        }, 1000);
      });
    }

    if (audioEl) {
      audioEl.addEventListener('timeupdate', function () {
        if (audioEl.duration && progressBar) {
          progressBar.value = (audioEl.currentTime / audioEl.duration) * 100;
          updateDetailCurrentTime();
        }
        sessionStorage.setItem('meditation_player_currentTime', audioEl.currentTime);
      });
      audioEl.addEventListener('play', function () { isDetailPlaying = true; updateDetailPlayBtn(); });
      audioEl.addEventListener('pause', function () { isDetailPlaying = false; updateDetailPlayBtn(); });
      audioEl.addEventListener('ended', function () {
        isDetailPlaying = false;
        updateDetailPlayBtn();
        if (detailCurrentIndex < detailPlaylist.length - 1) {
          saveDetailState(detailPlaylist[detailCurrentIndex + 1].id);
          window.location.href = '/meditation/' + encodeURIComponent(detailPlaylist[detailCurrentIndex + 1].id);
        }
      });
    }

    function updateDetailPlayBtn() {
      if (!playBtn) return;
      playBtn.textContent = isDetailPlaying ? '⏸' : '▶';
    }

    function updateDetailCurrentTime() {
      if (currentTimeEl && audioEl && audioEl.duration) {
        currentTimeEl.textContent = formatTime(Math.floor(audioEl.currentTime));
      }
    }
  }

  function loadDetailTrack(index) {
    if (index < 0 || index >= detailPlaylist.length) return;
    if (audioEl) {
      audioEl.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      audioEl.load();
    }
  }

  function tryRestoreDetailState() {
    var saved = sessionStorage.getItem('meditation_player_detail');
    if (saved) {
      try {
        var state = JSON.parse(saved);
        var playlistId = detailPlaylist.map(function (m) { return m.id; }).join(',');
        if (state.playlistId && state.playlistId === playlistId) {
          if (state.wasPlaying && audioEl) {
            loadDetailTrack(detailCurrentIndex);
            audioEl.play().then(function () {}).catch(function () {});
            return true;
          }
        }
      } catch (e) { return false; }
    }
    return false;
  }

  function saveDetailState(nextId) {
    var state = {
      playlistId: detailPlaylist.map(function (m) { return m.id; }).join(','),
      wasPlaying: isDetailPlaying,
      nextId: nextId
    };
    sessionStorage.setItem('meditation_player_detail', JSON.stringify(state));
    if (audioEl && audioEl.currentTime) {
      sessionStorage.setItem('meditation_player_currentTime', audioEl.currentTime);
    }
  }

})();