from playwright.sync_api import sync_playwright
import sys
import shutil
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which('chromium'))
    for width in [390, 1360]:
        t = b.new_page(viewport={'width': width, 'height': 900})
        errors = []
        t.on('pageerror', lambda e: errors.append(str(e)))
        t.set_default_timeout(15000)
        t.goto('http://localhost:' + (sys.argv[1] if len(sys.argv) > 1 else '3000'), wait_until='networkidle', timeout=60000)

        def check():
            assert t.evaluate('document.body.scrollWidth') <= width, t.locator('h1').inner_text()
            assert not errors, errors

        def click(s):
            print(width, s, flush=True)
            t.get_by_role('button', name=s, exact=True).first.click()
            check()

        def go(s):
            click('Inicio')
            click(s)
        check()
        balls = t.locator('.daily .balls button')
        original = balls.all_inner_texts()
        assert len(original) == 6
        t.reload(wait_until='networkidle', timeout=30000)
        assert balls.all_inner_texts() == original
        result = t.locator('article').filter(has_text='3439').first
        assert result.locator('.balls button').all_inner_texts() == ['09','11','20','26','33','38']
        assert '4.830.177.844,80' in result.inner_text()
        click('Ver resultados')
        assert 'Vacante' in result.inner_text()
        click('Inicio')
        if width < 741:
            t.locator('.mobilePicker select').select_option(value='1')
        else:
            click('Loto Plus')
        t.locator('.heading select').select_option(index=0)
        assert '5 sorteos' in t.locator('.snapshot').inner_text()
        t.locator('.ranking').first.click()
        click('Cerrar ✕')
        if width < 741:
            t.locator('.mobilePicker select').select_option(value='3')
        else:
            click('Telekino')
        card = balls.all_inner_texts()
        assert len(set(card)) == 15
        click('Simular cartón')
        click('Simular')
        status = t.locator('[role=status]').inner_text()
        assert 'Telekino' in status and 'Rekino' in status and status.count('aciertos') == 2
        t.locator('select').first.select_option(value='8')
        assert t.locator('.balls button').all_inner_texts() == card
        click('Generar cartón')
        click('Simular')
        assert 'Rekino' in t.locator('[role=status]').inner_text()
        click('Inicio')
        click('Calendario')
        t.locator('.month button:enabled').first.click()
        check()
        click('Inicio')
        click('Diccionario popular')
        t.locator('[type=search]').fill('cachorro')
        t.locator('.tiles button').first.click()
        click('♡ Guardar favorito')
        click('Ir al simulador')
        click('Guardar boleta')
        click('Simular')
        assert 'aciertos' in t.locator('[role=status]').inner_text()
        click('Mis números')
        t.locator('input').first.fill('Mi recuerdo')
        click('Guardar lista')
        click('Resultados')
        t.locator('select').first.select_option('1')
        click('← Anterior')
        click('Siguiente →')
        click('Ver estadísticas')
        t.locator('select').first.select_option('6')
        t.locator('select').nth(2).select_option('0')
        t.locator('.heat button').last.click()
        click('Cerrar ✕')
        t.locator('.timeline button').first.click()
        t.locator('input[type=checkbox]').check()
        click('Combinaciones')
        t.locator('select').first.select_option('0')
        click('Usar favoritos compatibles')
        t.locator('select').last.select_option(index=1)
        click('Generar al azar')
        assert '2 combinaciones' in t.locator('article [role=status]').inner_text()
        click('Guardar')
        click('Guardar')
        click('Comparar guardadas →')
        for i in range(2):
            t.locator('.choice').nth(i).click()
        assert t.locator('progress').count() > 1
        go('Máquina del tiempo')
        t.locator('input').first.fill('2026-01-01')
        go('Curiosidades')
        t.locator('summary').first.click()
        go('Fuentes')
        go('Descubrí tu número')
        t.locator('input').first.fill('Rosa')
        t.locator('.balls button').first.click()
        click('Siguiente →')
        click('Cerrar ✕')
        click('Accesibilidad')
        click('130%')
        click('Usar modo oscuro')
        t.reload(wait_until='networkidle', timeout=30000)
        click('Mis números')
        assert 'Mi recuerdo' in t.locator('main').inner_text()
        click('Eliminar lista')
        click('Inicio')
        check()
        t.close()
