UINIB-ILMS 3.0 — Operating Model
1. Cakupan
Register induk mencakup aset tanah UIN Imam Bonjol Padang di seluruh kampus, tanah hibah, dan aset di luar kampus. Setiap bidang harus mempunyai kode unik, deskripsi lokasi, asal perolehan, luas jika didukung dokumen, referensi sumber, unit penanggung jawab, dan status verifikasi.
2. Peran
`super_admin`: pengelolaan lintas institusi dan penetapan role.
`asset_manager`: pengelolaan register aset sesuai cakupan role.
`legal_verifier`: pemeriksaan dokumen dan catatan verifikasi.
`gis_editor`: pemutakhiran geometri.
`auditor`: pemeriksaan bukti dan audit log.
`executive_viewer`: pemantauan informasi yang diizinkan.
Penetapan role dilakukan oleh administrator berwenang. Akun yang baru mendaftar tidak otomatis memperoleh akses.
3. Alur data
Admin memverifikasi identitas pengguna dan memberikan role.
Master kampus/lokasi disusun berdasarkan dokumen resmi institusi.
Asset manager memasukkan register berdasarkan sumber yang dapat ditelusuri.
GIS editor memasukkan geometri beserta metode, CRS, tanggal survei, dan akurasi bila tersedia.
Dokumen legal diunggah ke bucket privat; metadata dihubungkan ke UUID bidang.
Legal verifier mencatat hasil pemeriksaan melalui modul verifikasi.
Auditor meninjau jejak perubahan yang direkam trigger database.
4. Kontrol
RLS database adalah kontrol akses utama; kontrol UI bukan pengganti RLS.
Dokumen disimpan pada bucket privat. Hindari tautan publik untuk dokumen legal.
Penghapusan geometri dari aplikasi menggunakan penonaktifan record aktif, bukan penghapusan riwayat.
Data localStorage versi lama tidak otomatis masuk ke database.
Backup snapshot aplikasi tidak menggantikan backup database dan objek Storage.
5. Status dan kualitas bukti
Status `verified` hanya boleh diberikan setelah pemeriksaan oleh pejabat berwenang berdasarkan bukti resmi. Geometri digital, peta dasar, hasil digitasi, dan pemeriksaan topologi tidak membuktikan hak kepemilikan atau batas kadastral.
6. Kesiapan operasional saat rilis
Proyek database dan struktur RLS tersedia, tetapi master kampus dan role assignment masih kosong pada saat pemeriksaan. Penggunaan operasional mensyaratkan bootstrap super admin, penetapan daftar kampus resmi, pengujian login per role, uji CRUD terbatas, uji akses Storage, dan verifikasi audit log.
