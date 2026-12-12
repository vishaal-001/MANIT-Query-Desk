'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    if (process.env.NODE_ENV === 'production') throw new Error('Development account seeding is disabled in production.');
    const accounts = [
      ['dev.student@manit.ac.in', 'student', process.env.DEV_STUDENT_PASSWORD, 'cs'],
      ['dev.faculty@manit.ac.in', 'faculty', process.env.DEV_FACULTY_PASSWORD, 'cs'],
      ['dev.hod@manit.ac.in', 'hod', process.env.DEV_HOD_PASSWORD, 'cs'],
      ['dev.admin@manit.ac.in', 'admin', process.env.DEV_ADMIN_PASSWORD, 'cs'],
    ];
    if (accounts.some(([, , password]) => !password || password.length < 8)) throw new Error('Set all DEV_*_PASSWORD environment variables before seeding development accounts.');
    const now = new Date();
    for (const [email, role, password, department] of accounts) {
      const existing = await queryInterface.rawSelect('Users', { where: { email } }, ['id']);
      if (!existing) await queryInterface.bulkInsert('Users', [{ name: `Development ${role}`, email, password: await bcrypt.hash(password, 12), role, department, active_status: true, createdAt: now, updatedAt: now }]);
    }
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', { email: ['dev.student@manit.ac.in', 'dev.faculty@manit.ac.in', 'dev.hod@manit.ac.in', 'dev.admin@manit.ac.in'] });
  },
};
