'use strict';

module.exports = {
  async up(queryInterface) {
    const description = await queryInterface.describeTable('Documents');
    if (description.uploadby && !description.uploadedby) {
      await queryInterface.renameColumn('Documents', 'uploadby', 'uploadedby');
    }
  },

  async down(queryInterface) {
    const description = await queryInterface.describeTable('Documents');
    if (description.uploadedby && !description.uploadby) {
      await queryInterface.renameColumn('Documents', 'uploadedby', 'uploadby');
    }
  },
};
