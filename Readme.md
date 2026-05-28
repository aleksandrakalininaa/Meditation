 Cline Dev Environment Setup Guide

> **Назначение:** Эта инструкция для тебя, Cline. Ты будешь выполнять её на **абсолютно нулевом** компьютере (Mac или Windows). На компьютере может быть установлен только **VS Code** (и то не обязательно). Твоя задача — проверить и установить всё необходимое, а затем полностью настроить среду разработки через терминал.
>
> **КЛЮЧЕВОЕ ПРАВИЛО: Перед каждой установкой — проверяй, не установлен ли инструмент уже. Если установлен — пропускай установку и переходи дальше.**

---

## Шаг 0. Определи операционную систему

Выполни в терминале:

```bash
uname -s
```

- Если вывод `Darwin` → **Mac**, переходи к шагу 1 (Mac).
- Если вывод `MINGW*` / `MSYS*` / `CYGWIN*` или команда не найдена → **Windows**, переходи к шагу 0.1 (проверка Cline на Windows).

> **На Windows:** все команды выполняй в **PowerShell 7**. Не используй cmd, PowerShell 5 или Git Bash — Cline работает с ними нестабильно. PowerShell 7 будет установлен и настроен прямо сейчас — в шаге 0.1.

---

### Шаг 0.1. ⚠️ Проверка Cline на Windows (КРИТИЧЕСКИ ВАЖНО)

> **Это самая первая проверка на Windows. Не пропускай её. Если Cline работает некорректно — все остальные шаги бессмысленны.**

**Проблема:** Cline в VS Code на Windows может нестабильно работать с терминалом. Основные причины: неправильный терминал по умолчанию (cmd/PowerShell 5/Git Bash вместо PowerShell 7), потеря контекста между командами, проблемы с путями.

**Что нужно сделать прямо сейчас:**

---

#### 1. Установи PowerShell 7 и узнай путь к нему

Сначала проверь, установлен ли PowerShell 7:

```powershell
pwsh --version
```

**Если `pwsh` уже есть (версия 7.x) — узнай полный путь:**

```powershell
(Get-Command pwsh).Source
```

Запомни этот путь (например, `C:\Users\ТвоёИмя\AppData\Local\Microsoft\WindowsApps\pwsh.exe`). Он понадобится на шаге 3.

**Если `pwsh` отсутствует — установи:**

```powershell
winget install --id Microsoft.PowerShell --source winget
```

> Если `winget` не найден — скачай установщик напрямую:
> ```powershell
> Invoke-WebRequest -Uri "https://github.com/PowerShell/PowerShell/releases/download/v7.4.5/PowerShell-7.4.5-win-x64.msi" -OutFile "$env:TEMP\pwsh-installer.msi"
> msiexec /i "$env:TEMP\pwsh-installer.msi" /quiet /norestart
> Remove-Item "$env:TEMP\pwsh-installer.msi"
> ```

После установки узнай путь:
```powershell
(Get-Command pwsh).Source
```

---

#### 2. Проверь, что команды выполняются без ошибок

Выполни простую проверку:

```powershell
Write-Host "Cline test OK"; Get-Location; whoami
```

Ожидаемый вывод (пример):
```
Cline test OK

Path
----
C:\Users\ТвоёИмя

твоёимя
```

Если вывод отличается или команда зависла — перезапусти VS Code и повтори.

---

#### 3. Настрой терминальные профили в VS Code

Открой **settings.json** в VS Code: `Ctrl+Shift+P` → `Preferences: Open User Settings (JSON)`.

**Проверь и исправь следующие настройки:**

##### 3a. Добавь профиль "Cline PowerShell 7"

В секцию `"terminal.integrated.profiles.windows"` добавь:
```json
"Cline PowerShell 7": {
    "path": "<ПУТЬ_К_pwsh.exe>",
    "icon": "terminal-powershell"
}
```
Замени `<ПУТЬ_К_pwsh.exe>` на путь, который ты узнал в пункте 1 (выше).

##### 3b. Установи дефолтный профиль терминала

Убедись, что есть настройка:
```json
"terminal.integrated.defaultProfile.windows": "Cline PowerShell 7"
```

##### 3c. Установи профиль для Cline

В **конец** settings.json добавь:
```json
"cline.defaultTerminalProfile": "Cline PowerShell 7"
```

---

#### 4. Проверь доступ к файловой системе

```powershell
Get-ChildItem $env:USERPROFILE
```

