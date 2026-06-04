const mongoose = require('mongoose');

const notSchema = new mongoose.Schema({
  ogrenci: String,
  sinif: Number,   // 9,10,11,12
  ders: String,
  not: Number
});

module.exports = mongoose.model('Not', notSchema);
