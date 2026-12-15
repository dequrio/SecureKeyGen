# Как помочь SecureKeyGen

Для начала можно пройти [проверку в Chrome](TESTING.md), уточнить инструкцию или предложить улучшение в [Issues](https://github.com/dequrio/SecureKeyGen/issues). Проблемы безопасности описывай только по [этой инструкции](SECURITY.md).

## Изменения кода

Пока расширение разрабатывается в `feature/chrome-extension`, используй эту ветку как основу и цель pull request. В своём форке создай рабочую ветку от неё. Само расширение лежит в `extension/`. Для запуска тестов нужны Node.js 24 и Python 3.10+ для сборки. Дополнительные пакеты устанавливать не нужно.

Из корня репозитория выполни команды по очереди. В Windows вместо python3 можно использовать py -3.

```sh
node tests/check.mjs
node tests/popup.mjs
node tests/fill.mjs
node tests/worker.mjs
python3 build.py
```

Первая проверка охватывает 30 комбинаций настроек. Следующие три используют имитацию браузерных API. Сборка создаёт ZIP в `dist/`. Если добавляешь файл в расширение, проверь список файлов в `build.py`. Для изменений интерфейса проверь распакованную сборку по [чек-листу](TESTING.md).

В pull request опиши задачу, изменение и результаты проверок. Отдельно укажи новые разрешения, изменения хранения данных и то, что не удалось проверить. Для исправления ошибки добавь тест, который воспроизводит исходную проблему. Не коммить ZIP, личные данные или пароли.

## English

Base your branch and target your pull request on `feature/chrome-extension` while the preview lives there. Run the five commands above with Node.js 24 and Python 3.10+. Test browser changes in Chrome. Describe the problem, tests, limitations and any permission or storage changes. Use synthetic data only. See [security reporting](SECURITY.md) for sensitive issues.