Должен показать список папок пользователя (Documents, Downloads, Desktop и т.д.).
Если команда упала с ошибкой — Cline не видит домашнюю директорию Windows. Проверь права доступа VS Code к файловой системе.

---

#### 5. Проверь, что VS Code открыт в правильной папке

```powershell
Get-Location
```

VS Code должен быть открыт в папке проекта (например, `C:\Users\ТвоёИмя\projects\my-project`).
Если показывает системную папку — **закрой VS Code** и открой его заново в папке проекта:
- `File` → `Open Folder...` → выбери `C:\Users\ТвоёИмя\projects\my-project`

---

#### 6. Включи режим сохранения терминала (persistent terminal)

По умолчанию Cline может закрывать терминал после каждой команды, теряя контекст (в том числе активацию venv!).

В настройках Cline (VS Code → настройки расширения Cline) найди и **включи** опцию **"Persistent Terminal Session"** или аналогичную.

---

#### 7. Установи кодировку UTF-8 в PowerShell (чтобы не было кракозябр)

```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$PSDefaultParameterValues['*:Encoding'] = 'utf8'
```

---

> **Если все 7 шагов пройдены** — можно двигаться дальше. Переходи к шагу 1 (Windows).
>
> **Если хотя бы один шаг провалился и не исправляется** — Cline на этом компьютере с Windows работать не будет стабильно. Сообщи пользователю и предложи альтернативы: использовать Mac или настроить WSL2.

---

### ⚠️ ВАЖНО: Если терминал "завис" с двоеточием `:`

Если после выполнения команды терминал показывает `:` внизу экрана и не реагирует на клавиши — это **пейджер** (программа `less` для постраничного просмотра длинного вывода). Это нормально, не паникуй.

**Как выйти:** нажми клавишу **`q`** (quit).

> После того как мы настроим Git на шаге 2, мы отключим пейджер глобально — больше ни одна команда не зависнет.

---

## Шаг 1 (Mac). Установка базовых инструментов

### 1.1. Git

**Проверь, установлен ли Git:**
```bash
which git && git --version
```

**Если Git уже есть и версия актуальна — переходи к 1.2.**

**Если Git отсутствует — алгоритм установки:**

> Xcode Command Line Tools (CLT) устанавливаются через GUI-диалог. На нулевом Mac `xcode-select --install` **всегда доступна** (это встроенная команда macOS), но требует от пользователя нажать "Install" во всплывающем окне. Если пользователь отменит или не сможет установить — есть fallback.

**Способ 1 (основной): через Xcode Command Line Tools.**
```bash
xcode-select --install 2>&1
```
> Откроется всплывающее окно. **Попроси пользователя нажать "Install"** и дождаться завершения загрузки (зависит от скорости интернета, обычно 2–10 минут).

**Подожди завершения установки.** CLT ставятся асинхронно. Проверяй Git каждые 15 секунд (до 20 попыток = 5 минут):
```bash
for i in $(seq 1 20); do
  if which git && git --version; then
    echo "Git установлен успешно"
    break
  fi
  echo "Ожидание установки CLT... попытка $i/20"
  sleep 15
done
```

**Если после 20 попыток Git так и не появился — переходи к Способу 2.**

**Способ 2 (fallback): скачай и установи Git для Mac напрямую.**

Скачай официальный .dmg-установщик Git:
```bash
curl -L -o /tmp/git-installer.dmg "https://sourceforge.net/projects/git-osx-installer/files/latest/download"
```
> Ссылка ведёт на последнюю стабильную версию Git для Mac с sourceforge.

Смонтируй .dmg и установи .pkg в тихом режиме:
```bash
hdiutil attach /tmp/git-installer.dmg -nobrowse -quiet
sudo installer -pkg /Volumes/Git*/Git*.pkg -target /
hdiutil detach /Volumes/Git* -quiet
rm /tmp/git-installer.dmg
```
> ⚠️ `sudo installer` потребует пароль пользователя. Предупреди заранее.

Проверь установку:
```bash
which git && git --version
```

**Если и Способ 2 не сработал — сообщи пользователю о проблеме (возможно, нет интернета) и попроси установить Git вручную с https://git-scm.com/download/mac.**

После успешной установки Git — переходи к 1.2.

---

### 1.2. Homebrew

**Проверь, установлен ли Homebrew:**
```bash
which brew
```

**Если `brew` уже есть — переходи к 1.3.**

