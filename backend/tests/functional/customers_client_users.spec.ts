import { test } from '@japa/runner'

test.group('customers client users', () => {
  test('POST /customers creates user with client role when admin sends password', async ({
    client,
    assert,
  }) => {
    const login = await client.post('/api/v1/auth/login').json({
      email: 'admin@local.test',
      password: 'admin123',
    })
    login.assertStatus(200)
    const token = login.body().access_token as string

    const email = `crm-${Date.now()}@local.test`
    const password = 'secret12'

    const res = await client
      .post('/api/v1/customers')
      .header('authorization', `Bearer ${token}`)
      .json({
        firstName: 'Ana',
        lastName: 'Teste',
        email,
        phone: '+351910000000',
        password,
      })

    res.assertStatus(201)
    const body = res.body()
    assert.exists(body.id)
    assert.exists(body.userId)

    const loginClient = await client.post('/api/v1/auth/login').json({ email, password })
    loginClient.assertStatus(200)
  })

  test('POST /users rejects client role for staff', async ({ client }) => {
    const login = await client.post('/api/v1/auth/login').json({
      email: 'admin@local.test',
      password: 'admin123',
    })
    login.assertStatus(200)
    const token = login.body().access_token as string

    const rolesRes = await client.get('/api/v1/roles').header('authorization', `Bearer ${token}`)
    rolesRes.assertStatus(200)
    const body = rolesRes.body()
    const roles = (body.data ?? body) as Array<{ id: string; name: string }>
    const roleRows = Array.isArray(roles) ? roles : []
    const clientRole = roleRows.find((r) => r.name === 'client')
    if (!clientRole) throw new Error('seed missing client role')

    const res = await client
      .post('/api/v1/users')
      .header('authorization', `Bearer ${token}`)
      .json({
        name: 'No Client',
        email: `staff-${Date.now()}@local.test`,
        roleId: clientRole.id,
      })

    res.assertStatus(422)
  })
})
