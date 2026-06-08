"""Meditation App — Flask-приложение с экранами входа и регистрации."""

import json
import os
import re
from flask import Flask, render_template, request, redirect, url_for, session

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "meditation-secret-key-change-in-production")

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
USERS_FILE = os.path.join(DATA_DIR, "users.json")

os.makedirs(DATA_DIR, exist_ok=True)


def load_users() -> dict:
    """Загружает пользователей из JSON-файла."""
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return {}


def save_users(users: dict) -> None:
    """Сохраняет пользователей в JSON-файл."""
    with open(USERS_FILE, "w", encoding="utf-8") as f:
        json.dump(users, f, ensure_ascii=False, indent=2)


def validate_phone(phone: str) -> tuple:
    """Валидирует и нормализует номер телефона.

    Принимает: +7 (XXX) XXX-XX-XX, +7XXXXXXXXXX, 8XXXXXXXXXX
    Возвращает: (нормализованный номер, сообщение об ошибке или None)
    """
    # Убираем все нецифровые символы, кроме ведущего +
    raw = phone.strip()
    digits = re.sub(r"\D", "", raw)

    # Проверяем длину: 10 (без кода страны), 11 (с 7 или 8)
    if len(digits) == 10:
        digits = "7" + digits
    elif len(digits) == 11:
        if digits.startswith("8"):
            digits = "7" + digits[1:]
        elif not digits.startswith("7"):
            return None, "Номер должен начинаться с +7, 8 или быть без кода страны."
    else:
        return None, "Неверный формат номера телефона. Ожидается 10-11 цифр."

    # Проверяем, что после 7 идёт 10 цифр
    if not re.fullmatch(r"7\d{10}", digits):
        return None, "Неверный формат номера телефона."

    normalized = f"+7 ({digits[1:4]}) {digits[4:7]}-{digits[7:9]}-{digits[9:11]}"
    return normalized, None


def validate_password(password: str) -> str:
    """Валидирует пароль. Возвращает сообщение об ошибке или None."""
    if len(password) < 6:
        return "Пароль должен содержать минимум 6 символов."
    return None


def validate_name(name: str) -> str:
    """Валидирует имя. Возвращает сообщение об ошибке или None."""
    if not name or not name.strip():
        return "Имя не может быть пустым."
    if len(name.strip()) < 2:
        return "Имя должно содержать минимум 2 символа."
    return None


@app.route("/")
def index():
    """Экран входа."""
    error = request.args.get("error", "")
    success = request.args.get("success", "")
    return render_template("login.html", error=error, success=success)


@app.route("/register")
def register_page():
    """Экран регистрации."""
    error = request.args.get("error", "")
    return render_template("register.html", error=error)


@app.route("/register", methods=["POST"])
def register():
    """Обработка регистрации."""
    name = request.form.get("name", "").strip()
    phone = request.form.get("phone", "").strip()
    password = request.form.get("password", "")
    confirm_password = request.form.get("confirm_password", "")

    # Валидация имени
    name_err = validate_name(name)
    if name_err:
        return redirect(url_for("register_page", error=name_err))

    # Валидация телефона
    normalized_phone, phone_err = validate_phone(phone)
    if phone_err:
        return redirect(url_for("register_page", error=phone_err))

    # Валидация пароля
    password_err = validate_password(password)
    if password_err:
        return redirect(url_for("register_page", error=password_err))

    # Проверка совпадения паролей
    if password != confirm_password:
        return redirect(
            url_for("register_page", error="Пароли не совпадают.")
        )

    # Проверка существования пользователя
    users = load_users()
    if normalized_phone in users:
        return redirect(
            url_for("register_page", error="Пользователь с таким номером телефона уже зарегистрирован.")
        )

    # Сохраняем пользователя
    users[normalized_phone] = {
        "name": name,
        "phone": normalized_phone,
        "password": password,  # В реальном проекте — хеширование!
    }
    save_users(users)

    return redirect(url_for("index", success="Регистрация прошла успешно! Войдите в систему."))


@app.route("/login", methods=["POST"])
def login():
    """Обработка входа."""
    phone = request.form.get("phone", "").strip()
    password = request.form.get("password", "")

    # Валидация телефона
    normalized_phone, phone_err = validate_phone(phone)
    if phone_err:
        return redirect(url_for("index", error=phone_err))

    # Валидация пароля
    password_err = validate_password(password)
    if password_err:
        return redirect(url_for("index", error=password_err))

    # Проверка пользователя
    users = load_users()
    user = users.get(normalized_phone)

    if not user:
        return redirect(
            url_for("index", error="Пользователь с таким номером не найден. Зарегистрируйтесь.")
        )

    if user["password"] != password:
        return redirect(url_for("index", error="Неверный пароль."))

    # Успешный вход
    session["user"] = {"name": user["name"], "phone": user["phone"]}
    return redirect(url_for("welcome"))


@app.route("/welcome")
def welcome():
    """Экран приветствия (защищённый)."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index", error="Сначала войдите в систему."))
    return render_template("welcome.html", user=user)


@app.route("/logout")
def logout():
    """Выход из системы."""
    session.pop("user", None)
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)