**Если Homebrew отсутствует — установи:**
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```
> ⚠️ Установка Homebrew требует подтверждения от пользователя (нажатие Enter и ввод пароля sudo). **Предупреди пользователя заранее.**

После установки добавь brew в PATH (обычно инструкция показывается в выводе установщика):
```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"
```
> На Intel Mac путь может быть `/usr/local/bin/brew` — ориентируйся на вывод установщика.

Проверь:
```bash
brew --version
```

---

### 1.3. Docker

**Проверь, установлен ли Docker:**
```bash
which docker && docker --version
```

**Если Docker уже есть и `docker --version` работает — переходи к 1.4.**

**Если Docker отсутствует — установи через Homebrew cask:**
```bash
brew install --cask docker
```
> Это установит Docker Desktop. После установки его нужно запустить вручную (или через `open -a Docker`).

Запусти Docker:
```bash
open -a Docker
```
> Docker Desktop запустится, потребуется принять лицензию. Попроси пользователя дождаться, пока Docker Desktop полностью запустится (зелёный индикатор в строке меню).

Проверь, что Docker работает:
```bash
docker --version
docker ps
```
> `docker ps` должен выполниться без ошибок (может показать пустую таблицу — это нормально).

---

### 1.4. Python 3

> ⚠️ **КРИТИЧЕСКИ ВАЖНО — СИСТЕМНЫЙ PYTHON НА MAC**
>
> На Mac уже есть системный Python по пути `/usr/bin/python3`. **НИКОГДА НЕ ТРОГАЙ ЕГО.** Не устанавливай в него пакеты, не используй его для разработки. Системный Python нужен самой macOS, и его поломка может привести к серьёзным проблемам.
>
> Мы установим **отдельный** Python через Homebrew. Он будет лежать в `/opt/homebrew/bin/python3` (или `/usr/local/bin/python3` на Intel) и не конфликтовать с системным.
>
> **Как отличить:**
> - Системный Python: `which python3` → `/usr/bin/python3` ← **НЕ ИСПОЛЬЗУЙ**
> - Homebrew Python: `which python3` → `/opt/homebrew/bin/python3` или `/usr/local/bin/python3` ← **ИСПОЛЬЗУЙ ЭТОТ**

**Проверь, установлен ли Python 3 через Homebrew:**
```bash
which python3 && python3 --version
```

**Если `which python3` показывает путь НЕ `/usr/bin/python3`** (а например `/opt/homebrew/bin/python3` или `/usr/local/bin/python3`) и версия 3.10+ — **переходи к шагу 2.**

**Если Python 3 не найден или `which python3` показывает `/usr/bin/python3` (системный) — установи Python через Homebrew:**

```bash
brew install python@3.12
```
> Версия `3.12` — стабильный выбор. Можно также `python@3.13`.

После установки **убедись, что `python3` указывает на Homebrew-версию, а НЕ на системную:**
```bash
which python3
```
Ожидаемый вывод: `/opt/homebrew/bin/python3` или `/usr/local/bin/python3`.

Если `which python3` всё ещё показывает `/usr/bin/python3` — исправь PATH:
```bash
echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.zprofile
source ~/.zprofile
hash -r
which python3
```
> На Intel Mac замени `/opt/homebrew/bin` на `/usr/local/bin`.

**Финальная проверка:**
```bash
python3 --version
pip3 --version
```
Обе команды должны выдать версии без ошибок, и `python3 --version` должно показать **3.12.x** (или ту версию, которую ты установил).

---

### 1.5. Переходи к шагу 2.

---

## Шаг 1 (Windows). Установка базовых инструментов

> **На Windows ВСЕ команды выполняются в PowerShell 7.** Не используй cmd, PowerShell 5 или Git Bash — Cline работает с ними нестабильно.

---

### 1.0. PowerShell 7 уже установлен и настроен

> **На шаге 0.1 ты уже установил PowerShell 7 и настроил профиль `"Cline PowerShell 7"` в settings.json.** Здесь просто убедись, что всё работает.

**Быстрая проверка:**

```powershell
pwsh --version         # должно быть 7.x
$PSVersionTable.PSVersion   # Major = 7
```

> Если `pwsh` не найден — вернись к шагу 0.1 и установи PowerShell 7.

> ⚠️ **Все дальнейшие команды на Windows выполняй в PowerShell 7.** Если ты видишь `PS C:\...>` в начале строки — ты в правильном терминале.

---

### 1.1. Git

**Проверь, установлен ли Git:**
```powershell
git --version
```

**Если Git уже есть — переходи к 1.2.**

**Если Git отсутствует — установи через `winget`:**

```powershell
winget install --id Git.Git -e --source winget
```

> Если `winget` не найден — скачай установщик напрямую:
> ```powershell
> Invoke-WebRequest -Uri "https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.2/Git-2.47.1.2-64-bit.exe" -OutFile "$env:TEMP\Git-installer.exe"
> Start-Process -FilePath "$env:TEMP\Git-installer.exe" -ArgumentList "/VERYSILENT /NORESTART /NOCANCEL /SP-" -Wait
> Remove-Item "$env:TEMP\Git-installer.exe"
> ```

После установки Git нужно добавить в PATH в текущей сессии:
```powershell
$env:Path += ";C:\Program Files\Git\bin;C:\Program Files\Git\cmd"
```

Проверь:
```powershell
git --version
```

---

### 1.2. Docker Desktop

**Проверь, установлен ли Docker:**
```powershell
docker --version
```

**Если Docker уже есть — переходи к 1.3.**

**Если Docker отсутствует — установи через `winget`:**

```powershell
winget install --id Docker.DockerDesktop --source winget
```

> Альтернатива — прямой установщик:
> ```powershell
> Invoke-WebRequest -Uri "https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe" -OutFile "$env:TEMP\Docker-installer.exe"
> Start-Process -FilePath "$env:TEMP\Docker-installer.exe" -Wait
> Remove-Item "$env:TEMP\Docker-installer.exe"
> ```

После установки **Docker Desktop нужно запустить вручную** (он не запускается автоматически после установки через winget):
```powershell
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```
> Попроси пользователя принять лицензию и дождаться, пока Docker Desktop запустится (зелёный индикатор в трее).

Проверь:
```powershell
docker --version
docker ps
```
> `docker ps` должен выполниться без ошибок (может показать пустую таблицу — это нормально).

---

### 1.3. Python 3

> ⚠️ **ВАЖНО — НЕ СЛОМАЙ СИСТЕМУ**
>
> Устанавливай Python **per-user** (флаг `InstallAllUsers=0`), а не глобально. Это установит Python в `%LOCALAPPDATA%\Programs\Python\Python312` и не затронет системные компоненты Windows.

**Проверь, установлен ли Python:**
```powershell
python --version
```

**Если Python уже есть, версия 3.10+ — переходи к шагу 2.**

**Если Python отсутствует — установи через `winget`:**

```powershell
winget install --id Python.Python.3.12 --source winget
```

> Альтернатива — прямой установщик:
> ```powershell
> Invoke-WebRequest -Uri "https://www.python.org/ftp/python/3.12.8/python-3.12.8-amd64.exe" -OutFile "$env:TEMP\python-installer.exe"
> Start-Process -FilePath "$env:TEMP\python-installer.exe" -ArgumentList "/quiet InstallAllUsers=0 PrependPath=1 Include_test=0 Include_pip=1" -Wait
> Remove-Item "$env:TEMP\python-installer.exe"
> ```

**Обнови PATH в текущей сессии:**
```powershell
$env:Path += ";$env:LOCALAPPDATA\Programs\Python\Python312;$env:LOCALAPPDATA\Programs\Python\Python312\Scripts"
```

Проверь:
```powershell
python --version
pip --version
```

**Если `python` или `pip` не найдены — добавь Python в PATH перманентно:**
```powershell
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path", "User") + ";$env:LOCALAPPDATA\Programs\Python\Python312;$env:LOCALAPPDATA\Programs\Python\Python312\Scripts", "User")
```
Закрой и открой PowerShell 7 заново, проверь снова.

---

### 1.4. Переходи к шагу 2.

---

## Шаг 2. Настройка Git

> **Даже если Git уже был установлен — эти настройки нужно проверить (особенно `user.name` и `user.email`).**

### 2.1. Проверь текущие настройки:
```bash
git config --global --list
```

### 2.2. Настрой имя и email.
**Спроси у пользователя актуальные имя и email для Git.** Если пользователь не знает — используй заглушки, но предупреди, что перед push их нужно будет заменить.

```bash
git config --global user.name "Имя Фамилия"
git config --global user.email "email@example.com"
```

### 2.3. Настрой переносы строк.
**Определи ОС по `uname -s` (из шага 0):**

**Mac:**
```bash
git config --global core.autocrlf input
```

**Windows (PowerShell):**
```powershell
git config --global core.autocrlf true
```

### 2.4. Настрой дефолтную ветку:
```bash
git config --global init.defaultBranch main
```

### 2.5. Полезные алиасы (опционально):
```bash
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.lg "log --oneline --graph --all"
```

### 2.6. Отключи пейджер — чтобы команды не зависали с `:`

По умолчанию Git использует пейджер `less` для длинного вывода. Новички видят `:` внизу экрана и думают, что терминал завис. Отключаем глобально:

```bash
git config --global core.pager cat
```

> После этого **ни одна** команда Git больше не будет зависать с `:` — весь вывод пойдёт сразу в терминал.

### 2.7. Финальная проверка:
```bash
git config --global --list
```

---

## Шаг 3. Создание структуры проекта

### 3.1. Выбери директорию для проектов.
Спроси пользователя, в какой папке он хочет держать проекты. Варианты по умолчанию:
- Mac: `~/projects` или `~/dev`
- Windows: `~/projects` или `~/dev`

```bash
mkdir -p ~/projects
cd ~/projects
```

### 3.2. Создай директорию нового проекта.
Спроси пользователя название проекта. По умолчанию — `my-project`.

```bash
mkdir my-project
cd my-project
```

### 3.3. Инициализируй Git-репозиторий:
```bash
git init
```

---

## Шаг 4 (Mac). Виртуальное окружение Python

> ⚠️ **НАПОМИНАНИЕ:** Всегда используй **Homebrew Python**, а не системный.
> Проверь перед началом: `which python3` должен показывать `/opt/homebrew/bin/python3` или `/usr/local/bin/python3`, но **НЕ** `/usr/bin/python3`.

### 4.0. Спроси пользователя, как назвать виртуальное окружение

Задай вопрос: **"Как назвать папку виртуального окружения?"**

**Рекомендация:** назови одним словом — как сам проект. Например, если проект называется `my-project`, то виртуальное окружение логично назвать `my-project` (или коротко `myproject`). Так ты всегда будешь видеть в терминале `(my-project)` и понимать, в каком проекте работаешь.

> Варианты: `.venv` (стандарт, папка скрытая), `venv`, `my-project`, `wiki` — любое одно слово без пробелов.

Запомни ответ пользователя. Далее в командах это имя обозначено как **`<VENV>`** — подставляй его.

---

### 4.1. Создай виртуальное окружение:
```bash
python3 -m venv <VENV>
```

### 4.2. Активируй его:
```bash
source <VENV>/bin/activate
```
> После активации в начале строки терминала должно появиться `(<VENV>)`.

### 4.3. Проверь, что venv использует правильный Python:
```bash
which python
python --version
```
Путь должен быть внутри `<VENV>` (например, `.../my-project/<VENV>/bin/python`), а версия — та, что установлена через Homebrew (3.12.x).

### 4.4. Проверь, что venv ИЗОЛИРОВАН от системного Python:
```bash
pip list
```
Должен показать минимум пакетов (только pip и setuptools). Системные пакеты не должны быть видны.

### 4.5. Обнови pip внутри venv:
```bash
pip install --upgrade pip
```

### 4.6. Переходи к шагу 5.

---

## Шаг 4 (Windows). Виртуальное окружение Python

> **На Windows в PowerShell Python вызывается как `python`**.

### 4.0. Спроси пользователя, как назвать виртуальное окружение

Задай вопрос: **"Как назвать папку виртуального окружения?"**

**Рекомендация:** назови одним словом — как сам проект. Например, если проект называется `my-project`, то виртуальное окружение логично назвать `my-project` (или коротко `myproject`). Так ты всегда будешь видеть в терминале `(my-project)` и понимать, в каком проекте работаешь.

> Варианты: `.venv` (стандарт, папка скрытая), `venv`, `my-project`, `wiki` — любое одно слово без пробелов.

Запомни ответ пользователя. Далее в командах это имя обозначено как **`<VENV>`** — подставляй его.

---

### 4.1. Создай виртуальное окружение:
```powershell
python -m venv <VENV>
```

### 4.2. Активируй его:
```powershell
<VENV>\Scripts\activate
```
> После активации в начале строки терминала должно появиться `(<VENV>)`.

### 4.3. Проверь, что venv использует правильный Python:
```powershell
Get-Command python | Select-Object Source
python --version
```
Путь должен быть внутри `<VENV>` (например, `...\my-project\<VENV>\Scripts\python.exe`).

### 4.4. Проверь, что venv изолирован:
```powershell
pip list
```
Должен показать минимум пакетов (только pip и setuptools).

### 4.5. Обнови pip внутри venv:
```powershell
pip install --upgrade pip
```

### 4.6. Переходи к шагу 5.

---

## Шаг 5. Создание базовых файлов проекта

> **Убедись, что venv активирован** (в строке приглашения видно `(<VENV>)`). Если нет — активируй его (см. шаг 4).

### 5.1. `requirements.txt` — список зависимостей:
```bash
cat > requirements.txt << 'EOF'
# Основные зависимости проекта
# Добавляй нужные пакеты ниже, например:
# requests>=2.31.0
# numpy>=1.26.0
# pandas>=2.2.0
EOF
```

### 5.2. `.gitignore` — исключения для Git:

> ⚠️ **ВАЖНО:** Добавь в `.gitignore` название того виртуального окружения, которое выбрал пользователь на шаге 4.0. Если пользователь выбрал НЕ `.venv` (например, `my-project`) — обязательно укажи это имя в `.gitignore`, иначе папка с venv попадёт в Git-репозиторий.

```bash
cat > .gitignore << 'EOF'
# Виртуальное окружение
<VENV>/
.venv/
venv/
env/

