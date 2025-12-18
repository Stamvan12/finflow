# 🌿 FinFlow - Aplikasi Keuangan PWA

## 📱 Cara Install di Android

### Via Chrome Browser:
1. Buka aplikasi di Chrome: `http://localhost:3000` (atau URL hosting Anda)
2. Tap icon **menu titik tiga** (⋮) di pojok kanan atas
3. Pilih **"Add to Home screen"** atau **"Install app"**
4. Beri nama aplikasi (default: FinFlow)
5. Tap **"Add"** atau **"Install"**
6. Icon FinFlow akan muncul di home screen Anda
7. Buka aplikasi seperti aplikasi native!

### Via Samsung Internet:
1. Buka aplikasi di Samsung Internet
2. Tap icon **menu** di bawah
3. Pilih **"Add page to"** → **"Home screen"**
4. Icon akan muncul di home screen

### Fitur Android:
- ✅ Bekerja offline (setelah pertama kali dibuka)
- ✅ Install tanpa Play Store
- ✅ Fullscreen mode (tanpa address bar)
- ✅ Icon di Home Screen
- ✅ Splash screen saat dibuka
- ✅ Push notification (jika diaktifkan)

---

## 💻 Cara Install di Windows PC

### Via Chrome:
1. Buka aplikasi di Chrome
2. Klik icon **⊕ Install** di address bar (pojok kanan)
   - Atau klik **menu titik tiga** → **"Install FinFlow"**
3. Klik **"Install"**
4. Aplikasi akan terbuka di window terpisah
5. Icon akan muncul di Start Menu dan Desktop

### Via Edge:
1. Buka aplikasi di Microsoft Edge
2. Klik icon **⊕** di address bar
3. Pilih **"Install FinFlow"**
4. Aplikasi terinstall dan bisa diakses dari Start Menu

### Fitur Windows:
- ✅ Bekerja seperti aplikasi desktop
- ✅ Window terpisah dari browser
- ✅ Icon di Start Menu & Taskbar
- ✅ Bisa di-pin ke Taskbar
- ✅ Bekerja offline

---

## 🍎 Cara Install di iPhone/iPad

### Via Safari:
1. Buka aplikasi di Safari
2. Tap icon **Share** (kotak dengan panah ke atas)
3. Scroll dan pilih **"Add to Home Screen"**
4. Edit nama jika perlu
5. Tap **"Add"**
6. Icon FinFlow akan muncul di home screen

### Fitur iOS:
- ✅ Fullscreen mode
- ✅ Icon di Home Screen
- ✅ Splash screen custom
- ✅ Bekerja offline

---

## 🖥️ Cara Install di MacOS

### Via Chrome/Edge:
1. Buka aplikasi di browser
2. Klik icon **install** di address bar
3. Atau dari menu → **"Install FinFlow"**
4. Aplikasi akan muncul di Applications

### Via Safari:
1. Buka aplikasi di Safari
2. File → **"Add to Dock"**

---

## 🚀 Deploy ke Production

Untuk membuat aplikasi bisa diinstall secara online:

### 1. Deploy ke Vercel (Gratis):
```bash
npm install -g vercel
vercel login
vercel
```

### 2. Deploy ke Netlify:
```bash
npm run build
# Upload folder .next ke Netlify
```

### 3. Akses URL Production:
Setelah deploy, buka URL production di browser device apapun dan install seperti langkah di atas!

---

## 🎨 Membuat Icon Custom

1. Buka file: `public/generate-icons.html` di browser
2. Klik tombol **"Download Icons"**
3. Simpan file `icon-192x192.png` dan `icon-512x512.png`
4. Letakkan di folder `public/`

Atau gunakan tools online:
- [PWA Asset Generator](https://www.pwabuilder.com/)
- [RealFaviconGenerator](https://realfavicongenerator.net/)

---

## ✨ Fitur PWA FinFlow

- 📱 **Responsive** - Bekerja di semua device
- 🔒 **Secure** - HTTPS required (auto di Vercel/Netlify)
- ⚡ **Fast** - Loading cepat dengan caching
- 📴 **Offline** - Data tersimpan di localStorage
- 🎯 **Native Feel** - Seperti aplikasi native
- 🔔 **Notifikasi** - Push notification support (opsional)

---

## 🛠️ Development Mode

Untuk test PWA di local:

```bash
# Install mkcert untuk HTTPS local
npm install -g mkcert
mkcert create-ca
mkcert create-cert

# Jalankan dengan HTTPS
npm run dev
```

Atau gunakan ngrok untuk testing:
```bash
npm install -g ngrok
ngrok http 3000
# Akses URL https yang diberikan
```

---

## 📊 Browser Support

| Browser | Android | iOS | Windows | Mac | Linux |
|---------|---------|-----|---------|-----|-------|
| Chrome | ✅ | ✅ | ✅ | ✅ | ✅ |
| Edge | ✅ | ❌ | ✅ | ✅ | ✅ |
| Safari | ❌ | ✅ | ❌ | ✅ | ❌ |
| Firefox | ⚠️ | ❌ | ⚠️ | ⚠️ | ⚠️ |
| Samsung | ✅ | ❌ | ❌ | ❌ | ❌ |

✅ = Full Support | ⚠️ = Partial Support | ❌ = Not Supported

---

## 🔧 Troubleshooting

### Icon tidak muncul:
- Pastikan file icon ada di folder `public/`
- Clear cache browser
- Check console untuk error

### Install button tidak muncul:
- Pastikan menggunakan HTTPS (atau localhost)
- Check manifest.json valid
- Browser harus support PWA

### Tidak bisa offline:
- Service Worker perlu diaktifkan
- Buka aplikasi minimal 1x saat online
- Check browser support

---

## 📝 Lisensi

© 2025 FinFlow - Aplikasi Keuangan Modern
