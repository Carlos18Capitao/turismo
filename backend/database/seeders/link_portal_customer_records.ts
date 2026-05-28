import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Customer from '#models/customer'
import { splitDisplayName } from '#utils/split_display_name'

/**
 * Creates CRM rows for portal users that only have the `client` role and no `customers.user_id` yet.
 * Run once from the `backend/` folder (app root):
 * `node ace db:seed --files database/seeders/link_portal_customer_records`
 */
export default class LinkPortalCustomerRecordsSeeder extends BaseSeeder {
  async run() {
    if (process.env.NODE_ENV === 'test') {
      return
    }

    const users = await User.query().preload('roles')

    for (const user of users) {
      const names = user.roles.map((r) => r.name)
      const onlyClient = names.length === 1 && names[0] === 'client'
      if (!onlyClient) continue

      const linked = await Customer.query().where('userId', user.id).first()
      if (linked) continue

      const emailConflict = await Customer.query().where('email', user.email).first()
      if (emailConflict) {
        console.warn(
          `[link_portal_customer_records] Skip user ${user.id}: email ${user.email} already on another customer row`
        )
        continue
      }

      const { firstName, lastName } = splitDisplayName(user.name)

      await Customer.create({
        firstName,
        lastName,
        email: user.email,
        phone: '-',
        segment: 'new',
        preferences: {},
        totalBookings: 0,
        totalSpent: 0,
        averageRating: 0,
        loyaltyPoints: 0,
        lastActivityAt: user.createdAt,
        notes: 'Registo via portal (ficha CRM criada por migração de dados)',
        userId: user.id,
      })

      console.info(`[link_portal_customer_records] Linked ${user.email}`)
    }
  }
}