# Кэш Python
__pycache__/
*.py[cod]
*$py.class
*.egg-info/
dist/
build/
*.egg

# Переменные окружения
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Docker
docker-compose.override.yml

# Jupyter
.ipynb_checkpoints/

# Логи
*.log
EOF
```

### 5.3. `main.py` — точка входа:
```bash
cat > main.py << 'EOF'
"""Main entry point for the project."""


def main():
    print("Hello from my-project!")
    print("Python virtual environment is active!")


if __name__ == "__main__":
    main()
EOF
```

### 5.4. Проверь содержимое директории:
```bash
ls -la
```
Должны быть: `<VENV>/`, `.gitignore`, `main.py`, `requirements.txt`.

---

## Шаг 6. Проверка работоспособности

### 6.1. Убедись, что venv активен.
В строке приглашения должно быть `(<VENV>)`. Если нет:
- Mac: `source <VENV>/bin/activate`
- Windows (PowerShell): `<VENV>\Scripts\activate`

### 6.2. Запусти `main.py`:
```bash
python main.py
```
Ожидаемый вывод:
```
Hello from my-project!
Python virtual environment is active!
```

### 6.3. Проверь установку пакетов (тестовая зависимость):
```bash
pip install requests
pip show requests
```

### 6.4. Удали тестовую зависимость:
```bash
pip uninstall requests -y
```

### 6.5. Сохрани актуальный список пакетов:
```bash
pip freeze > requirements.txt
cat requirements.txt
```
> requirements.txt должен быть пустым (или содержать только pip и setuptools).

---

## Шаг 7. Первый коммит

### 7.1. Проверь статус Git:
```bash
git status
```

### 7.2. Добавь все файлы в staging:
```bash
git add .
```

### 7.3. **Критическая проверка** — `<VENV>/` НЕ должен быть в staging:
```bash
git status
```
В списке staged files не должно быть `<VENV>/`. Если `<VENV>/` появился — проверь, что `.gitignore` создан правильно (шаг 5.2) и повтори `git rm -r --cached <VENV>/`.

### 7.4. Сделай коммит:
```bash
git commit -m "Initial commit: project setup"
```

### 7.5. Проверь лог:
```bash
git log --oneline
```
Должен быть ровно один коммит.

---

## Шаг 8. Подключение к удалённому репозиторию

Пользователь **сам** создаёт репозиторий на GitHub/GitLab (через браузер) и даёт тебе ссылку. Твоя задача — подключить локальный проект к этому репозиторию.

Возможны два сценария:

- **Свой проект с нуля** — пользователь создал ПУСТОЙ репозиторий и хочет загрузить в него код. → **Путь A**.
- **Подключение к чужому/существующему проекту** — репозиторий уже создан кем-то другим, там уже есть код. → **Путь B**.

Ты (Cline) определишь сценарий по ответу пользователя.

---

### 8.1. Спроси пользователя

Задай один вопрос:

**"У тебя свой проект с нуля или подключаешься к существующему?"**
   - **Свой с нуля** (я создал пустую репу и хочу загрузить код) → **Путь A**.
   - **Подключаюсь к существующему** (чужой проект, работа в команде) → **Путь B**.

В обоих случаях **попроси пользователя дать ссылку на репозиторий**.

Ссылка выглядит так:
- GitHub: `https://github.com/<владелец>/<название-проекта>.git`
- GitLab: `https://gitlab.com/<владелец>/<название-проекта>.git`

