'use strict';
const { models } = require('../../orm');

function getBusiness() { return models.Business.get(); }

function updateBusiness(data) {
  return models.Business.update({
    name: data.name || '',
    address: data.address || '',
    cover: data.cover || ''
  });
}

module.exports = { getBusiness, updateBusiness };

