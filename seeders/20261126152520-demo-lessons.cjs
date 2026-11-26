'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // ============================================
    // 1. RÉCUPÉRATION DES MODULES EXISTANTS
    // ============================================
    const [modules] = await queryInterface.sequelize.query(
      'SELECT id, titre FROM modules;'
    );

    if (!modules || modules.length === 0) {
      throw new Error('❌ Aucun module trouvé. Lance le seeder des modules d\'abord.');
    }

    console.log(`✅ ${modules.length} modules trouvés. Génération des leçons...`);

    const allLessons = [];

    // ============================================
    // 2. GÉNÉRATION DES LEÇONS POUR CHAQUE MODULE
    // ============================================
    modules.forEach((module) => {
      // Nombre de leçons aléatoire entre 2 et 5 pour ce module
      const nbLessons = Math.floor(Math.random() * 4) + 2; 

      for (let i = 1; i <= nbLessons; i++) {
        // Durée aléatoire entre 5 et 25 minutes
        const dureeMinutes = Math.floor(Math.random() * 21) + 5;

        allLessons.push({
          module_id: module.id,
          titre: `Leçon ${i} : ${module.titre.split(' - ')[0]} (Partie ${i})`,
          contenu: `Contenu de la leçon ${i} pour le module "${module.titre}". Vidéo explicative et exercices pratiques.`,
          duree: dureeMinutes,
          position: i,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        });
      }
    });

    console.log(`Total leçons générées : ${allLessons.length}`);

    // ============================================
    // 3. INSERTION EN BASE (par paquets de 500)
    // ============================================
    const CHUNK_SIZE = 500;
    for (let i = 0; i < allLessons.length; i += CHUNK_SIZE) {
      const chunk = allLessons.slice(i, i + CHUNK_SIZE);
      await queryInterface.bulkInsert('lessons', chunk, {});
    }

    console.log(`✅ ${allLessons.length} leçons insérées avec succès.`);
  },

  async down(queryInterface, Sequelize) {
    // ⚠️ Attention : ce down() supprime TOUTES les leçons de la table.
    await queryInterface.bulkDelete('lessons', null, {});
  },
};