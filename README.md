# 🎁 TikTok Gift Voice Alert

Aplikasi yang otomatis membacakan ucapan terima kasih pakai suara AI setiap kali ada yang mengirim gift di TikTok LIVE kamu.

> "Terima kasih @username telah memberikan hadiah [nama gift] [jumlah], semoga orang baik diberikan kelimpahan rezekinya"

## ⚠️ Yang perlu kamu tahu dulu

TikTok tidak punya API resmi publik untuk membaca gift secara real-time. Aplikasi ini memakai library open-source `tiktok-live-connector` yang membaca data publik dari room LIVE kamu (cara yang sama dipakai tools alert gift lain di luar sana). Karena ini bukan API resmi, TikTok bisa mengubah sistemnya sewaktu-waktu dan koneksi mungkin perlu di-restart atau library di-update.

## 🧩 Yang kamu butuhkan

- **1 laptop/PC** yang menyala selama live (untuk menjalankan server) — wajib, karena library ini cuma bisa jalan di Node.js.
- **1 HP/tablet kedua** (atau laptop yang sama) untuk membuka halaman web dan memutar suara — sementara HP utama kamu dipakai untuk LIVE seperti biasa.
- Laptop dan HP kedua **harus terhubung ke WiFi yang sama**.
- [Node.js](https://nodejs.org) terpasang di laptop (versi 18 ke atas).

## 🚀 Cara Setup (sekali saja)

1. Download folder `tiktok-gift-alert` ini ke laptop kamu.
2. Buka Terminal / Command Prompt, masuk ke folder tersebut:
   ```
   cd tiktok-gift-alert
   ```
3. Install dependency:
   ```
   npm install
   ```

## ▶️ Cara Pakai (setiap kali mau live)

1. **Mulai LIVE TikTok** di HP utama kamu seperti biasa.
2. Di laptop, jalankan server dengan mengisi username TikTok kamu (tanpa @):
   ```
   node server.js username_tiktok_kamu
   ```
   Kalau berhasil, akan muncul:
   ```
   ✅ Terhubung ke LIVE @username_tiktok_kamu
   🚀 Server jalan di http://localhost:8080
   ```
3. Cari **alamat IP laptop kamu** di jaringan WiFi:
   - **Windows**: buka Command Prompt, ketik `ipconfig`, cari "IPv4 Address" (contoh: `192.168.1.5`)
   - **Mac**: System Settings → Wi-Fi → Details, atau ketik `ipconfig getifaddr en0` di Terminal
4. Di HP/tablet kedua, buka browser dan akses:
   ```
   http://[IP-laptop-kamu]:8080
   ```
   Contoh: `http://192.168.1.5:8080`
5. Di halaman tersebut:
   - Pastikan kolom "Alamat server" sudah terisi otomatis (kalau tidak, isi manual seperti `192.168.1.5:8080`)
   - Pilih suara di dropdown (kalau ada suara Bahasa Indonesia, biasanya sudah otomatis terpilih)
   - Klik **🔊 Tes Suara** dulu untuk memastikan suara terdengar
   - Klik **▶️ Mulai Dengarkan**
6. Selesai! Setiap ada gift masuk ke LIVE kamu, suara AI otomatis membacakan ucapan terima kasih di HP/tablet kedua.

## 💡 Tips

- **Volume**: pastikan volume HP/tablet kedua cukup keras agar terdengar jelas di live, atau sambungkan ke speaker eksternal.
- **Layar tetap menyala**: di sebagian HP, browser berhenti memutar suara kalau layar mati. Aktifkan pengaturan "layar tidak mati" di HP kedua selama live.
- **Gift beruntun (streak)**: gift seperti Rose yang bisa dikirim berkali-kali cepat akan dibacakan **setelah streak-nya selesai**, dengan jumlah totalnya — bukan satu-satu — supaya tidak menumpuk suara.
- **Jika koneksi gagal**: pastikan kamu sudah benar-benar LIVE di TikTok sebelum menjalankan `node server.js`, dan cek ulang username-nya (tanpa tanda @).
- Kalau mau mengganti kalimat ucapan terima kasih, edit fungsi `ucapkanGift()` di file `public/index.html`.

## 📁 Struktur file

```
tiktok-gift-alert/
├── package.json      # daftar dependency
├── server.js         # konek ke TikTok LIVE + kirim data gift via WebSocket
├── public/
│   └── index.html    # halaman web yang membacakan suara
└── README.md          # file ini
```
