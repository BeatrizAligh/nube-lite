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

test('compra completa: buscar, agregar, validar y confirmar', async ({ page }) => {
  await page.goto('/productos')
  await page.getByLabel('Buscar productos').fill('mascara')
  await expect(page).toHaveURL(/q=mascara/)
  await page.getByRole('link', { name: /Essence Mascara Lash Princess/ }).click()
  await expect(page).toHaveURL(/\/productos\/1$/)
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

test('«Todo» justo después de escribir limpia el campo y la búsqueda', async ({ page }) => {
  await page.goto('/productos')
  const input = page.getByLabel('Buscar productos')
  await input.fill('mochila')
  await page
    .getByRole('group', { name: 'Filtrar por categoría' })
    .getByRole('button', { name: 'Todo' })
    .click()
  await page.waitForTimeout(600)
  await expect(input).toHaveValue('')
  await expect(page).not.toHaveURL(/q=/)
})

test('el pedido solo envía productos y cantidades, sin datos personales', async ({ page }) => {
  let body = ''
  await page.route('**/api/carts/add', async (route) => {
    body = route.request().postData() ?? ''
    await route.fulfill({
      json: { id: 77, total: 9.99, discountedTotal: 8.94, totalProducts: 1, totalQuantity: 1 },
    })
  })
  await page.goto('/productos/1')
  await page.getByRole('button', { name: 'Agregar al carrito' }).click()
  await page.goto('/checkout')
  await page.getByLabel('Nombre completo').fill('Ana Prueba')
  await page.getByLabel('Correo').fill('ana@example.com')
  await page.getByLabel('Teléfono').fill('3001234567')
  await page.getByLabel('Dirección').fill('Calle 1 # 2-3')
  await page.getByLabel('Ciudad').fill('Bogotá')
  await page.getByText('Contraentrega').click()
  await page
    .getByRole('button', { name: /Confirmar pedido/ })
    .first()
    .click()
  await expect(page).toHaveURL(/confirmacion/)
  expect(JSON.parse(body)).toEqual({ userId: 1, products: [{ id: 1, quantity: 1 }] })
  expect(body).not.toMatch(/Ana|example\.com|3001234567|Calle|Bogot/)
})
