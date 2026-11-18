'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
    */
    await queryInterface.bulkInsert('categories', [
      {
        titre: 'WEB',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        titre: 'MOBILE',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        titre: 'IA',
        created_at: new Date(),
        updated_at: new Date(),
      }
    ], {});

    await queryInterface.bulkInsert('courses', [
      {
        titre: 'PHP',
        description: "Description php",
        image_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgHiZ6U4buazM7KKkEPQalxiPBP9L6a9_I5FhgbhNlYESylHuLvjEd8Lg&s=10',
        category_id: 1,
        user_id: 'e1c06dab-917c-4123-8f12-d3f94fa5745a',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        titre: 'PHP',
        description: "Description php",
        image_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgHiZ6U4buazM7KKkEPQalxiPBP9L6a9_I5FhgbhNlYESylHuLvjEd8Lg&s=10',
        category_id: 1,
        user_id: 'e1c06dab-917c-4123-8f12-d3f94fa5745a',
        publish_at: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
    */
    await queryInterface.bulkDelete('categories', null, {});
    await queryInterface.bulkDelete('courses', null, {});
  }
};
