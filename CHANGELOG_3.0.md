Changelog — UINIB-ILMS 3.0
Supabase cloud integration
Menghubungkan frontend ke proyek `uinib-ilms-sg` menggunakan Supabase JS v2 dan publishable key.
Menambahkan autentikasi email/password, pendaftaran akun, sesi persisten, dan logout.
Menambahkan pemeriksaan role dari `public.user_roles`; akun tanpa role tidak dapat memuat data operasional.
Membaca daftar kampus, bidang, geometri PostGIS, metadata dokumen, dan audit log sesuai izin RLS.
Menghubungkan create/update bidang tanah ke `land_parcels`.
Menghubungkan geometri ke `parcel_geometries`; penghapusan geometri dilakukan secara soft-close (`is_current=false`) agar riwayat tidak dihapus.
Menghubungkan metadata dokumen ke `legal_documents` dan upload berkas ke bucket privat `land-legal-documents`; membuka dokumen melalui signed URL sementara 60 detik.
Menyesuaikan query berdasarkan peran agar pengguna tidak dipaksa membaca tabel yang memang tidak diizinkan oleh RLS.
Menambahkan panel status koneksi, identitas akun, role, dan sinkronisasi ulang.
Keamanan dan tata kelola
Hanya publishable key yang berada di frontend; tidak ada service-role/secret key.
Mengandalkan kebijakan RLS yang sudah ada di database; tidak menurunkan proteksi tabel.
Menggunakan trigger audit database yang sudah terpasang untuk perubahan data inti.
Tidak membuat akun super admin, role, master kampus, atau data aset secara otomatis.
Tidak melakukan migrasi otomatis data localStorage v2.9 ke database.
Verifikasi
Proyek Supabase terdeteksi `ACTIVE_HEALTHY`.
Tujuh tabel inti ditemukan dan RLS aktif.
Bucket dokumen ditemukan dalam keadaan privat.
Trigger audit ditemukan pada tabel bidang, geometri, dokumen, dan verifikasi.
SQL advisor: tidak ditemukan temuan security/performance berlevel warning/critical pada hasil pemeriksaan; terdapat catatan performa info berupa foreign key tanpa indeks dan indeks yang belum digunakan.
JavaScript syntax check: lulus.
Browser end-to-end belum dapat dinyatakan lulus sampai akun pertama diberi role dan diuji pada browser pengguna.
Catatan data awal
Pada pemeriksaan saat rilis, jumlah baris di `campuses`, `user_roles`, `land_parcels`, `parcel_geometries`, `legal_documents`, dan `land_verifications` adalah nol. Ini adalah keadaan database saat pemeriksaan, bukan pernyataan bahwa UINIB tidak memiliki aset tanah.
