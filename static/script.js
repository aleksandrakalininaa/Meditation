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
})();
