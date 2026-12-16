import { expect, test } from '@playwright/test'

test('catálogo: 12 productos por página y filtros en la URL', async ({ page }) => {
  await page.goto('/productos')
  await expect(page.getByRole('article')).toHaveCount(12)
  await page.getByRole('searchbox', { name: 'Buscar productos' }).fill('phone')
  await expect(page).toHaveURL(/q=phone/)
  await expect(page.getByRole('heading', { name: /Resultados para/ })).toBeVisible()
  await page.getByRole('button', { name: 'Mayor precio' }).click()
  await expect(page).toHaveURL(/orden=precio-desc/)
})

test('detalle inexistente muestra 404 con enlace al catálogo', async ({ page }) => {
  await page.goto('/productos/999999')
  await expect(page.getByRole('heading', { name: 'Este producto se fue volando' })).toBeVisible()
  const back = page.getByRole('link', { name: 'Ir al catálogo', exact: true })
  await back.waitFor()
  await back.click()
  await expect(page).toHaveURL(/\/productos$/)
})

test('compra completa: agregar, validar y confirmar', async ({ page }) => {
  await page.goto('/productos/1')
  await page.getByRole('button', { name: 'Agregar una unidad' }).click()
  await page.getByRole('button', { name: 'Agregar al carrito' }).click()
  await expect(page.getByRole('button', { name: /Abrir tu carrito, 2 unidades/ })).toBeVisible()

  await page.goto('/checkout')
  const confirm = page.getByRole('button', { name: /Confirmar pedido/ }).first()
  await page.getByLabel('Correo').fill('ana@')
  await page.getByLabel('Teléfono').fill('300 12')
  await page.getByLabel('Nombre completo').click()
  await expect(page.getByText('Revisa el formato del correo')).toBeVisible()
  await expect(page.getByText('Escribe un celular de 10 dígitos.')).toBeVisible()

  await page.getByLabel('Nombre completo').fill('Ana María Gómez')
  await page.getByLabel('Correo').fill('ana@correo.com')
  await page.getByLabel('Teléfono').fill('3001234567')
  await page.getByLabel('Dirección').fill('Calle 45 # 12-30')
  await page.getByLabel('Ciudad').fill('Medellín')
  await page.getByText('Contraentrega').click()
  await confirm.click()
  await expect(page.getByRole('heading', { name: /Pedido confirmado/ })).toBeVisible()
  await expect(page.getByText(/Pedido #\d+/)).toBeVisible()
  await expect(page.getByRole('button', { name: /Abrir tu carrito, 0 unidades/ })).toBeVisible()
})

test('checkout con el carrito vacío redirige al catálogo', async ({ page }) => {
  await page.goto('/checkout')
  await expect(page).toHaveURL(/\/productos$/)
})

test('capturas responsive', async ({ page }, info) => {
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/productos')
    await expect(page.getByRole('article').first()).toBeVisible()
    await page.waitForTimeout(1200)
    await page.screenshot({
      path: `test-results/capturas/${info.project.name}-${width}.png`,
      fullPage: true,
    })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow, `sin scroll horizontal a ${width}px`).toBeLessThanOrEqual(0)
  }
})

test('el panel del carrito devuelve el foco al botón al cerrarse con Escape', async ({ page }) => {
  await page.goto('/productos')
  const cart = page.getByRole('button', { name: /Abrir tu carrito/ })
  await cart.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(cart).toBeFocused()
})

test('escribir y elegir una categoría enseguida aplica ambas cosas', async ({ page }) => {
  await page.goto('/productos')
  await page.getByLabel('Buscar productos').fill('lamp')
  await page
    .getByRole('group', { name: 'Filtrar por categoría' })
    .getByRole('button', { name: 'Decoración' })
    .click()
  await expect(page).toHaveURL(/q=lamp/)
  await expect(page).toHaveURL(/categoria=home-decoration/)
  await page.waitForTimeout(600)
  await expect(page).toHaveURL(/categoria=home-decoration/)
})
