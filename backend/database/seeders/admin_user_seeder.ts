import { BaseSeeder } from '@adonisjs/lucid/seeders'
import hash from '@adonisjs/core/services/hash'
import User from '#models/user'
import Role from '#models/role'

export default class AdminUserSeeder extends BaseSeeder {
  async run() {
    const adminRole = await Role.firstOrCreate(
      { name: 'admin' },
      { name: 'admin', description: 'Administrador', color: '#ef4444', isSystem: true }
    )

    const user = await User.updateOrCreate(
      { email: 'admin@local.test' },
      {
        email: 'admin@local.test',
        name: 'Admin',
        passwordHash: await hash.make('admin123'),
        status: 'active',
      }
    )

    await user.related('roles').sync([adminRole.id])
  }
}
