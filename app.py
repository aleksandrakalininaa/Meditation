"""Meditation App — Flask-приложение с экранами входа и регистрации."""

import json
import os
import re
from flask import Flask, render_template, request, redirect, url_for, session

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "meditation-secret-key-change-in-production")

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
USERS_FILE = os.path.join(DATA_DIR, "users.json")
MEDITATIONS_FILE = os.path.join(DATA_DIR, "meditations.json")

os.makedirs(DATA_DIR, exist_ok=True)


def load_meditations() -> dict:
    """Загружает данные медитаций из JSON-файла."""
    if not os.path.exists(MEDITATIONS_FILE):
        return {"categories": [], "meditations": []}
    with open(MEDITATIONS_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return {"categories": [], "meditations": []}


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
        "favorites": [],
        "onboarding": {
            "completed": False,
            "goals": [],
            "experience": "",
            "time": "",
        },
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

    # Проверяем, пройден ли онбординг
    onboarding = user.get("onboarding", {})
    if not onboarding.get("completed", False):
        return redirect(url_for("onboarding_step", step=1))

    return redirect(url_for("home"))


@app.route("/home")
def home():
    """Главный экран приложения (защищённый)."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index", error="Сначала войдите в систему."))

    users = load_users()
    user_data = users.get(user["phone"], {})
    favorites = user_data.get("favorites", [])
    onboarding = user_data.get("onboarding", {})
    meditations_data = load_meditations()

    # Рекомендации на основе целей онбординга
    recommended = []
    goals = onboarding.get("goals", [])
    goal_to_category = {
        "Улучшить сон": "sleep",
        "Уменьшить стресс или беспокойство": "stress",
        "Медитация": "daily",
        "Духовность": "body",
    }
    for goal in goals:
        cat_id = goal_to_category.get(goal)
        if cat_id:
            for m in meditations_data.get("meditations", []):
                if m["category_id"] == cat_id and m["id"] not in [r["id"] for r in recommended]:
                    recommended.append(m)
                    break
        if len(recommended) >= 3:
            break

    # Последние 3 категории для быстрого доступа
    categories = meditations_data.get("categories", [])
    quick_categories = categories[:4]

    return render_template(
        "home.html",
        user=user,
        favorites=favorites,
        categories=categories,
        meditations=meditations_data.get("meditations", []),
        recommended=recommended,
        goals=goals,
        quick_categories=quick_categories,
        total_meditations=len(meditations_data.get("meditations", [])),
    )


@app.route("/categories")
def categories():
    """Список категорий медитаций."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index", error="Сначала войдите в систему."))

    users = load_users()
    user_data = users.get(user["phone"], {})
    favorites = user_data.get("favorites", [])
    meditations_data = load_meditations()

    return render_template(
        "categories.html",
        user=user,
        favorites=favorites,
        categories=meditations_data.get("categories", []),
        meditations=meditations_data.get("meditations", []),
    )


@app.route("/category/<category_id>")
def category_view(category_id):
    """Список медитаций в категории."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index", error="Сначала войдите в систему."))

    users = load_users()
    user_data = users.get(user["phone"], {})
    favorites = user_data.get("favorites", [])
    meditations_data = load_meditations()

    category = None
    for cat in meditations_data.get("categories", []):
        if cat["id"] == category_id:
            category = cat
            break

    if not category:
        return redirect(url_for("categories"))

    category_meditations = [
        m for m in meditations_data.get("meditations", [])
        if m["category_id"] == category_id
    ]

    return render_template(
        "category.html",
        user=user,
        favorites=favorites,
        category=category,
        meditations=category_meditations,
    )


@app.route("/meditation/<meditation_id>")
def meditation_view(meditation_id):
    """Детальный экран медитации."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index", error="Сначала войдите в систему."))

    users = load_users()
    user_data = users.get(user["phone"], {})
    favorites = user_data.get("favorites", [])
    meditations_data = load_meditations()

    meditation = None
    for m in meditations_data.get("meditations", []):
        if m["id"] == meditation_id:
            meditation = m
            break

    if not meditation:
        return redirect(url_for("categories"))

    # Находим категорию для кнопки «Назад»
    category = None
    for cat in meditations_data.get("categories", []):
        if cat["id"] == meditation.get("category_id"):
            category = cat
            break

    # Определяем источник (категория или избранное) и плейлист
    source = request.args.get("source", "category")
    if source == "favorites":
        all_m = {m["id"]: m for m in meditations_data.get("meditations", [])}
        playlist = [all_m[mid] for mid in reversed(favorites) if mid in all_m]
        back_url = url_for("favorites_view")
    else:
        playlist = [
            m for m in meditations_data.get("meditations", [])
            if m["category_id"] == meditation.get("category_id")
        ]
        back_url = url_for("category_view", category_id=category["id"]) if category else url_for("categories")

    current_index = next((i for i, m in enumerate(playlist) if m["id"] == meditation_id), -1)
    prev_meditation = playlist[current_index - 1] if current_index > 0 else None
    next_meditation = playlist[current_index + 1] if current_index < len(playlist) - 1 else None

    return render_template(
        "meditation.html",
        user=user,
        favorites=favorites,
        meditation=meditation,
        category=category,
        category_meditations=playlist,
        prev_meditation=prev_meditation,
        next_meditation=next_meditation,
        source=source,
        back_url=back_url,
    )


