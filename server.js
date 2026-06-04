const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const session = require('express-session');

const User = require('./models/user');
const Not = require('./models/not');
const Duyuru = require('./models/duyuru');
const Devamsizlik = require('./models/devamsizlik');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({ secret: 'gizliAnahtar', resave: false, saveUninitialized: true }));

// MongoDB bağlantısı
mongoose.connect('mongodb://127.0.0.1:27017/ogrenciDB')
    .then(() => console.log('MongoDB bağlandı'))
    .catch(err => console.error('MongoDB bağlantı hatası:', err));

// Login sayfası
app.get('/login', (req, res) => {
    res.render('login');
});

// Login işlemi
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username, password });
    if (user) {
        req.session.user = user;
        res.redirect('/anasayfa');
    } else {
        res.send('Hatalı giriş!');
    }
});

// Anasayfa
app.get('/anasayfa', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const user = req.session.user;

    let notlar = [];
    let duyurular = await Duyuru.find();
    let devamsizliklar = [];

    if (user.role === 'ogrenci') {
        notlar = await Not.find({ ogrenci: user.username });
        devamsizliklar = await Devamsizlik.find({ ogrenci: user.username });
    } else if (user.role === 'ogretmen') {
        notlar = await Not.find();
        devamsizliklar = await Devamsizlik.find();
    }

    res.render('anasayfa', { user, notlar, duyurular, devamsizliklar, title: 'Anasayfa' });
});

// Duyuru ekleme
app.post('/ogretmen/duyuru-ekle', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const { baslik, icerik } = req.body;
    await new Duyuru({ baslik, icerik }).save();
    res.redirect('/anasayfa');
});

// Devamsızlık ekleme
app.post('/ogretmen/devamsizlik-ekle', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const { ogrenci, tarih, durum } = req.body;
    await new Devamsizlik({ ogrenci, tarih, durum }).save();
    res.redirect('/anasayfa');
});

// Öğrenci notu ekleme
app.post('/ogretmen/ekle', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const { ogrenci, ders, not: notDegeri } = req.body;
    await new Not({ ogrenci, ders, not: notDegeri }).save();
    res.redirect('/anasayfa');
});

// Not silme
app.post('/ogretmen/sil/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    await Not.findByIdAndDelete(req.params.id);
    res.redirect('/anasayfa');
});

// Not düzenleme sayfası (GET)
app.get('/ogretmen/not-duzenle/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const not = await Not.findById(req.params.id);
    if (!not) return res.send('Not bulunamadı!');
    res.render('not_duzenle', { not, title: 'Not Düzenle', user: req.session.user });
});

// Not düzenleme işlemi (POST)
app.post('/ogretmen/not-duzenle/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const { ders, not: notDegeri } = req.body;
    await Not.findByIdAndUpdate(req.params.id, { ders, not: notDegeri });
    res.redirect('/anasayfa');
});

// Devamsızlık listeleme sayfası (GET)
app.get('/ogretmen/devamsizliklar', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const devamsizliklar = await Devamsizlik.find();
    res.render('devamsizliklar', { devamsizliklar, title: 'Devamsızlıklar', user: req.session.user });
});

// Devamsızlık düzenleme sayfası (GET)
app.get('/ogretmen/devamsizlik-duzenle/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const devamsizlik = await Devamsizlik.findById(req.params.id);
    if (!devamsizlik) return res.send('Devamsızlık kaydı bulunamadı!');
    res.render('devamsizlik_duzenle', { devamsizlik, title: 'Devamsızlık Düzenle', user: req.session.user });
});

// Devamsızlık düzenleme işlemi (POST)
app.post('/ogretmen/devamsizlik-duzenle/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    const { ogrenci, tarih, durum } = req.body;
    await Devamsizlik.findByIdAndUpdate(req.params.id, { ogrenci, tarih, durum });
    res.redirect('/ogretmen/devamsizliklar');
});

// Devamsızlık silme
app.post('/ogretmen/devamsizlik-sil/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ogretmen') return res.redirect('/login');
    await Devamsizlik.findByIdAndDelete(req.params.id);
    res.redirect('/ogretmen/devamsizliklar');
});

// Öğrenci notları sayfası
app.get('/notlar', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const notlar = await Not.find({ ogrenci: req.session.user.username });
    res.render('ogrenci', { notlar, user: req.session.user, title: 'Notlar' });
});

// Duyurular sayfası
app.get('/duyurular', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const duyurular = await Duyuru.find();
    res.render('duyurular', { duyurular, user: req.session.user, title: 'Duyurular' });
});

// Devamsızlık sayfası (öğrenci)
app.get('/devamsizlik', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const devamsizliklar = await Devamsizlik.find({ ogrenci: req.session.user.username });
    res.render('devamsizlik', { devamsizliklar, user: req.session.user, title: 'Devamsızlık' });
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

app.listen(5000, () => console.log('🚀 Sunucu çalışıyor... http://localhost:5000/login'));

/*async function tekSeferlikKullaniciEkle() {
    const ogretmenVar = await User.findOne({ username: 'ogretmen1' });
    const ogrenciVar = await User.findOne({ username: 'ogrenci1' });

    if (!ogretmenVar) {
        await new User({
            username: 'ogretmen1',
            password: '1234',
            role: 'ogretmen'
        }).save();
        console.log('✅ Öğretmen kullanıcı eklendi: ogretmen1 / 1234');
    }

    if (!ogrenciVar) {
        await new User({
            username: 'ogrenci1',
            password: '1234',
            role: 'ogrenci'
        }).save();
        console.log('✅ Öğrenci kullanıcı eklendi: ogrenci1 / 1234');
    }
}

mongoose.connect('mongodb://127.0.0.1:27017/ogrenciDB')
    .then(async () => {
        console.log('MongoDB bağlandı');
        await tekSeferlikKullaniciEkle(); // burada çağırılıyor
    })
    .catch(err => console.error('MongoDB bağlantı hatası:', err));
*/