Примеры:
- `https://github.com/ivan/my-project.git` (свой репозиторий)
- `https://github.com/petr/team-project.git` (чужой репозиторий, работа в команде)

> Если пользователь говорит "я не знаю, где ссылка" — попроси открыть страницу репозитория в браузере, нажать зелёную кнопку **`Code`** (GitHub) или синюю **`Clone`** (GitLab), выбрать вкладку **`HTTPS`** и скопировать ссылку.

---

## ПУТЬ A: Свой проект с нуля (загрузка кода в ПУСТОЙ репозиторий)

> Ты выполняешь этот путь, если пользователь создал **пустой** репозиторий (без файлов, без README, без .gitignore) и хочет загрузить туда локальный проект.

**Предварительное условие:** на шагах 3–7 уже создан локальный проект с коммитом.

### A.1. Подключи удалённый репозиторий

```bash
git remote add origin <URL>
```

Замени `<URL>` на ссылку, которую дал пользователь.

### A.2. Отправь код

```bash
git push -u origin main
```

> Команда `git push` может запросить логин и пароль (или токен) от GitHub/GitLab. Попроси пользователя ввести их. Пароль при вводе не отображается — это нормально.
>
> Если пользователь не хочет вводить пароль каждый раз — предложи настроить Git Credential Manager (встроен в Git для Windows и macOS).