@app.route("/favorites")
def favorites_view():
    """Избранные медитации."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index", error="Сначала войдите в систему."))

    users = load_users()
    user_data = users.get(user["phone"], {})
    favorites = user_data.get("favorites", [])
    meditations_data = load_meditations()

    all_meditations = {m["id"]: m for m in meditations_data.get("meditations", [])}

    # Сортируем: более новые сверху (в порядке добавления, reversed)
    favorite_meditations = [
        all_meditations[mid] for mid in reversed(favorites)
        if mid in all_meditations
    ]

    return render_template(
        "favorites.html",
        user=user,
        favorites=favorites,
        meditations=favorite_meditations,
    )


@app.route("/api/toggle-favorite/<meditation_id>", methods=["POST"])
def toggle_favorite(meditation_id):
    """Добавляет/убирает медитацию из избранного."""
    user = session.get("user")
    if not user:
        return {"status": "error", "message": "Не авторизован"}, 401

    users = load_users()
    user_data = users.get(user["phone"])
    if not user_data:
        return {"status": "error", "message": "Пользователь не найден"}, 404

    favorites = user_data.get("favorites", [])
    if meditation_id in favorites:
        favorites.remove(meditation_id)
        action = "removed"
    else:
        favorites.append(meditation_id)
        action = "added"

    user_data["favorites"] = favorites
    save_users(users)

    return {"status": "ok", "action": action, "favorites": favorites}


@app.route("/logout")
def logout():
    """Выход из системы."""
    session.pop("user", None)
    return redirect(url_for("index"))




# --- Онбординг ---

ONBOARDING_STEPS = 3

GOAL_OPTIONS = [
    "Улучшить сон",
    "Уменьшить стресс или беспокойство",
    "Медитация",
    "Духовность",
    "Что-то другое",
]

EXPERIENCE_OPTIONS = [
    "Я новичок",
    "Я медитировал несколько раз",
    "Я много медитирую",
]

TIME_OPTIONS = [
    "Менее 5 минут",
    "5-10 минут",
    "10-15 минут",
    "15-30 минут",
    "Больше 30 минут",
]


@app.route("/onboarding/<int:step>")
def onboarding_step(step):
    """Экран онбординга (шаг 1, 2 или 3)."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index", error="Сначала войдите в систему."))

    users = load_users()
    user_data = users.get(user["phone"])
    if not user_data:
        return redirect(url_for("logout"))

    onboarding = user_data.get("onboarding", {})

    # Если онбординг уже пройден — сразу на главную
    if onboarding.get("completed", False):
        return redirect(url_for("home"))

    if step not in (1, 2, 3):
        return redirect(url_for("onboarding_step", step=1))

    return render_template(
        "onboarding.html",
        step=step,
        user=user,
        goal_options=GOAL_OPTIONS,
        experience_options=EXPERIENCE_OPTIONS,
        time_options=TIME_OPTIONS,
        onboarding=onboarding,
    )


@app.route("/onboarding/save", methods=["POST"])
def onboarding_save():
    """Сохранение ответов онбординга."""
    user = session.get("user")
    if not user:
        return redirect(url_for("index"))

    users = load_users()
    user_data = users.get(user["phone"])
    if not user_data:
        return redirect(url_for("logout"))

    step = request.form.get("step", type=int)
    action = request.form.get("action", "next")

    onboarding = user_data.get("onboarding", {})
    if "goals" not in onboarding:
        onboarding["goals"] = []
    if "experience" not in onboarding:
        onboarding["experience"] = ""
    if "time" not in onboarding:
        onboarding["time"] = ""

    # Обработка пропуска
    if action == "skip":
        onboarding["completed"] = True
        user_data["onboarding"] = onboarding
        save_users(users)
        return redirect(url_for("home"))

    # Шаг 1: цели (множественный выбор)
    if step == 1:
        goals = request.form.getlist("goals")
        if not goals:
            return redirect(url_for("onboarding_step", step=1))
        onboarding["goals"] = goals
        return redirect(url_for("onboarding_step", step=2))

    # Шаг 2: опыт (один вариант)
    if step == 2:
        experience = request.form.get("experience", "")
        if not experience:
            return redirect(url_for("onboarding_step", step=2))
        onboarding["experience"] = experience
        return redirect(url_for("onboarding_step", step=3))

    # Шаг 3: время (один вариант)
    if step == 3:
        time_choice = request.form.get("time", "")
        if not time_choice:
            return redirect(url_for("onboarding_step", step=3))
        onboarding["time"] = time_choice
        onboarding["completed"] = True
        user_data["onboarding"] = onboarding
        save_users(users)
        return redirect(url_for("home"))

    return redirect(url_for("onboarding_step", step=1))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
