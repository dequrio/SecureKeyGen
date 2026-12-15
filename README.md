# SecureKeyGen · Chrome 2.1.0

**Предварительная версия для тестирования** · [English](#english) · [Проверка в Chrome](TESTING.md)

Генератор групповых паролей для Chrome. По умолчанию это три группы по шесть знаков с дефисами. Одна цифра и одна заглавная буква попадают в разные группы. Буквы не повторяются даже при смене регистра. Доступны шесть форматов и пять вариантов разделителя, включая отсутствие разделителя.

## Установка

1. Скачай [ZIP этой ветки](https://github.com/dequrio/SecureKeyGen/archive/refs/heads/feature/chrome-extension.zip) и распакуй в постоянную папку.
2. Открой `chrome://extensions`, включи режим разработчика и нажми «Загрузить распакованное расширение».
3. Выбери **папку extension** с файлом manifest.json. Закрепи расширение на панели Chrome.

Открой окно расширения, выбери формат и скопируй пароль. При следующем открытии появится новый. На доверенной странице HTTPS можно щёлкнуть внутри пустого поля нового пароля и правой кнопкой вызвать команду SecureKeyGen. Для подтверждения используй Ctrl+V. Повторный запуск создаёт другой пароль. При появлении знака ! наведи курсор на значок расширения. Если сайт блокирует вставку, используй окно расширения.

## Данные и разрешения

- Генерация происходит локально через Web Crypto. Оценка в битах равна округлённому вниз логарифму по основанию 2 числа возможных результатов при известных настройках.
- storage сохраняет два индекса настроек. Расширение не ведёт историю паролей, не читает буфер обмена и не отправляет сетевые запросы.
- contextMenus добавляет команду для редактируемых полей. activeTab и scripting позволяют по команде проверить активное поле и вставить пароль. Постоянного доступа к сайтам нет.
- Сайт может прочитать вставленный пароль. Системная история буфера обмена может сохранить его. Сохрани пароль в менеджере до закрытия окна и очисти буфер при необходимости.

## English

SecureKeyGen is a local grouped password generator for Chrome. This preview uses Web Crypto and rejection sampling. Extract this branch, enable Developer mode at chrome://extensions and load the **extension** directory. Open the toolbar popup to generate and copy a password. On trusted HTTPS pages, focus an empty new password field and select SecureKeyGen from its context menu to generate, copy and fill. Paste to confirm. The site can read the inserted value and clipboard history may retain it. Save passwords in a password manager.

The extension stores only format and separator preferences. No telemetry or persistent site access. The legacy Python script in the repository root uses the standard random module and should not be used for real credentials. It is separate from the extension.

## Tests and feedback

Node.js 24, no installation step. Run from the repository root.

```sh
node tests/check.mjs
node tests/popup.mjs
node tests/fill.mjs
node tests/worker.mjs
```

The generator tests check format invariants. UI, field and service worker tests use mocks. Live Chrome verification is pending. See [manual checklist](TESTING.md). Please report reproducible bugs in [Issues](https://github.com/dequrio/SecureKeyGen/issues) without passwords, keys or personal data.

[GPL-3.0](LICENSE) · tr0llik

## Сборка расширения

В [GitHub Actions](https://github.com/dequrio/SecureKeyGen/actions/workflows/chrome.yml) выбери успешный запуск нужной ветки. В разделе Artifacts скачай SecureKeyGen-<версия>.zip в течение 30 дней. Распакуй его и выбери саму распакованную папку в Chrome. В архиве сборки manifest.json находится в корне. Для архива исходников используй вложенную папку extension.

Для локальной сборки после тестов запусти `python3 build.py` из корня проекта. Скрипт проверит состав файлов и создаст ZIP в папке dist.
