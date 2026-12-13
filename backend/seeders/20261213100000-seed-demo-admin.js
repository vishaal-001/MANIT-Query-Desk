const bcrypt = require('bcryptjs')

module.exports = {
  async up(queryInterface) {
    if ((process.env.NODE_ENV || 'development') === 'production') {
      throw new Error('Demonstration admin seeding is disabled in production.')
    }

    const email = String(process.env.DEMO_ADMIN_EMAIL || '').trim().toLowerCase()
    const password = process.env.DEMO_ADMIN_PASSWORD
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Set DEMO_ADMIN_EMAIL to a valid local administrator email.')
    }
    if (!password || password.length < 12) {
      throw new Error('Set DEMO_ADMIN_PASSWORD to a local password of at least 12 characters.')
    }

    const existing = await queryInterface.rawSelect('Users', { where: { email } }, ['id'])
    if (existing) throw new Error('The demonstration administrator email already exists.')

    const now = new Date()
    await queryInterface.bulkInsert('Users', [{
      name: 'Demonstration Administrator',
      email,
      password: await bcrypt.hash(password, 12),
      role: 'admin',
      department: process.env.DEMO_ADMIN_DEPARTMENT || 'cs',
      active_status: true,
      email_verified: true,
      registration_status: 'approved',
      email_verified_at: now,
      approval_decided_at: now,
      createdAt: now,
      updatedAt: now,
    }])
  },

  async down(queryInterface) {
    const email = String(process.env.DEMO_ADMIN_EMAIL || '').trim().toLowerCase()
    if (email) await queryInterface.bulkDelete('Users', { email, role: 'admin' })
  },
}