### A.3. Проверь результат

```bash
git remote -v
```

Ожидаемый вывод:
```
origin  <URL> (fetch)
origin  <URL> (push)
```

**Попроси пользователя обновить страницу репозитория в браузере** — там должны появиться файлы проекта.

### A.4. Переходи к шагу 9 (финальная проверка).

---

## ПУТЬ B: Подключение к существующему проекту (чужой репозиторий, команда)

> Ты выполняешь этот путь, если репозиторий уже создан кем-то другим. Пользователь **уже** имеет аккаунт на GitHub/GitLab, и создатель **уже** добавил его в коллабораторы (дал доступ). Твоя задача — склонировать репозиторий, развернуть venv и начать работать.

### B.1. Склонируй репозиторий в текущую папку

**Ты уже находишься в рабочей папке** (шаг 3.1 — `~/projects` или другая). Клонируй репозиторий **сюда же** — он появится как подпапка.

```bash
git clone <URL>
```

Замени `<URL>` на ссылку, которую дал пользователь.

> ⚠️ При клонировании Git может запросить **логин и пароль**. Это нормально. Попроси пользователя ввести:
> - **Логин** — email или username от GitHub/GitLab
> - **Пароль** — для GitHub это **Personal Access Token** (не обычный пароль! см. ниже)
>
> **Если пользователь не знает, что такое токен:** попроси зайти на GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token → отметить галочку `repo` → сгенерировать → скопировать. Этот токен используется вместо пароля.
>
> Пароль/токен при вводе в терминале **не отображается** (даже звёздочек нет). Это нормально — просто ввести и нажать Enter.

