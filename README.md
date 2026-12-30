# Tangsel Life

**Main sekarang: https://tangsellife.github.io/**

Buka dari browser HP, lalu pilih "Tambahkan ke layar utama" supaya jadi ikon seperti aplikasi.

Game 3D open-world di browser HP tentang orang IT hybrid yang tinggal di Ciater, Tangerang Selatan.

![Cluster modern di Ciater](docs/cluster.jpg)

<img src="docs/nyelip.jpg" width="260" alt="Nyelip di antara mobil macet">

## Menjalankan

```bash
npm install
npm start          # buka http://localhost:3000
```

Buka dari HP di Wi-Fi yang sama lewat `http://IP-KOMPUTER:3000`. Teman yang membuka alamat yang sama otomatis muncul di dunia kamu.

Buat main dari mana saja, deploy repo ini ke layanan Node yang mendukung WebSocket (Render, Railway, Fly.io, VPS). Perintah start: `npm start`, port dari env `PORT`. Kalau halaman ditaruh di hosting statis, arahkan ke server dengan `?server=wss://alamat-server/ws`.

## Isi game

- **Peta**: bentuk jalan, rel, kali, dan waduk asli dari OpenStreetMap: Jl. Buaran Raya, Pahlawan Seribu, Ciater Raya, Haji Jamat, Masjid Buaran, Raya Puspiptek, Raya Serpong, Tandon Ciater, Stasiun Serpong dan Rawa Buntu. Skala 0,32 (sekitar 6 x 6 km jadi 1,9 x 1,9 km). Bangunan dan nama usaha fiktif.
- **Jadwal hybrid**: WFH Senin, Rabu, Jumat. WFO Selasa dan Kamis naik KRL ke Sudirman. Tugas harian berganti tiap hari.
- **Keluarga**: Rani (istri) dan Dafa (kelas 3 SD). Antar jemput sekolah, bantu PR, titipan belanja, piknik.
- **Kerja**: cari bug, deploy, pulihkan server, urutkan tiket, meeting.
- **Warga**: 20 NPC bernama dengan jadwal sendiri, plus orang lewat. Bisa ngobrol, bertanya, bercanda, memberi barang, atau mengetik bebas (balasan berdasarkan kata kunci).
- **Misi**: 9 misi cerita dan permintaan warga acak tanpa batas.
- **Macet**: jam sibuk di Puspitek dan Ciater. Naik motor untuk nyelip, dapat skor dan struk perjalanan.
- **Online**: satu cluster berisi NPC dan pemain asli. Tiap pemain punya rumah tetap di Ciater Jaya. Bisa ketuk pintu, chat, berteman, traktir, nebeng, joget.

## Simpan

Progres tersimpan otomatis tiap 6 detik dan saat halaman ditutup, termasuk posisi terakhir dan kendaraan. Untuk pindah HP: menu Setelan, salin kode simpan, tempel di HP baru.

## Deploy

Setiap push ke `main` otomatis tayang lewat GitHub Pages (`.github/workflows/pages.yml`). Mode online di Pages memakai Supabase Realtime yang sama dengan Tawaf 3D (`public/config.js`). Main di ruang sendiri: tambahkan `?ruang=namaruang` di link.

## Kontrol

| | HP | Komputer |
|---|---|---|
| Jalan / setir | stik kiri | WASD |
| Lihat sekeliling | geser layar, cubit untuk zoom | mouse, scroll |
| Interaksi | Aksi | E |
| Naik / turun | Naik | F |
| Lari / rem | Lari / Rem | Shift / Spasi |
| HP, peta, chat | HP | P, M, T |

## Struktur

```
server.js            server file + relay WebSocket
public/js/core.js    material, shader, tabrakan
public/js/gfx.js     langit, cahaya, SSR, bloom, AO, motion blur, color grade
public/js/world.js   peta, bangunan, interior
public/js/chars.js   manusia dan kendaraan
public/js/data.js    warga, dialog, barang, misi, jadwal  <- paling enak diedit
public/js/main.js    aturan permainan
public/js/modelgl.js pemuat model kendaraan
public/model/        model kendaraan (lihat Kredit)
test/alur.py         tes alur otomatis (Playwright)
```

Volumetric light: berkas matahari (Seimbang dan Cantik) dan sorot lampu jalan/kendaraan (semua mode, memakai instancing).

Tingkat grafik (Hemat, Seimbang, Cantik) ada di layar awal dan menu Setelan. AO aktif di Seimbang (versi ringan) dan Cantik (GTAO). Hemat mematikan AO, pantulan jalan basah, bloom, motion blur, dan color grade.

## Kredit model 3D

| Model | Pembuat | Lisensi |
|---|---|---|
| [Poor Model] '09 Aznava 1.5 S ([Sketchfab](https://sketchfab.com/3d-models/poor-model-09-aznava-15-s-e592e92bc25c413db82597da46f9e947)) | untitled.vvti | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Indonesian LMPV 1 ([Sketchfab](https://sketchfab.com/3d-models/indonesian-lmpv-1-835fc6d910444b2db3627eeacb747ca1)) | Han66st | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| MPV 2 ([Sketchfab](https://sketchfab.com/3d-models/mpv-2-eff0a2db0bcf46c59c5bfe1c8804083d)) | Han66st | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Updated] 2000 Toyota Kijang Krista ([Sketchfab](https://sketchfab.com/3d-models/updated-2000-toyota-kijang-krista-78ec7505556d4e0b82da4600d6220983)) | untitled.vvti | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 2011 - 13 Toyota Kijang Innova 2.0 G TGN40 ([Sketchfab](https://sketchfab.com/3d-models/2011-13-toyota-kijang-innova-20-g-tgn40-3069bcbb3ee843a0bd2aa148c7a43130)) | untitled.vvti | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Angkutan Kota (Angkot DKI) ([Sketchfab](https://sketchfab.com/3d-models/angkutan-kota-angkot-dki-a406663c6a5c4645bce05e4711ff0dbc)) | Cubic Studio 3D | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Vario PSX Style - Han66st ([Sketchfab](https://sketchfab.com/3d-models/vario-psx-style-han66st-6c67aa3f3c60455ba12780f442c65a81)) | Han66st | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Honda Supra x 125 ([Sketchfab](https://sketchfab.com/3d-models/honda-supra-x-125-6d61abb3aa3a4161bda31ef783111015)) | untitled.vvti | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Model diubah: bagian digabung dan disederhanakan, logo dilepas, tulisan angkot dan pelat nomor diganti, celah panel ditambahkan, cat bisa diganti.

## Kredit karakter manusia

[Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), (c) 2020 Microsoft, lisensi MIT ([teks lisensi](public/model/LISENSI-Rocketbox.txt)). Mesh disederhanakan, dipasang ke kerangka game ini, dan sebagian warnanya disesuaikan.
