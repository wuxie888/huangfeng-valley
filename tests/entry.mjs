// Use actual title-screen controls for both packed and development builds.
// Leave the caller at the first automatic invocation of the token.
export async function enterFromTitle(page, { touch = false, skip = true, key } = {}) {
  const hit = (selector) => (touch ? page.tap(selector) : page.click(selector))
  await page.waitForSelector('body[data-home="title"][data-phase="hidden"]')
  await page.waitForSelector('#enterValley:enabled', { timeout: 50000 })
  if (key) {
    await page.focus('#enterValley')
    await page.keyboard.press(key)
  } else await hit('#enterValley')
  await page.waitForSelector('body[data-home="descent"]', { timeout: 12000 })
  if (skip) await hit('#skipDescent')
  await page.waitForSelector('body:not([data-home])[data-phase="reveal"]', {
    timeout: skip ? 10000 : 60000,
  })
}
