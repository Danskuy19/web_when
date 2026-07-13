# Our Love Story — Siap Deploy

## Bug yang saya perbaiki
1. **`<base target="_blank">` di `<head>`** — ini penyebab utama "fitur kayak nggak jalan". Tag ini membuat SEMUA link tanpa atribut `target` sendiri terbuka di tab baru, termasuk tombol "Begin Our Journey" yang seharusnya smooth-scroll ke section Timeline di halaman yang sama. Sudah dihapus.
2. **Memory Book tidak menyembunyikan halaman non-aktif** — CSS aslinya tidak punya `display:none` untuk `.book-page` yang tidak aktif, jadi kelima halaman buku tumpuk jadi satu meskipun class `.book-page.active` sudah benar di JS. Sudah ditambahkan `display:none` + `.active{display:block}`.
3. **Tombol Prev/Next buku terlihat sebelum buku dibuka** — `.book-controls` default-nya `display:flex` di CSS lama padahal baru boleh muncul setelah cover diklik. Sudah diubah default ke `display:none`, JS yang menampilkannya saat `open()`.
4. **Semua foto (`images/foto1.jpg`–`foto5.jpg`) dan musik (`music/song.mp3`) tidak pernah ada di project** — ini alasan gallery/film-strip/memory-book/quote-nya kelihatan kosong/rusak. Saya:
   - Menambahkan `onerror` di setiap `<img>` supaya tidak muncul ikon broken-image, diganti placeholder bertulisan "Ganti dengan fotomu".
   - Membuatkan 5 file foto placeholder (`images/foto1.jpg`...`foto5.jpg`) supaya situs langsung terlihat utuh saat pertama dibuka.
   - Menambahkan penanganan `error` pada elemen `<audio>` — kalau `music/song.mp3` belum ada, tombol player musik akan otomatis disembunyikan (bukan menampilkan tombol yang tidak berfungsi).
5. **CSS duplikat/berantakan** — ada blok `.cursor-orb`, `.cursor-trail`, dan seluruh animasi `.heart-3d` yang di-paste dua kali (sekali di root, sekali lagi tertumpuk di dalam media query 768px). Tidak menyebabkan bug fatal, tapi bikin file lebih berat dan gampang salah edit ke depannya — sudah dirapikan jadi satu definisi per breakpoint.
6. **`localStorage` tidak dibungkus try/catch** — di beberapa browser mobile (mode private Safari misalnya) `localStorage` bisa melempar error dan menghentikan seluruh script berjalan. Sudah dibungkus try/catch supaya situs tetap jalan walau storage diblokir.

## Yang PERLU kamu lakukan sebelum deploy final
- Ganti `images/foto1.jpg` s/d `foto5.jpg` dengan foto asli kalian (ukuran disarankan minimal 800x600px, format jpg/webp).
- Ganti `music/song.mp3` dengan lagu pilihan kalian (opsional — kalau tidak diisi, tombol musik otomatis hilang, tidak error).
- Edit bagian `CONFIG` di baris atas `script.js`: `startDate`, `targetDate`, `eventName`, dan `letterText` sesuai kisah kalian.
- Edit teks di `index.html` bagian Timeline (tanggal & cerita tiap milestone) sesuai kisah kalian sendiri — saat ini masih teks contoh.

## Cara deploy (pilih salah satu, gratis)
1. **Netlify Drop** — buka https://app.netlify.com/drop, drag folder ini (bukan file zip-nya, tapi isinya: index.html, style.css, script.js, images/, music/), selesai.
2. **Vercel** — `npx vercel` di folder ini lalu ikuti instruksinya.
3. **GitHub Pages** — push folder ini ke repo GitHub, aktifkan Pages di Settings → Pages → pilih branch/folder.

Tidak perlu build step apa pun — ini murni HTML/CSS/JS statis.
