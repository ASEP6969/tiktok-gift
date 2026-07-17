// server.js
// Konek ke room TikTok LIVE, dengarkan event gift, lalu broadcast ke halaman web
// via WebSocket. Halaman web (public/index.html) yang akan membacakan suaranya.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const { TikTokLiveConnection, WebcastEvent } = require('tiktok-live-connector');

// ==== KONFIGURASI ====
// Isi username TikTok kamu (tanpa @), atau jalankan dengan:
//   node server.js namakamu
const TIKTOK_USERNAME = process.argv[2] || process.env.TIKTOK_USERNAME || 'GANTI_USERNAME_TIKTOK';
const PORT = process.env.PORT || 8080;

if (TIKTOK_USERNAME === 'GANTI_USERNAME_TIKTOK') {
  console.error('\n❌ Username TikTok belum diisi.');
  console.error('   Jalankan dengan: node server.js username_tiktok_kamu\n');
  process.exit(1);
}

// ==== HTTP SERVER (menyajikan halaman public/index.html) ====
const PUBLIC_DIR = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer((req, res) => {
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(PUBLIC_DIR, filePath);

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(content);
  });
});

// ==== WEBSOCKET SERVER (kirim data gift ke browser) ====
const wss = new WebSocketServer({ server });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log('🌐 Browser terhubung ke server.');
  ws.send(JSON.stringify({ type: 'status', message: `Terhubung. Memantau LIVE @${TIKTOK_USERNAME}...` }));
  ws.on('close', () => clients.delete(ws));
});

function broadcast(payload) {
  const json = JSON.stringify(payload);
  for (const ws of clients) {
    if (ws.readyState === ws.OPEN) ws.send(json);
  }
}

// ==== KONEKSI KE TIKTOK LIVE ====
const connection = new TikTokLiveConnection(TIKTOK_USERNAME);

connection.connect()
  .then((state) => {
    console.log(`✅ Terhubung ke LIVE @${TIKTOK_USERNAME} (roomId: ${state.roomId})`);
    broadcast({ type: 'status', message: `Terhubung ke LIVE @${TIKTOK_USERNAME} ✅` });
  })
  .catch((err) => {
    console.error('❌ Gagal konek ke LIVE:', err.message || err);
    console.error('   Pastikan akun sedang LIVE saat ini, lalu jalankan ulang server.');
  });

connection.on(WebcastEvent.GIFT, (data) => {
  // Ambil nama gift & tipe dari struktur yang tersedia (menyesuaikan versi library)
  const giftName = data.giftDetails?.giftName || data.giftName || 'Hadiah';
  const giftType = data.giftDetails?.giftType ?? data.giftType;
  const uniqueId = data.user?.uniqueId || data.uniqueId || 'seseorang';
  const repeatCount = data.repeatCount || 1;
  const repeatEnd = data.repeatEnd !== false; // gift non-streak dianggap langsung selesai

  // Gift bertipe 1 dikirim beruntun (streak). Hanya proses saat streak SELESAI,
  // supaya tidak mengucapkan hal yang sama berkali-kali saat count masih naik.
  if (giftType === 1 && !repeatEnd) return;

  console.log(`🎁 ${uniqueId} mengirim ${giftName} x${repeatCount}`);

  broadcast({
    type: 'gift',
    username: uniqueId,
    giftName,
    count: repeatCount,
  });
});

connection.on(WebcastEvent.DISCONNECTED, () => {
  console.log('⚠️  Koneksi LIVE terputus.');
  broadcast({ type: 'status', message: 'Koneksi LIVE terputus ⚠️' });
});

server.listen(PORT, () => {
  console.log(`\n🚀 Server jalan di http://localhost:${PORT}`);
  console.log(`   Buka alamat ini di browser (HP/tablet/laptop) untuk mulai dengar gift.\n`);
});
