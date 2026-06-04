const mongoose = require('mongoose');

const devamsizlikSchema = new mongoose.Schema({
    ogrenci: String,
    tarih: Date,
    durum: { type: String, enum: ['Devamsız', 'Geldi'], required: true }
});

module.exports = mongoose.model('Devamsizlik', devamsizlikSchema);