# SATPOS Web - Landing Page dengan Integrasi Pesan Langsung

Website landing page untuk aplikasi SATPOS (Point of Sale) dengan fitur pengiriman pesan langsung tanpa perlu membuka WhatsApp Web.

## Fitur Utama

### 🚀 Pengiriman Pesan Multi-Channel
- **WhatsApp**: Buka WhatsApp dengan pesan siap kirim
- **Email**: Kirim via email client
- **Direct Send**: Kirim langsung ke server (Beta)

### 📱 Responsive Design
- Desain modern dengan Tailwind CSS
- Kompatibel dengan semua perangkat
- Animasi smooth dengan AOS

### 🎯 Fitur Lainnya
- Download aplikasi SATPOS Desktop (.exe)
- Download aplikasi SATPOS Monitor (.apk)
- Sistem donasi terintegrasi
- Admin dashboard untuk melihat pesan masuk

## Instalasi & Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd satpos-web
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Jalankan Server
```bash
# Development mode (dengan auto-reload)
npm run dev

# Production mode
npm start
```

### 4. Akses Website
- Website: http://localhost:3000
- Admin Dashboard: http://localhost:3000/admin

## Struktur Folder

```
satpos-web/
├── public/                 # File statis website
│   ├── index.html         # Halaman utama
│   ├── css/
│   │   └── style.css      # Custom CSS
│   └── js/
│       ├── main.js        # JavaScript utama
│       ├── auth.js        # Autentikasi
│       ├── dashboard.js   # Dashboard
│       ├── products.js    # Produk
│       └── transactions.js # Transaksi
├── src/                   # Source files
│   ├── apk/              # File APK Android
│   └── exe/              # File EXE Windows
├── server.js             # Server Node.js
├── package.json          # Dependencies
└── messages.json         # Database pesan (auto-generated)
```

## Konfigurasi Pengiriman Pesan

### 1. WhatsApp Business API (Opsional)
Untuk mengaktifkan pengiriman WhatsApp otomatis, uncomment dan konfigurasi di `server.js`:

```javascript
async function sendWhatsAppMessage(messageData) {
    const WHATSAPP_API_URL = 'https://graph.facebook.com/v17.0/YOUR_PHONE_NUMBER_ID/messages';
    const ACCESS_TOKEN = 'YOUR_ACCESS_TOKEN';
    // ... konfigurasi lainnya
}
```

**Setup WhatsApp Business API:**
1. Daftar di [Facebook Developers](https://developers.facebook.com/)
2. Buat aplikasi baru dan aktifkan WhatsApp Business API
3. Dapatkan Phone Number ID dan Access Token
4. Ganti `YOUR_PHONE_NUMBER_ID` dan `YOUR_ACCESS_TOKEN`

### 2. Email Notification (Opsional)
Untuk mengaktifkan notifikasi email, uncomment dan konfigurasi di `server.js`:

```javascript
const nodemailer = require('nodemailer');

async function sendEmailNotification(messageData) {
    const transporter = nodemailer.createTransporter({
        service: 'gmail',
        auth: {
            user: 'your-email@gmail.com',
            pass: 'your-app-password'
        }
    });
    // ... konfigurasi lainnya
}
```

**Setup Email:**
1. Install nodemailer: `npm install nodemailer`
2. Buat App Password di Gmail
3. Ganti `your-email@gmail.com` dan `your-app-password`

## API Endpoints

### POST /api/send-message
Mengirim pesan baru ke server.

**Request Body:**
```json
{
    "name": "Nama Pengirim",
    "email": "email@example.com",
    "whatsapp": "08123456789",
    "message": "Isi pesan",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "source": "website"
}
```

**Response:**
```json
{
    "success": true,
    "message": "Message received and processed successfully",
    "messageId": "1704067200000"
}
```

### GET /api/messages
Mengambil daftar pesan (untuk admin dashboard).

**Query Parameters:**
- `page`: Nomor halaman (default: 1)
- `limit`: Jumlah pesan per halaman (default: 20)

### PUT /api/messages/:id/read
Menandai pesan sebagai sudah dibaca.

## Deployment

### 1. Firebase Hosting (Recommended)
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login ke Firebase
firebase login

# Deploy
firebase deploy
```

### 2. Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### 3. Heroku
```bash
# Install Heroku CLI
# Buat Procfile
echo "web: node server.js" > Procfile

# Deploy
heroku create satpos-web
git push heroku main
```

## Kustomisasi

### 1. Mengubah Nomor WhatsApp Tujuan
Edit di `public/js/main.js`:
```javascript
const whatsappURL = `https://wa.me/6288991568151?text=${encodedMessage}`;
```

### 2. Mengubah Email Tujuan
Edit di `public/js/main.js`:
```javascript
const emailURL = `mailto:bayustiadi@ymail.com?subject=${subject}&body=${body}`;
```

### 3. Mengubah Informasi Donasi
Edit di `public/index.html` bagian donasi:
```html
<span class="text-green-400 font-bold text-lg" id="account-number">1067 0101 0795 505</span>
```

## Troubleshooting

### 1. Server tidak bisa diakses
- Pastikan port 3000 tidak digunakan aplikasi lain
- Cek firewall dan antivirus
- Jalankan dengan `sudo` jika perlu (Linux/Mac)

### 2. Pesan tidak terkirim
- Cek console browser untuk error JavaScript
- Pastikan server berjalan dengan benar
- Cek network tab di developer tools

### 3. File download tidak berfungsi
- Pastikan file .exe dan .apk ada di folder `src/`
- Cek permission file
- Pastikan server melayani file statis dengan benar

## Kontribusi

1. Fork repository ini
2. Buat branch fitur baru (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## Lisensi

Distributed under the MIT License. See `LICENSE` for more information.

## Kontak

- **Email**: bayustiadi@ymail.com
- **WhatsApp**: [wa.me/6288991568151](https://wa.me/6288991568151)
- **Facebook**: [facebook.com/bayu.satrio.897971](https://www.facebook.com/bayu.satrio.897971)

## Changelog

### v1.0.0 (2024-12-08)
- ✨ Fitur pengiriman pesan multi-channel
- 🎨 Desain responsive dengan Tailwind CSS
- 📱 Admin dashboard untuk manajemen pesan
- 🚀 Server Node.js dengan Express
- 📧 Integrasi email dan WhatsApp
- 💾 Penyimpanan pesan dalam JSON file
- 🔧 Auto-refresh dashboard setiap 30 detik
