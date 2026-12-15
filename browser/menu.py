"""Desktop integration check. Run only on an isolated Xvfb display."""
import csv
import io
import os
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

shots = Path("ui-check")
shots.mkdir(exist_ok=True)
def choose_command(page):
    page.wait_for_timeout(650)
    subprocess.run(["import","-window","root",str(shots/"menu.png")],check=True)
    data = subprocess.check_output(["tesseract",str(shots/"menu.png"),"stdout",
                                    "-l","eng+rus","--psm","11","tsv"],text=True)
    matches = [r for r in csv.DictReader(io.StringIO(data),delimiter="\t")
               if 'securekeygen' in re.sub('[^a-z]','',r['text'].lower())]
    if len(matches)!=1:
        raise RuntimeError("Expected one SecureKeyGen menu command, found "+str(len(matches)))
    item = matches[0]
    x = int(item['left'])+int(item['width'])//2
    y = int(item['top'])+int(item['height'])//2
    subprocess.run(["xdotool","mousemove",str(x),str(y),"click","1"],check=True)
    print("Selected native SecureKeyGen menu item",flush=True)

with TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'extension'
    with ZipFile(next(Path('dist').glob('*.zip'))) as archive:
        archive.extractall(path)
    c=pw.chromium.launch_persistent_context(str(Path(work)/'profile'),
        executable_path=os.environ["TEST_CHROME"],headless=False,no_viewport=True,
        args=['--window-size=1280,950','--window-position=0,0','--force-device-scale-factor=1',
              f'--disable-extensions-except={path}',f'--load-extension={path}'])
    print(c.browser.version,flush=True)
    w=(c.service_workers or [c.wait_for_event('serviceworker',timeout=15000)])[0]
    p=c.new_page()
    p.set_default_timeout(8000)
    p.goto(w.url.rsplit('/',1)[0]+'/popup.html')
    p.wait_for_function("document.querySelector('output').textContent.length === 20")
    p.locator('body').screenshot(path=shots/'popup.png',style='output {filter:blur(8px)}')
    p.click('#new')
    p.click('#copy')
    p.get_by_text('Скопировано',exact=True).wait_for()
    url='https://form.test/signup'
    p.route(url,lambda r:r.fulfill(content_type='text/html',body="""<!doctype html>
    <title>Registration test</title><style>body{margin:100px;font:18px Arial}input{display:block;width:300px;padding:12px;margin:12px 0}</style>
    New password<input type=password autocomplete=new-password>
    Confirm password<input type=password autocomplete=new-password>"""))
    p.goto(url)
    p.bring_to_front()
    first,second=p.locator('input').all()
    first.click()
    first.click(button='right')
    choose_command(p)
    p.wait_for_function("document.querySelector('input').value.length===20")
    assert re.fullmatch(r'[a-zA-Z2-9]{6}(-[a-zA-Z2-9]{6}){2}',first.input_value())
    second.click()
    p.keyboard.press('Control+v')
    p.wait_for_function("document.querySelectorAll('input')[1].value.length===20")
    assert first.input_value()==second.input_value()
    print("PASS native menu filled new password and Ctrl+V matched",flush=True)
    p.screenshot(path=shots/'filled.png')
    c.close()
