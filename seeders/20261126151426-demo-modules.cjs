'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // ============================================
    // 1. RÉCUPÉRATION DES COURS EXISTANTS
    // ============================================
    const [courses] = await queryInterface.sequelize.query(
      'SELECT id, titre FROM courses;'
    );

    if (!courses || courses.length === 0) {
      throw new Error('❌ Aucun cours trouvé. Lance le seeder des cours d\'abord.');
    }

    console.log(`✅ ${courses.length} cours trouvés. Génération des modules...`);

    const allModules = [];

    // ============================================
    // 2. GÉNÉRATION DES MODULES POUR CHAQUE COURS
    // ============================================
    courses.forEach((course) => {
      // Nombre de modules aléatoire entre 3 et 6 pour ce cours
      const nbModules = Math.floor(Math.random() * 4) + 3; 

      for (let i = 1; i <= nbModules; i++) {
        // 🎁 Logique pour le champ is_free : 
        // Le premier module (index 1) est TOUJOURS gratuit (aperçu).
        // Ensuite, 1 module sur 4 (aléatoire) est gratuit.
        let isFree = false;
        if (i === 1) {
          isFree = true;
        } else if (Math.random() < 0.25) {
          isFree = true;
        }

        allModules.push({
          course_id: course.id,
          titre: `Module ${i} : ${course.titre} - Partie ${i}`,
          position: i,
          is_free: isFree ? 1 : 0,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        });
      }
    });

    console.log(`Total modules générés : ${allModules.length}`);

    // ============================================
    // 3. INSERTION EN BASE (par paquets de 500 pour éviter le "Packet too large")
    // ============================================
    const CHUNK_SIZE = 500;
    for (let i = 0; i < allModules.length; i += CHUNK_SIZE) {
      const chunk = allModules.slice(i, i + CHUNK_SIZE);
      await queryInterface.bulkInsert('modules', chunk, {});
    }

    console.log(`✅ ${allModules.length} modules insérés avec succès.`);
  },

  async down(queryInterface, Sequelize) {
    // ⚠️ Attention : ce down() supprime TOUS les modules de la table.
    // En production, il faudrait cibler par ID ou par date.
    await queryInterface.bulkDelete('modules', null, {});
  },
};