Git создаст подпапку с названием проекта (например, `my-project`). Перейди в неё:

```bash
cd <название-проекта>
```

> Название папки — последняя часть URL без `.git`. Например, из `https://github.com/petr/team-project.git` получится папка `team-project`.

**Проверь, что ты в правильной папке:**
```bash
pwd && ls -la
```
Ожидаемый вывод:
- `pwd`: `/Users/<имя>/projects/team-project` (Mac) или `C:\Users\<имя>\projects\team-project` (Win)
- Среди файлов: `.gitignore`, `main.py`, `requirements.txt`, `.git/`

> ⚠️ Папки виртуального окружения нет — она в `.gitignore`, и это правильно.

---

### ⚠️ КРИТИЧЕСКИ ВАЖНО: НЕ работай в main-ветке

После клонирования ты находишься в ветке `main`. **НИКОГДА не создавай venv и не вноси изменения напрямую в main.** Это чужая основная ветка, и ломать её нельзя.

Создай **отдельную ветку** для своей работы:

```bash
git checkout -b <твоё-имя-или-задача>
```

Примеры названий: `vladimir`, `fix-bug`, `add-feature`. Используй имя пользователя или описание задачи.

> Теперь все изменения (создание venv, установка пакетов, правки кода) будут в этой ветке, а main останется нетронутым.

---

### B.2. Создай виртуальное окружение

