import { test } from '@japa/runner'

test.group('auth', () => {
  test('login returns access_token', async ({ client }) => {
    const email = `login-${Date.now()}@local.test`
    const password = 'admin123'

    const register = await client.post('/api/v1/auth/register').json({
      name: 'Login Test',
      email,
      password,
    })
    register.assertStatus(201)

    const res = await client.post('/api/v1/auth/login').json({ email, password })

    res.assertStatus(200)
    res.assertBodyContains({ token_type: 'Bearer' })
    res.assertBodyContains({ user: { email } })
  })

  test('register creates linked CRM customer row', async ({ client, assert }) => {
    const email = `portal-crm-${Date.now()}@local.test`
    const password = 'secret12'

    const register = await client.post('/api/v1/auth/register').json({
      name: 'Maria Santos Silva',
      email,
      password,
    })
    register.assertStatus(201)

    const adminLogin = await client.post('/api/v1/auth/login').json({
      email: 'admin@local.test',
      password: 'admin123',
    })
    adminLogin.assertStatus(200)
    const token = adminLogin.body().access_token as string

    const list = await client
      .get('/api/v1/customers?perPage=500')
      .header('authorization', `Bearer ${token}`)
    list.assertStatus(200)

    const rows = list.body().data as Array<{ email: string; userId?: string | null }>
    const row = rows.find((c) => c.email === email)
    assert.exists(row, 'customer row exists')
    assert.exists(row?.userId)
  })

  test('can change password and login with new password', async ({ client }) => {
    const email = `pw-change-${Date.now()}@local.test`
    const oldPassword = 'oldpass123'
    const newPassword = 'newpass123'

    const register = await client.post('/api/v1/auth/register').json({
      name: 'PW Change',
      email,
      password: oldPassword,
    })
    register.assertStatus(201)

    const login = await client.post('/api/v1/auth/login').json({ email, password: oldPassword })
    login.assertStatus(200)
    const token = login.body().access_token as string

    const change = await client
      .patch('/api/v1/auth/change-password')
      .header('authorization', `Bearer ${token}`)
      .json({ currentPassword: oldPassword, newPassword })
    change.assertStatus(200)

    const loginWithOld = await client.post('/api/v1/auth/login').json({ email, password: oldPassword })
    loginWithOld.assertStatus(401)

    const loginWithNew = await client.post('/api/v1/auth/login').json({ email, password: newPassword })
    loginWithNew.assertStatus(200)
  })
})
