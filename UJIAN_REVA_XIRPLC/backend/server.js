const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ALAT
app.get('/api/alat', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT alat.id_alat, alat.id_kategori, alat.nama_alat,
      alat.kondisi, alat.stok, alat.lokasi,
      kategori_alat.nama_kategori AS nama_kategori
      FROM alat
      INNER JOIN kategori_alat
      ON alat.id_kategori = kategori_alat.id_kategori
      ORDER BY alat.id_alat
    `);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil seluruh alat:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data alat' });
  }
});

app.get('/api/alat/:id_alat', async (req, res) => {
  const id_alat = Number(req.params.id_alat);

  if (!Number.isSafeInteger(id_alat) || id_alat <= 0) {
    return res.status(400).json({ message: 'ID alat harus berupa bilangan bulat positif' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM alat WHERE id_alat = $1',
      [id_alat]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alat tidak ditemukan' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil data alat:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data alat' });
  }
});

app.post('/api/alat', async (req, res) => {
  const { nama_alat, kondisi, stok, lokasi, id_kategori } = req.body || {};

  if (
    typeof nama_alat !== 'string' || !nama_alat.trim() ||
    typeof kondisi !== 'string' ||
    !Number.isInteger(stok) || stok < 0 ||
    typeof lokasi !== 'string' || !lokasi.trim() ||
    !Number.isInteger(id_kategori) || id_kategori <= 0
  ) {
    return res.status(400).json({ message: 'Data alat tidak valid' });
  }

  try {
    const result = await pool.query(`
      INSERT INTO alat (nama_alat, kondisi, stok, lokasi, id_kategori)
      VALUES ($1, $2, $3, $4, $5) RETURNING *
    `, [nama_alat.trim(), kondisi.trim(), stok, lokasi.trim(), id_kategori]);

    res.status(201).json({
      message: 'Alat berhasil ditambahkan',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menambahkan alat:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat menambahkan data' });
  }
});

app.put('/api/alat/:id_alat', async (req, res) => {
  const id_alat = Number(req.params.id_alat);
  const { nama_alat, kondisi, stok, lokasi, id_kategori } = req.body || {};

  if (!Number.isSafeInteger(id_alat) || id_alat <= 0) {
    return res.status(400).json({ message: 'ID alat tidak valid' });
  }

  if (
    typeof nama_alat !== 'string' || !nama_alat.trim() ||
    typeof kondisi !== 'string' ||
    !Number.isInteger(stok) || stok < 0 ||
    typeof lokasi !== 'string' || !lokasi.trim() ||
    !Number.isInteger(id_kategori) || id_kategori <= 0
  ) {
    return res.status(400).json({ message: 'Data alat tidak valid' });
  }

  try {
    const result = await pool.query(`
      UPDATE alat SET nama_alat = $1, kondisi = $2, stok = $3,
      lokasi = $4, id_kategori = $5
      WHERE id_alat = $6 RETURNING *
    `, [nama_alat.trim(), kondisi.trim(), stok, lokasi.trim(), id_kategori, id_alat]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alat tidak ditemukan' });
    }

    res.status(200).json({
      message: 'Alat berhasil diperbarui',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal memperbarui alat:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat memperbarui alat' });
  }
});

app.delete('/api/alat/:id_alat', async (req, res) => {
  const id_alat = Number(req.params.id_alat);

  if (!Number.isSafeInteger(id_alat) || id_alat <= 0) {
    return res.status(400).json({ message: 'ID alat tidak valid' });
  }

  try {
    const result = await pool.query(
      'DELETE FROM alat WHERE id_alat = $1 RETURNING *',
      [id_alat]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alat tidak ditemukan' });
    }

    res.status(200).json({
      message: 'Alat berhasil dihapus',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menghapus alat:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat menghapus alat!! Karena masih mempunyai riwayat peminjaman!!' });
  }
});

// KATEGORI ALAT
app.get('/api/kategori_alat', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM kategori_alat ORDER BY id_kategori'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil kategori alat:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data kategori alat' });
  }
});

app.get('/api/kategori_alat/:id_kategori', async (req, res) => {
  const id_kategori = Number(req.params.id_kategori);

  if (!Number.isSafeInteger(id_kategori) || id_kategori <= 0) {
    return res.status(400).json({ message: 'ID kategori tidak valid' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM kategori_alat WHERE id_kategori = $1',
      [id_kategori]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Kategori alat tidak ditemukan' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil kategori alat:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data kategori' });
  }
});

// PEMINJAMAN
app.get('/api/peminjaman', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM peminjaman ORDER BY id_peminjaman'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil peminjaman:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data peminjaman' });
  }
});

app.get('/api/peminjaman/:id_peminjaman', async (req, res) => {
  const id_peminjaman = Number(req.params.id_peminjaman);

  if (!Number.isSafeInteger(id_peminjaman) || id_peminjaman <= 0) {
    return res.status(400).json({ message: 'ID peminjaman tidak valid' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM peminjaman WHERE id_peminjaman = $1',
      [id_peminjaman]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil peminjaman:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data peminjaman' });
  }
});

// VALIDASI PEMINJAMAN
function validasiPeminjaman(data) {
  const id_alat = Number(data.id_alat);
  const jumlah = Number(data.jumlah);

  if (
    !Number.isSafeInteger(id_alat) || id_alat <= 0 ||
    typeof data.nama_peminjam !== 'string' || !data.nama_peminjam.trim() ||
    typeof data.kelas !== 'string' || !data.kelas.trim() ||
    !Number.isSafeInteger(jumlah) || jumlah <= 0 ||
    !['Dipinjam', 'Terlambat', 'Dikembalikan'].includes(data.status)
  ) return null;

  return {
    id_alat,
    nama_peminjam: data.nama_peminjam.trim(),
    kelas: data.kelas.trim(),
    tanggal_pinjam: data.tanggal_pinjam,
    tanggal_kembali: data.status === 'Dipinjam'
        ? null
        : (data.tanggal_kembali || null),
    jumlah,
    status: data.status
  };
}

// MENAMBAHKAN PEMINJAMAN
app.post('/api/peminjaman', async (req, res) => {
  const data = validasiPeminjaman(req.body || {});

  if (!data) {
    return res.status(400).json({ message: 'Data peminjaman tidak valid' });
  }

  let client;
  let transaksiDimulai = false;

  try {
    client = await pool.connect();
    await client.query('BEGIN');
    transaksiDimulai = true;

    const alat = await client.query(`
      SELECT id_alat, nama_alat, stok FROM alat
      WHERE id_alat = $1 FOR UPDATE
    `, [data.id_alat]);

    if (alat.rows.length === 0) {
      await client.query('ROLLBACK');
      transaksiDimulai = false;
      return res.status(404).json({ message: 'Alat tidak ditemukan' });
    }

    const stokTersedia = Number(alat.rows[0].stok);

    if (
      ['Dipinjam', 'Terlambat'].includes(data.status) &&
      data.jumlah > stokTersedia
    ) {
      await client.query('ROLLBACK');
      transaksiDimulai = false;

      const pesan = 'Gagal mengambil data peminjaman: stok alat tidak mencukupi untuk peminjaman ini!';
      console.log(pesan);
      return res.status(400).json({ message: pesan });
    }

    const result = await client.query(`
      INSERT INTO peminjaman
      (id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
    `, [
      data.id_alat, data.nama_peminjam, data.kelas,
      data.tanggal_pinjam, data.tanggal_kembali,
      data.jumlah, data.status
    ]);

    await client.query('COMMIT');
    transaksiDimulai = false;

    console.log('Peminjaman berhasil ditambahkan');
    res.status(201).json({
      message: 'Peminjaman berhasil ditambahkan',
      data: result.rows[0]
    });
  } catch (error) {
    if (client && transaksiDimulai) {
      await client.query('ROLLBACK').catch(() => {});
    }

    console.error('Gagal menambahkan peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat menambahkan peminjaman',
      error: error.message
    });
  } finally {
    if (client) client.release();
  }
});

// MEMPERBARUI PEMINJAMAN
app.put('/api/peminjaman/:id_peminjaman', async (req, res) => {
  const id_peminjaman = Number(req.params.id_peminjaman);
  const data = validasiPeminjaman(req.body || {});

  if (!Number.isSafeInteger(id_peminjaman) || id_peminjaman <= 0) {
    return res.status(400).json({ message: 'ID peminjaman tidak valid' });
  }

  if (!data) {
    return res.status(400).json({ message: 'Data peminjaman tidak valid' });
  }

  let client;
  let transaksiDimulai = false;

  try {
    client = await pool.connect();
    await client.query('BEGIN');
    transaksiDimulai = true;

    const peminjamanLama = await client.query(`
      SELECT * FROM peminjaman
      WHERE id_peminjaman = $1 FOR UPDATE
    `, [id_peminjaman]);

    if (peminjamanLama.rows.length === 0) {
      await client.query('ROLLBACK');
      transaksiDimulai = false;
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    }

    const lama = peminjamanLama.rows[0];

    const idAlatTerkait = [...new Set([
      Number(lama.id_alat), data.id_alat
    ])].sort((a, b) => a - b);

    const alatTerkunci = await client.query(`
      SELECT id_alat, nama_alat, stok FROM alat
      WHERE id_alat = ANY($1::int[])
      ORDER BY id_alat FOR UPDATE
    `, [idAlatTerkait]);

    if (alatTerkunci.rows.length !== idAlatTerkait.length) {
      await client.query('ROLLBACK');
      transaksiDimulai = false;
      return res.status(404).json({ message: 'Alat tidak ditemukan' });
    }

    const alatBaru = alatTerkunci.rows.find(
      alat => Number(alat.id_alat) === data.id_alat
    );

    let stokTersedia = Number(alatBaru.stok);

    const statusLamaAktif = ['Dipinjam', 'Terlambat'].includes(lama.status);
    const statusBaruAktif = ['Dipinjam', 'Terlambat'].includes(data.status);

    if (statusLamaAktif && Number(lama.id_alat) === data.id_alat) {
      stokTersedia += Number(lama.jumlah);
    }

    if (statusBaruAktif && data.jumlah > stokTersedia) {
      await client.query('ROLLBACK');
      transaksiDimulai = false;

      const pesan = 'Gagal mengambil data peminjaman: stok alat tidak mencukupi untuk peminjaman ini!';
      console.log(pesan);
      return res.status(400).json({ message: pesan });
    }

    const result = await client.query(`
      UPDATE peminjaman SET
      id_alat = $1, nama_peminjam = $2, kelas = $3,
      tanggal_pinjam = $4, tanggal_kembali = $5,
      jumlah = $6, status = $7
      WHERE id_peminjaman = $8 RETURNING *
    `, [
      data.id_alat, data.nama_peminjam, data.kelas,
      data.tanggal_pinjam, data.tanggal_kembali,
      data.jumlah, data.status, id_peminjaman
    ]);

    await client.query('COMMIT');
    transaksiDimulai = false;

    console.log('Peminjaman berhasil diperbarui');
    res.status(200).json({
      message: 'Peminjaman berhasil diperbarui',
      data: result.rows[0]
    });
  } catch (error) {
    if (client && transaksiDimulai) {
      await client.query('ROLLBACK').catch(() => {});
    }

    console.error('Gagal memperbarui peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat memperbarui peminjaman',
      error: error.message
    });
  } finally {
    if (client) client.release();
  }
});

// MENGHAPUS PEMINJAMAN
app.delete('/api/peminjaman/:id_peminjaman', async (req, res) => {
  const id_peminjaman = Number(req.params.id_peminjaman);

  if (!Number.isSafeInteger(id_peminjaman) || id_peminjaman <= 0) {
    return res.status(400).json({ message: 'ID peminjaman tidak valid' });
  }

  try {
    const result = await pool.query(`
      DELETE FROM peminjaman
      WHERE id_peminjaman = $1 RETURNING *
    `, [id_peminjaman]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    }

    res.status(200).json({
      message: 'Peminjaman berhasil dihapus',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menghapus peminjaman:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan saat menghapus peminjaman' });
  }
});

// MENJALANKAN SERVER
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});