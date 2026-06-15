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

      // Обработка: если начинается с 8 — меняем на 7
      if (value.startsWith('8')) {
        value = '7' + value.slice(1);
      }

      // Если пользователь вводит без кода страны — добавляем 7
      if (value.length > 0 && !value.startsWith('7')) {
        value = '7' + value;
      }

      // Ограничиваем длину: 7 + 10 цифр = 11
      value = value.slice(0, 11);

      // Форматируем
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

    // При вставке — триггерим input
    input.addEventListener('paste', function (e) {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text');
      input.value = '';
      // Используем execCommand для вставки сырого текста
      document.execCommand('insertText', false, pasted);
    });

    // Не даём ввести не-цифры и не-спецсимволы
    input.addEventListener('keydown', function (e) {
      // Разрешаем: backspace, delete, стрелки, tab
      const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'];
      if (allowedKeys.includes(e.key)) return;
      // Разрешаем Ctrl/Cmd + A, C, V, X
      if ((e.ctrlKey || e.metaKey) && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) return;
      // Блокируем нецифровые
      if (!/\d/.test(e.key)) {
        e.preventDefault();
      }
    });
  }

  /**
   * Показывает ошибку для поля.
   */
  function showFieldError(input, message) {
    // Убираем предыдущую ошибку с этого поля
    clearFieldError(input);

    if (!message) return;

    const errorEl = document.createElement('span');
    errorEl.className = 'field-error visible';
    errorEl.textContent = message;
    input.classList.add('input-error');
    input.parentNode.appendChild(errorEl);
  }

  /**
   * Убирает ошибку с поля.
   */
  function clearFieldError(input) {
    input.classList.remove('input-error');
    const parent = input.parentNode;
    const existing = parent.querySelector('.field-error');
    if (existing) {
      existing.remove();
    }
  }

  /**
   * Убирает все ошибки с формы.
   */
  function clearAllErrors(form) {
    form.querySelectorAll('.field-input').forEach(function (input) {
      clearFieldError(input);
    });
  }

  /**
   * Валидирует телефон на клиенте.
   * Возвращает строку с ошибкой или null.
   */
  function validatePhone(value) {
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 11) {
      return 'Введите номер телефона полностью (11 цифр).';
    }
    if (!digits.startsWith('7')) {
      return 'Номер должен начинаться с +7.';
    }
    return null;
  }

  /**
   * Валидирует пароль на клиенте.
   */
  function validatePassword(value) {
    if (value.length < 6) {
      return 'Пароль должен содержать минимум 6 символов.';
    }
    return null;
  }

  /**
   * Валидирует имя на клиенте.
   */
  function validateName(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Имя не может быть пустым.';
    }
    if (trimmed.length < 2) {
      return 'Имя должно содержать минимум 2 символа.';
    }
    return null;
  }

  // --- Инициализация масок на всех телефонных полях ---
  document.addEventListener('DOMContentLoaded', function () {
    const phoneInputs = document.querySelectorAll('input[type="tel"][id="phone"]');
    phoneInputs.forEach(function (input) {
      applyPhoneMask(input);
    });

    // --- Валидация формы входа при отправке ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        clearAllErrors(loginForm);

        const phoneInput = loginForm.querySelector('#phone');
        const passwordInput = loginForm.querySelector('#password');

        const phoneErr = validatePhone(phoneInput.value);
        const passwordErr = validatePassword(passwordInput.value);

        if (phoneErr) {
          showFieldError(phoneInput, phoneErr);
          e.preventDefault();
        }
        if (passwordErr) {
          showFieldError(passwordInput, passwordErr);
          e.preventDefault();
        }
      });
    }

    // --- Валидация формы регистрации при отправке ---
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

        if (nameErr) {
          showFieldError(nameInput, nameErr);
          hasError = true;
        }
        if (phoneErr) {
          showFieldError(phoneInput, phoneErr);
          hasError = true;
        }
        if (passwordErr) {
          showFieldError(passwordInput, passwordErr);
          hasError = true;
        }

        // Проверка совпадения паролей
        if (!passwordErr && passwordInput.value !== confirmInput.value) {
          showFieldError(confirmInput, 'Пароли не совпадают.');
          hasError = true;
        }

        if (hasError) {
          e.preventDefault();
        }
      });
    }
  });

  // --- Онбординг: логика ---

  // Шаг 1: активация кнопки «Далее» при выборе хотя бы одной цели
  var onboardingForm1 = document.getElementById('onboardingForm1');
  if (onboardingForm1) {
    var checkboxes = onboardingForm1.querySelectorAll('.onboarding-checkbox');
    var nextBtn = document.getElementById('step1NextBtn');

    function updateNextBtn() {
      var anyChecked = false;
      checkboxes.forEach(function (cb) {
        if (cb.checked) anyChecked = true;
      });
      if (nextBtn) {
        nextBtn.disabled = !anyChecked;
      }
    }

    checkboxes.forEach(function (cb) {
      cb.addEventListener('change', updateNextBtn);
    });

    // Инициализация при загрузке
    updateNextBtn();
  }

  // Шаг 2: автосабмит при выборе радио
  var onboardingForm2 = document.getElementById('onboardingForm2');
  if (onboardingForm2) {
    var radios2 = onboardingForm2.querySelectorAll('.onboarding-radio');
    radios2.forEach(function (radio) {
      radio.addEventListener('change', function () {
        onboardingForm2.submit();
      });
    });
  }

  // Шаг 3: автосабмит при выборе радио
  var onboardingForm3 = document.getElementById('onboardingForm3');
  if (onboardingForm3) {
    var radios3 = onboardingForm3.querySelectorAll('.onboarding-radio');
    radios3.forEach(function (radio) {
      radio.addEventListener('change', function () {
        onboardingForm3.submit();
      });
    });
  }

  // ============================================================
  //   Аудио-плеер
  // ============================================================

  var audioPlayer = document.getElementById('audioPlayer');
  var audioEl = document.getElementById('playerAudio');
  var playerTitle = document.getElementById('playerTitle');
  var playerDuration = document.getElementById('playerDuration');
  var playerPlayBtn = document.getElementById('playerPlay');
  var playerProgress = document.getElementById('playerProgress');
  var playerPrev = document.getElementById('playerPrev');
  var playerNext = document.getElementById('playerNext');

  var trackQueue = [];
  var currentTrackIndex = -1;
  var isPlaying = false;

  // Восстановление состояния плеера из sessionStorage (не сбрасывается при навигации)
  function loadPlayerState() {
    var saved = sessionStorage.getItem('meditation_player');
    if (saved) {
      try {
        var state = JSON.parse(saved);
        trackQueue = state.trackQueue || [];
        currentTrackIndex = state.currentTrackIndex;
        // currentTime не восстанавливаем, т.к. аудио-элемент пересоздаётся при навигации
        if (trackQueue.length > 0 && typeof currentTrackIndex === 'number' && currentTrackIndex >= 0) {
          showPlayer(true);
          loadTrack(currentTrackIndex, false);
        }
      } catch (e) {
        resetPlayerState();
      }
    }
  }

  function savePlayerState() {
    var state = {
      trackQueue: trackQueue,
      currentTrackIndex: currentTrackIndex
    };
    sessionStorage.setItem('meditation_player', JSON.stringify(state));
  }

  function resetPlayerState() {
    trackQueue = [];
    currentTrackIndex = -1;
    isPlaying = false;
    sessionStorage.removeItem('meditation_player');
    if (audioEl) {
      audioEl.pause();
      audioEl.src = '';
    }
    showPlayer(false);
  }

  function showPlayer(visible) {
    if (audioPlayer) {
      audioPlayer.style.display = visible ? 'flex' : 'none';
    }
  }

  function loadTrack(index, autoPlay) {
    if (index < 0 || index >= trackQueue.length) return;
    currentTrackIndex = index;
    var track = trackQueue[index];

    if (playerTitle) playerTitle.textContent = track.title;
    if (playerDuration) playerDuration.textContent = formatTime(track.duration);
    if (playerProgress) playerProgress.value = 0;

    // Генерируем тихий аудио-файл как заглушку для демонстрации
    if (audioEl) {
      audioEl.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      audioEl.load();
      if (autoPlay) {
        audioEl.play().then(function () {
          isPlaying = true;
          updatePlayBtn();
        }).catch(function () {});
      }
    }

    savePlayerState();
    updatePlayBtn();
  }

  function updatePlayBtn() {
    if (!playerPlayBtn) return;
    playerPlayBtn.textContent = isPlaying ? '⏸' : '▶';
  }

  function formatTime(seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function togglePlay() {
    if (!audioEl || currentTrackIndex < 0) return;
    if (isPlaying) {
      audioEl.pause();
      isPlaying = false;
    } else {
      audioEl.play().then(function () {
        isPlaying = true;
      }).catch(function () {
        isPlaying = false;
      });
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

  // Обработчики плеера
  if (playerPlayBtn) {
    playerPlayBtn.addEventListener('click', togglePlay);
  }
  if (playerPrev) {
    playerPrev.addEventListener('click', playPrev);
  }
  if (playerNext) {
    playerNext.addEventListener('click', playNext);
  }
  if (playerProgress) {
    playerProgress.addEventListener('input', function () {
      if (audioEl && audioEl.duration) {
        audioEl.currentTime = (playerProgress.value / 100) * audioEl.duration;
      }
    });
  }
  if (audioEl) {
    audioEl.addEventListener('timeupdate', function () {
      if (audioEl.duration && playerProgress) {
        playerProgress.value = (audioEl.currentTime / audioEl.duration) * 100;
      }
    });
    audioEl.addEventListener('ended', function () {
      isPlaying = false;
      updatePlayBtn();
      playNext();
    });
    audioEl.addEventListener('play', function () {
      isPlaying = true;
      updatePlayBtn();
    });
    audioEl.addEventListener('pause', function () {
      isPlaying = false;
      updatePlayBtn();
    });
  }

  // --- Обработчики кнопок Play ---
  function attachPlayHandlers() {
    var playBtns = document.querySelectorAll('.play-btn');
    playBtns.forEach(function (btn) {
      // Убираем старый обработчик через замену клона
      var clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);

      clone.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = this.getAttribute('data-id');
        var title = this.getAttribute('data-title');
        var duration = parseInt(this.getAttribute('data-duration'), 10) || 0;

        // Добавляем в очередь и начинаем играть
        trackQueue = [{
          id: id,
          title: title,
          duration: duration
        }];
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
              self.innerHTML = self.innerHTML.indexOf('❤') >= 0 ? '❤' : '❤';
            } else {
              self.classList.remove('fav-active');
              self.innerHTML = '♡';
            }
            // Обновить fav-btn-large на этой же странице
            var largeBtn = document.querySelector('.fav-btn-large[data-id="' + id + '"]');
            if (largeBtn) {
              if (data.action === 'added') {
                largeBtn.classList.add('fav-active');
                largeBtn.innerHTML = '❤ В избранном';
              } else {
                largeBtn.classList.remove('fav-active');
                largeBtn.innerHTML = '♡ Добавить в избранное';
              }
            }
            // На странице избранного — перезагрузка после удаления
            if (data.action === 'removed' && window.location.pathname === '/favorites') {
              location.reload();
            }
          }
        });
      });
    });
  }

  // --- Инициализация на DOMContentLoaded ---
  document.addEventListener('DOMContentLoaded', function () {
    loadPlayerState();
    attachPlayHandlers();
    attachFavHandlers();
    initDetailPlayer();
  });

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

    if (!playBtn) return; // Не страница детального плеера

    // Загружаем плейлист из JSON в DOM
    var playlistEl = document.getElementById('playlistData');

    if (playlistEl) {
      try {
        detailPlaylist = JSON.parse(playlistEl.textContent);
      } catch (e) {
        detailPlaylist = [];
      }
    }

    // Находим индекс текущей медитации
    var currentId = window.CURRENT_MEDITATION_ID;
    for (var i = 0; i < detailPlaylist.length; i++) {
      if (detailPlaylist[i].id === currentId) {
        detailCurrentIndex = i;
        break;
      }
    }

    isDetailPlaying = tryRestoreDetailState();

    // Инициализация прогресс-бара из sessionStorage
    if (isDetailPlaying && audioEl && audioEl.src && audioEl.duration) {
      var savedTime = sessionStorage.getItem('meditation_player_currentTime');
      if (savedTime) {
        audioEl.currentTime = parseFloat(savedTime);
      }
    }

    // Play / Pause
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (isDetailPlaying) {
          audioEl.pause();
        } else {
          // Если трек ещё не загружен, загружаем
          if (!audioEl.src || audioEl.src === window.location.href || audioEl.src === '') {
            loadDetailTrack(detailCurrentIndex);
          }
          audioEl.play().then(function () {
            isDetailPlaying = true;
            updateDetailPlayBtn();
          }).catch(function () {
            isDetailPlaying = false;
            updateDetailPlayBtn();
          });
        }
      });
    }

    // Предыдущий трек — переход на страницу
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (detailCurrentIndex > 0) {
          saveDetailState(detailPlaylist[detailCurrentIndex - 1].id);
          window.location.href = '/meditation/' + encodeURIComponent(detailPlaylist[detailCurrentIndex - 1].id);
        }
      });
    }

    // Следующий трек — переход на страницу
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (detailCurrentIndex < detailPlaylist.length - 1) {
          saveDetailState(detailPlaylist[detailCurrentIndex + 1].id);
          window.location.href = '/meditation/' + encodeURIComponent(detailPlaylist[detailCurrentIndex + 1].id);
        }
      });
    }

    // Прогресс-бар
    if (progressBar) {
      progressBar.addEventListener('input', function () {
        if (audioEl && audioEl.duration) {
          audioEl.currentTime = (progressBar.value / 100) * audioEl.duration;
          updateDetailCurrentTime();
        }
      });
    }

    // Избранное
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
              self.innerHTML = '❤';
            } else {
              self.classList.remove('fav-active');
              self.innerHTML = '🤍';
            }
          }
        });
      });
    }

    // Синхронизация audio событий с детальным плеером
    if (audioEl) {
      audioEl.addEventListener('timeupdate', function () {
        if (audioEl.duration && progressBar) {
          var pct = (audioEl.currentTime / audioEl.duration) * 100;
          progressBar.value = pct;
          updateDetailCurrentTime();
        }
        // Сохраняем currentTime в sessionStorage
        sessionStorage.setItem('meditation_player_currentTime', audioEl.currentTime);
      });

      audioEl.addEventListener('play', function () {
        isDetailPlaying = true;
        updateDetailPlayBtn();
      });

      audioEl.addEventListener('pause', function () {
        isDetailPlaying = false;
        updateDetailPlayBtn();
      });

      audioEl.addEventListener('ended', function () {
        isDetailPlaying = false;
        updateDetailPlayBtn();
        // Автопереход к следующей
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

  /**
   * Загружает трек в audio элемент.
   */
  function loadDetailTrack(index) {
    if (index < 0 || index >= detailPlaylist.length) return;
    // Генерируем демо-аудио (заглушка)
    if (audioEl) {
      audioEl.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      audioEl.load();
    }
  }

  /**
   * Пытается восстановить состояние плеера при переходе между страницами медитаций.
   */
  function tryRestoreDetailState() {
    var saved = sessionStorage.getItem('meditation_player_detail');
    if (saved) {
      try {
        var state = JSON.parse(saved);
        var playlistId = detailPlaylist.map(function (m) { return m.id; }).join(',');
        // Проверяем, что сохранённый плейлист совпадает
        if (state.playlistId && state.playlistId === playlistId) {
          // Продолжаем играть если перешли в этом же плейлисте
          if (state.wasPlaying && audioEl) {
            loadDetailTrack(detailCurrentIndex);
            audioEl.play().then(function () {
              return true;
            }).catch(function () {});
            return true;
          }
        }
      } catch (e) {
        return false;
      }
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
