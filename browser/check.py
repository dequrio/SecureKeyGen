"""Run against the unpacked build in a temporary Chromium profile."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as work, sync_playwright() as pw:
    path = Path(work) / 'extension'
    with ZipFile(next(Path('dist').glob('*.zip'))) as archive:
        archive.extractall(path)
    context = pw.chromium.launch_persistent_context(
        str(Path(work) / 'profile'), channel='chromium', headless=True,
        args=[f'--disable-extensions-except={path}', f'--load-extension={path}'])
    worker = (context.service_workers or [context.wait_for_event('serviceworker')])[0]
    origin = worker.url.rsplit('/', 1)[0]
    page = context.new_page()
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(error.name))
    page.goto(origin + '/popup.html')
    page.bring_to_front()
    page.wait_for_function("document.querySelector('output').textContent.length === 20")
    assert page.evaluate('chrome.runtime.getManifest().version') == json.loads((path / 'manifest.json').read_text())['version']
    print('Manifest and worker loaded')
    for f in range(6):
        page.select_option('#format', index=f)
        for s in range(5):
            page.select_option('#sep', index=s)
            assert page.eval_on_selector('output','el => el.scrollWidth <= el.clientWidth')
    page.click('#new')
    page.click('#copy')
    page.get_by_text('Скопировано', exact=True).wait_for()
    page.reload()
    page.wait_for_function("document.querySelector('output').textContent.length === 24")
    assert page.evaluate("document.querySelector('#format').selectedIndex === 5 && document.querySelector('#sep').selectedIndex === 4")
    assert sorted(page.evaluate("async () => Object.keys(await chrome.storage.local.get(null))")) == ['format','sep']
    assert not errors
    print('30 popup layouts, copy acknowledgement and persisted preferences passed')

    # Exercise the actual fill function in a synthetic document. This does
    # not test the browser context menu or the activeTab gesture.
    url = 'https://securekeygen.test/signup'
    page.route(url, lambda route: route.fulfill(content_type='text/html', body=
        '<input type=password autocomplete=new-password><input type=password autocomplete=current-password>'))
    page.goto(url)
    context.grant_permissions(['clipboard-write','clipboard-read'], origin='https://securekeygen.test')
    source = (path / 'fill.mjs').read_text(encoding='utf-8').replace('export async function fill','async function fill',1)
    page.add_script_tag(content=source)
    page.locator('input').first.click()
    assert page.evaluate("fill('test-only',location.href)") == ''
    assert page.evaluate("async () => (await navigator.clipboard.readText()) === 'test-only'")
    assert page.evaluate("fill('other',location.href)")
    assert page.locator('input').first.input_value() == 'test-only'
    page.locator('input').last.click()
    assert page.evaluate("fill('other',location.href)")
    assert page.locator('input').last.input_value() == ''
    assert not errors
    print('Synthetic HTTPS field, clipboard, non-overwrite and current-password checks passed')
    context.close()
