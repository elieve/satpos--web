# WhatsApp Business API Setup Guide

## Langkah 1: Mendaftar WhatsApp Business API

### 1.1 Daftar di Facebook Developers
1. Kunjungi [Facebook Developers](https://developers.facebook.com/)
2. Login dengan akun Facebook Anda
3. Klik "My Apps" → "Create App"
4. Pilih "Business" sebagai tipe aplikasi
5. Isi nama aplikasi (contoh: "SATPOS Messaging")

### 1.2 Aktifkan WhatsApp Business API
1. Di dashboard aplikasi, klik "Add Product"
2. Cari "WhatsApp" dan klik "Set up"
3. Pilih "WhatsApp Business API"

### 1.3 Dapatkan Kredensial
1. **Phone Number ID**: Salin dari WhatsApp → API Setup
2. **Access Token**: Generate dari WhatsApp → API Setup
3. **Webhook URL**: Akan diatur nanti (opsional)

## Langkah 2: Konfigurasi Firebase Functions

### 2.1 Set Environment Variables
Jalankan perintah berikut di terminal:

```bash
# Set WhatsApp API URL (ganti YOUR_PHONE_NUMBER_ID)
firebase functions:config:set whatsapp.api_url="https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages"

# Set Access Token (ganti dengan token asli)
firebase functions:config:set whatsapp.access_token="YOUR_ACCESS_TOKEN"

# Set nomor WhatsApp tujuan (nomor Anda)
firebase functions:config:set whatsapp.recipient_number="6288991568151"
```

### 2.2 Contoh Konfigurasi
```bash
firebase functions:config:set whatsapp.api_url="https://graph.facebook.com/v18.0/123456789012345/messages"
firebase functions:config:set whatsapp.access_token="EAABsbCS1iHgBO7ZCxyz..."
firebase functions:config:set whatsapp.recipient_number="6288991568151"
```

### 2.3 Verifikasi Konfigurasi
```bash
firebase functions:config:get
```

## Langkah 3: Testing WhatsApp API

### 3.1 Test Manual via cURL
```bash
curl -X POST \
  https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "messaging_product": "whatsapp",
    "to": "6288991568151",
    "type": "text",
    "text": {
      "body": "Test message from SATPOS"
    }
  }'
```

### 3.2 Test via Website
1. Deploy Firebase Functions
2. Buka website SATPOS
3. Isi form kontak
4. Pilih "Kirim Langsung"
5. Cek WhatsApp Anda untuk pesan masuk

## Langkah 4: Deploy ke Firebase

### 4.1 Build dan Deploy Functions
```bash
cd functions
npm run build
cd ..
firebase deploy --only functions
```

### 4.2 Deploy Hosting
```bash
firebase deploy --only hosting
```

### 4.3 Deploy Semua
```bash
firebase deploy
```

## Langkah 5: Monitoring dan Debugging

### 5.1 Lihat Logs Functions
```bash
firebase functions:log
```

### 5.2 Lihat Logs Real-time
```bash
firebase functions:log --only api
```

### 5.3 Debug di Console
1. Buka [Firebase Console](https://console.firebase.google.com/)
2. Pilih project "satpos93"
3. Klik "Functions" untuk melihat logs

## Troubleshooting

### Error: Invalid Access Token
- Pastikan Access Token masih valid
- Generate token baru jika diperlukan
- Periksa permission token

### Error: Phone Number Not Verified
- Verifikasi nomor WhatsApp di Facebook Business Manager
- Pastikan nomor sudah terdaftar untuk WhatsApp Business API

### Error: Message Not Delivered
- Cek format nomor WhatsApp (harus dimulai dengan kode negara)
- Pastikan nomor tujuan sudah menyimpan nomor bisnis Anda
- Cek quota API (ada limit harian)

### Error: Function Timeout
- Tingkatkan timeout di Firebase Functions
- Optimasi kode untuk response lebih cepat

## Fitur Lanjutan

### 1. Template Messages
Buat template pesan untuk konsistensi:

```javascript
const templates = {
  newContact: `*Pesan Baru dari Website SATPOS*\n\n*Nama:* {name}\n*Email:* {email}\n*WhatsApp:* {whatsapp}\n\n*Pesan:*\n{message}\n\n_Dikirim dari website SATPOS_`,
  
  autoReply: `Terima kasih telah menghubungi SATPOS!\n\nPesan Anda telah kami terima dan akan segera ditindaklanjuti.\n\n*Tim SATPOS*`
};
```

### 2. Webhook untuk Balasan
Setup webhook untuk menerima balasan dari WhatsApp:

```javascript
app.post('/webhook/whatsapp', (req, res) => {
  // Handle incoming WhatsApp messages
  const { messages } = req.body.entry[0].changes[0].value;
  
  if (messages) {
    messages.forEach(message => {
      // Process incoming message
      console.log('Received message:', message);
    });
  }
  
  res.sendStatus(200);
});
```

### 3. Media Messages
Kirim gambar atau dokumen:

```javascript
const mediaMessage = {
  messaging_product: 'whatsapp',
  to: recipientNumber,
  type: 'image',
  image: {
    link: 'https://example.com/image.jpg',
    caption: 'SATPOS Logo'
  }
};
```

## Biaya dan Limit

### WhatsApp Business API Pricing
- **Conversation-based pricing**: Dikenakan per percakapan 24 jam
- **Free tier**: 1000 percakapan per bulan
- **Paid tier**: Mulai dari $0.005 per percakapan

### Rate Limits
- **Messages per second**: 80 pesan/detik
- **Messages per day**: Tergantung tier dan verifikasi bisnis
- **Template messages**: Limit lebih tinggi

## Keamanan

### 1. Protect Access Token
- Jangan commit token ke repository
- Gunakan environment variables
- Rotate token secara berkala

### 2. Webhook Security
- Verifikasi webhook signature
- Gunakan HTTPS only
- Implement rate limiting

### 3. Data Privacy
- Enkripsi data sensitif
- Comply dengan GDPR/privacy laws
- Log minimal data yang diperlukan

## Support

Jika mengalami masalah:
1. Cek dokumentasi [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
2. Hubungi support Facebook Business
3. Join komunitas developer WhatsApp
4. Konsultasi dengan tim SATPOS

---

**Catatan**: Setup ini memerlukan verifikasi bisnis untuk production use. Untuk testing, gunakan sandbox environment yang disediakan Facebook.
