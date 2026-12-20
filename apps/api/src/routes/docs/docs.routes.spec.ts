import { afterAll, expect, it } from 'vitest'
import { app } from '../../app'
import { closeDb } from '../../db'

afterAll(() => closeDb())

it('serves the API reference and its assets to anonymous reviewers while protecting room records', async () => {
  const reference = await app.request('/docs')
  expect(reference.status).toBe(200)
  expect(reference.headers.get('content-type')).toContain('text/html')
  const html = await reference.text()
  expect(html).toContain('De Mansion Desk API reference')
  for (const [asset, contentType] of [['swagger-ui.css', 'text/css'], ['swagger-ui-bundle.js', 'text/javascript']]) {
    const response = await app.request(`/docs/${asset}`)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain(contentType)
  }
  expect((await app.request('/rooms/list')).status).toBe(401)
})
