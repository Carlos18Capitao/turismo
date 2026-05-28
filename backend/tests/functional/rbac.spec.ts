import { test } from '@japa/runner'

test.group('rbac', () => {
  test('me without token is 401', async ({ client }) => {
    const res = await client.get('/api/v1/auth/me')
    res.assertStatus(401)
  })
})
