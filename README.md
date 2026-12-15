<div align="center">
  <img src="extension/128.png" width="84" alt="SecureKeyGen">
  <h1>SecureKeyGen</h1>
  <p>Локальный генератор паролей для Chrome · Local password generator for Chrome</p>
  <a href="https://github.com/dequrio/SecureKeyGen/actions/workflows/chrome.yml?query=branch%3Afeature%2Fchrome-extension"><img alt="Chrome CI" src="https://github.com/dequrio/SecureKeyGen/actions/workflows/chrome.yml/badge.svg?branch=feature%2Fchrome-extension"></a>
  <a href="CHANGELOG.md"><img alt="Preview 2.1.0" src="https://img.shields.io/badge/preview-2.1.0-60EAC2"></a>
  <a href="LICENSE"><img alt="GPL 3.0" src="https://img.shields.io/badge/license-GPL--3.0-52637A"></a>
  <p><a href="#english">English</a> · <a href="TESTING.md">Проверка в Chrome</a> · <a href="CONTRIBUTING.md">Участие</a> · <a href="SECURITY.md">Безопасность</a></p>
</div>

SecureKeyGen создаёт пароль на устройстве. По умолчанию это три группы по шесть знаков с дефисами. Одна заглавная буква и одна цифра всегда находятся в разных группах. Буквы не повторяются даже при смене регистра.

**Версия для тестирования.** Проверки генератора и имитации браузерных действий автоматизированы. Проверка в самом Chrome ещё не завершена. Старый файл `password_generator.py` использует модуль `random`. Не используй его для настоящих паролей. Расширение работает отдельно через Web Crypto.

## Установка

1. [Скачай исходники расширения](https://github.com/dequrio/SecureKeyGen/archive/refs/heads/feature/chrome-extension.zip) и распакуй в постоянную папку.
2. Открой `chrome://extensions`, включи режим разработчика и нажми «Загрузить распакованное расширение».
3. Выбери папку **extension** с файлом `manifest.json`. Закрепи значок ключа на панели Chrome.

Если скачал готовый ZIP из раздела **Artifacts** успешной [сборки GitHub Actions](https://github.com/dequrio/SecureKeyGen/actions/workflows/chrome.yml), выбери саму распакованную папку. В такой сборке манифест лежит в корне. Архивы хранятся 30 дней.

## Как пользоваться

| Задача | Действие |
| --- | --- |
| Создать пароль | Нажми на ключ, выбери один из шести форматов и пяти вариантов разделителя. Нажми «Скопировать». |
| Заполнить поле | На доверенной странице HTTPS установи курсор в пустое поле нового пароля. Нажми правой кнопкой и выбери SecureKeyGen. |
| Подтвердить пароль | Нажми Ctrl+V или ⌘V. Повторный запуск генератора создаст другой пароль. |
| Разобраться со значком ! | Наведи мышь на ключ и прочитай подсказку. Если сайт блокирует команду, скопируй пароль из окна расширения. |

Сохрани пароль в менеджере паролей. При открытии окна создаётся новый пароль. Сайт видит вставленное значение, а история буфера обмена операционной системы может сохранить копию.

## Что доступно расширению

- `storage` хранит настройки формата и разделителя. Истории паролей нет.
- `contextMenus` добавляет команду для редактируемых полей. Тип активного поля проверяется после выбора команды.
- `activeTab` и `scripting` дают временный доступ для заполнения поля по твоей команде. Расширение не запрашивает постоянного доступа ко всем сайтам.
- Генератор использует Web Crypto. Оценка в битах равна округлённому вниз двоичному логарифму числа возможных результатов при известных настройках. Расширение не читает буфер обмена и не отправляет сетевые запросы.

## English

SecureKeyGen generates passwords locally with Web Crypto. The default has three groups of six characters, with a single digit and uppercase letter in different groups. Letters never repeat, ignoring case. This preview has automated checks and simulated browser tests. Live Chrome verification is pending.

[Download the source ZIP](https://github.com/dequrio/SecureKeyGen/archive/refs/heads/feature/chrome-extension.zip), extract it, enable Developer mode at `chrome://extensions` and load the **extension** folder. For a build from Actions, load the extracted folder containing `manifest.json` directly.

Open the toolbar popup to generate and copy a password. On trusted HTTPS pages, focus an empty new password field and select SecureKeyGen from its context menu. Paste to confirm. Save the result in a password manager before closing the popup. The site can read inserted values and clipboard history may retain copies.

Only preferences are stored. No telemetry or persistent site access. Avoid the separate legacy Python script for real credentials. See [testing and contributions](CONTRIBUTING.md), [security reporting](SECURITY.md) and [GPL-3.0](LICENSE).
