'use strict';

const bcrypt = require('bcryptjs');
const { randomUUID } = require('node:crypto');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const passwordHash = await bcrypt.hash('Password123!', 12);

    const users = [
      // ---- 1. ADMIN ----
      {
        id: randomUUID(),
        name: 'Administrateur Démo',
        email: 'admin@cours-alygne.test',
        password_hash: passwordHash,
        role: 'admin',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      // ---- 2. ADMINS SUPPLÉMENTAIRES ----
      {
        id: randomUUID(),
        name: 'Sophie Martin',
        email: 'sophie.martin@cours-alygne.test',
        password_hash: passwordHash,
        role: 'admin',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      // ---- 3-6. TEACHERS ----
      {
        id: randomUUID(),
        name: 'Professeur Démo',
        email: 'teacher@cours-alygne.test',
        password_hash: passwordHash,
        role: 'teacher',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: 'Amadou Diallo',
        email: 'amadou.diallo@cours-alygne.test',
        password_hash: passwordHash,
        role: 'teacher',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: 'Fatou Ndiaye',
        email: 'fatou.ndiaye@cours-alygne.test',
        password_hash: passwordHash,
        role: 'teacher',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: 'Youssef Benali',
        email: 'youssef.benali@cours-alygne.test',
        password_hash: passwordHash,
        role: 'teacher',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      // ---- 7-10. LEARNERS ----
      {
        id: randomUUID(),
        name: 'Apprenant Démo',
        email: 'learner@cours-alygne.test',
        password_hash: passwordHash,
        role: 'learner',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: 'Awa Sow',
        email: 'awa.sow@cours-alygne.test',
        password_hash: passwordHash,
        role: 'learner',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: 'Moussa Traoré',
        email: 'moussa.traore@cours-alygne.test',
        password_hash: passwordHash,
        role: 'learner',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: 'Léa Dubois',
        email: 'lea.dubois@cours-alygne.test',
        password_hash: passwordHash,
        role: 'learner',
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      },
    ];

    // Guard d'idempotence : ne pas dupliquer si déjà seedé
    const emails = users.map((u) => u.email);
    const [existing] = await queryInterface.sequelize.query(
      `SELECT email FROM users WHERE email IN (:emails);`,
      { replacements: { emails } }
    );

    if (existing.length > 0) {
      console.log(
        `⚠️  ${existing.length} utilisateur(s) déjà présent(s), seed ignoré pour ceux-ci.`
      );
      const existingEmails = new Set(existing.map((e) => e.email));
      const toInsert = users.filter((u) => !existingEmails.has(u.email));
      if (toInsert.length === 0) {
        console.log('✅ Aucun nouvel utilisateur à insérer.');
        return;
      }
      await queryInterface.bulkInsert('users', toInsert, {});
      console.log(`✅ ${toInsert.length} utilisateur(s) inséré(s).`);
      return;
    }

    await queryInterface.bulkInsert('users', users, {});
    console.log(`✅ ${users.length} utilisateurs créés.`);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', {
      email: {
        [require('sequelize').Op.in]: [
          'admin@cours-alygne.test',
          'sophie.martin@cours-alygne.test',
          'teacher@cours-alygne.test',
          'amadou.diallo@cours-alygne.test',
          'fatou.ndiaye@cours-alygne.test',
          'youssef.benali@cours-alygne.test',
          'learner@cours-alygne.test',
          'awa.sow@cours-alygne.test',
          'moussa.traore@cours-alygne.test',
          'lea.dubois@cours-alygne.test',
        ],
      },
    });
  },
};