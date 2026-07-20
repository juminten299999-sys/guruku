// ==========================================
// MODULE: CATATAN SISWA (Anekdotal / Kasus)
// ==========================================
import { STATE, saveState, stateReady } from '../../core/state.js';
import { showToast, esc, showConfirm } from '../../core/utils.js';

function populateSiswaDropdown() {
    const selectSiswa = document.getElementById('catatan-siswa');
    if (selectSiswa && STATE.siswa) {
        selectSiswa.innerHTML = '<option value="">-- Pilih Siswa --</option>' + 
            STATE.siswa.map(s => `<option value="${esc(s.id.toString())}">${esc(s.nama)}</option>`).join('');
    }
}

function handleSubmitCatatan(e) {
    e.preventDefault();
    const tanggal = document.getElementById('catatan-tanggal').value;
    const siswaId = document.getElementById('catatan-siswa').value;
    const kategori = document.getElementById('catatan-kategori').value; // e.g., Prestasi, Pelanggaran
    const isi = document.getElementById('catatan-isi').value.trim();

    if (!tanggal || !siswaId || !kategori || !isi) return showToast('Lengkapi semua kolom catatan.', 'error');

    if (!STATE.catatan) STATE.catatan = [];
    STATE.catatan.push({ id: Date.now(), tanggal, siswaId, kategori, isi });
    STATE.catatan.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
    saveState();

    document.getElementById('form-catatan').reset();
    document.getElementById('catatan-tanggal').value = new Date().toISOString().split('T')[0];
    renderCatatan();
    showToast('Catatan siswa berhasil disimpan.');
}

export function renderCatatan() {
    const tbody = document.getElementById('tabel-catatan');
    if (!STATE.catatan || STATE.catatan.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">Belum ada catatan siswa.</td></tr>`;
        return;
    }

    const rowsHtml = STATE.catatan.map((c, index) => {
        const siswa = STATE.siswa?.find(s => s.id.toString() === c.siswaId) || { nama: '[Data Dihapus]' };
        // Beri warna badge berdasarkan kategori (opsional, menyesuaikan CSS lu nanti)
        const badgeClass = c.kategori.toLowerCase() === 'prestasi' ? 'badge-success' : 'badge-warning';
        
        return `
        <tr>
            <td class="mono">${esc(c.tanggal)}</td>
            <td><strong>${esc(siswa.nama)}</strong></td>
            <td><span class="badge ${badgeClass}">${esc(c.kategori)}</span></td>
            <td>${esc(c.isi)}</td>
            <td><button class="btn btn-danger" data-action="delete" data-index="${index}" title="Hapus"><i class="fa-solid fa-trash"></i></button></td>
        </tr>
        `;
    }).join('');
    
    tbody.innerHTML = rowsHtml;
}

function hapusCatatan(index) {
    showConfirm('Hapus catatan ini secara permanen?', () => {
        STATE.catatan.splice(index, 1);
        saveState();
        renderCatatan();
        showToast('Catatan berhasil dihapus.');
    });
}

export async function initCatatan() {
    await stateReady;
    populateSiswaDropdown();
    
    const inputTanggal = document.getElementById('catatan-tanggal');
    if (inputTanggal) inputTanggal.value = new Date().toISOString().split('T')[0];

    document.getElementById('form-catatan').addEventListener('submit', handleSubmitCatatan);
    document.getElementById('tabel-catatan').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="delete"]');
        if (!btn) return;
        hapusCatatan(Number(btn.dataset.index));
    });
    
    renderCatatan();
}