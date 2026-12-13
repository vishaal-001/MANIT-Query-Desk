"use strict";

const bcrypt = require("bcryptjs");

module.exports = {
  async up(queryInterface) {
    if ((process.env.NODE_ENV || "development") === "production")
      throw new Error("Development account seeding is disabled in production.");
    const accounts = [
      [
        "student@manit.ac.in",
        "student",
        process.env.DEV_STUDENT_PASSWORD,
        "cs",
      ],
      [
        "faculty@manit.ac.in",
        "faculty",
        process.env.DEV_FACULTY_PASSWORD,
        "cs",
      ],
      ["hod@manit.ac.in", "hod", process.env.DEV_HOD_PASSWORD, "cs"],
      ["admin@manit.ac.in", "admin", process.env.DEV_ADMIN_PASSWORD, "cs"],
    ];
    if (accounts.some(([, , password]) => !password || password.length < 8))
      throw new Error(
        "Set all DEV_*_PASSWORD environment variables before seeding development accounts.",
      );
    const now = new Date();
    for (const [email, role, password, department] of accounts) {
      const existing = await queryInterface.rawSelect(
        "Users",
        { where: { email } },
        ["id"],
      );
      if (!existing) {
        await queryInterface.bulkInsert("Users", [
          {
            name: `Development ${role}`,
            email,
            password: await bcrypt.hash(password, 12),
            role,
            department,
            active_status: true,
            email_verified: role === "student",
            registration_status: "approved",
            email_verified_at: role === "student" ? now : null,
            createdAt: now,
            updatedAt: now,
          },
        ]);
      } else {
        const updates = { active_status: true, department, updatedAt: now };
        if (role === "student")
          Object.assign(updates, {
            email_verified: true,
            email_verified_at: now,
            registration_status: "approved",
            rejection_reason: null,
          });
        await queryInterface.bulkUpdate("Users", updates, { email });
      }
    }
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete("Users", {
      email: [
        "student@manit.ac.in",
        "faculty@manit.ac.in",
        "hod@manit.ac.in",
        "admin@manit.ac.in",
      ],
    });
  },
};
