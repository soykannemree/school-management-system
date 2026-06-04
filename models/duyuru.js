const mongoose = require('mongoose');

const duyuruSchema = new mongoose.Schema({
    baslik: String,
    icerik: String,
    tarih: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Duyuru', duyuruSchema);