> **Спроси пользователя, как назвать venv** (так же, как в шаге 4.0). Обычно команда договаривается об одном названии. Если пользователь не знает — используй `.venv`.

**Mac:**
```bash
python3 -m venv <VENV>
source <VENV>/bin/activate
```

**Windows (PowerShell):**
```powershell
python -m venv <VENV>
<VENV>\Scripts\activate
```

### B.3. Установи зависимости

```bash
pip install -r requirements.txt
```

Проверь, что всё установилось:
```bash
pip list
```

### B.4. Проверь работоспособность

```bash
python main.py
```

Ожидаемый вывод:
```
Hello from my-project!
Python virtual environment is active!
```

### B.5. Проверь связь с удалённым репозиторием

```bash
git remote -v
```

Ожидаемый вывод:
```
origin  <URL> (fetch)
origin  <URL> (push)
```

### B.6. Переходи к финальной проверке (шаг 9).


---

## Шаг 9. Финальная проверка

Выполни все команды в директории проекта (`~/projects/my-project`):

```bash
# 1. Проверь, что ты в правильной папке
echo "=== Текущая директория ==="
pwd

# 2. Проверь, что venv активен
echo "=== Статус venv ==="
echo "VIRTUAL_ENV=$VIRTUAL_ENV"

# 3. Проверь Python (должен быть внутри .venv)
echo "=== Python ==="
which python
python --version

# 4. Проверь Git
echo "=== Git ==="
git status
git log --oneline

# 5. Проверь Docker
echo "=== Docker ==="
docker --version
docker ps 2>&1 || echo "(Docker запущен, контейнеров нет — это нормально)"

# 6. Проверь содержимое проекта
echo "=== Содержимое проекта ==="
ls -la
```

### Ожидаемые результаты:

| Проверка | Ожидаемый результат |
|---|---|
| `pwd` | `.../projects/my-project` |
| `$VIRTUAL_ENV` | Путь к `<VENV>` (не пустая строка) |
| `which python` | Путь внутри `<VENV>` |
| `python --version` | `Python 3.12.x` |
| `git status` | `On branch main, nothing to commit, working tree clean` |
| `git log --oneline` | Один или несколько коммитов |
| `docker --version` | Версия Docker |
| `docker ps` | Без ошибок (пустая таблица — нормально) |

---

## Итоговая структура проекта

```
~/projects/my-project/
├── .git/              # Git-репозиторий (скрытая папка)
├── .gitignore         # Игнорируемые файлы
├── <VENV>/            # Виртуальное окружение Python (название выбрал пользователь)
├── main.py            # Точка входа
└── requirements.txt   # Список зависимостей
```

---

## Памятка для Cline (ты)

### Всегда помни:

1. **Всегда активируй venv перед работой:**
   - Mac: `source <VENV>/bin/activate`
   - Windows (PowerShell): `<VENV>\Scripts\activate`
   - Если в строке нет `(<VENV>)` — venv не активен.

2. **НИКОГДА не трогай системный Python на Mac:**
   - Системный: `/usr/bin/python3` ← **ЗАПРЕЩЕНО использовать**
   - Homebrew: `/opt/homebrew/bin/python3` ← **Разрешено**
   - Проверяй всегда: `which python3`

3. **Перед любой установкой — проверяй, не установлено ли уже:**
   ```bash
   which <имя_инструмента> && <имя_инструмента> --version
   ```
   На Windows в PowerShell:
   ```powershell
   Get-Command <имя_инструмента> -ErrorAction SilentlyContinue
   ```

4. **Установка новых зависимостей (venv должен быть активен):**
   ```bash
   pip install <package>
   pip freeze > requirements.txt
   ```

5. **Восстановление окружения с нуля (после клонирования репозитория):**
   ```bash
   # Mac
   python3 -m venv <VENV>
   source <VENV>/bin/activate
   pip install -r requirements.txt
   ```
   ```powershell
   # Windows (PowerShell)
   python -m venv <VENV>
   <VENV>\Scripts\activate
   pip install -r requirements.txt
   ```

6. **На Mac используй `python3` и терминал bash/zsh. На Windows — `python` и PowerShell 7.** Определяй по `uname -s`.

7. **`<VENV>/` НИКОГДА не должен попасть в Git-репозиторий.** `.gitignore` это обеспечивает, но всегда проверяй `git status` перед коммитом.

8. **Docker Desktop должен быть запущен** перед использованием команд `docker`.
   - Mac: `open -a Docker`
   - Windows: `Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"`