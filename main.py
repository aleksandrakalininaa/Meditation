"""Main entry point for the project."""

import sys
import os


def is_med_env() -> bool:
    """Проверяет, что скрипт запущен в виртуальном окружении med."""
    venv = os.environ.get("VIRTUAL_ENV", "")
    return os.path.basename(venv) == "med"


def main():
    if not is_med_env():
        print(
            "Ошибка: скрипт должен запускаться только в виртуальном окружении 'med'."
        )
        print("Активируйте окружение: source med/bin/activate")
        sys.exit(1)

    print("Hello from meditation!")
    print("Python virtual environment 'med' is active!")


if __name__ == "__main__":
    main()
