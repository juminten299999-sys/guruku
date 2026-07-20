// ==========================================
// MODULE: NILAI SISWA
// ==========================================
import { STATE, saveState, stateReady } from '../../core/state.js';
import { showToast, esc, showConfirm } from '../../core/utils.js';

// Fungsi untuk mengisi dropdown opsi siswa dan mapel secara dinamis
function populateDropdowns() {
    const selectSiswa = document.getElementById('nilai-siswa');
    const selectMapel = document.getElementById('nilai-mapel');
    
    if (selectSiswa && STATE.siswa) {
        selectSiswa.innerHTML = '<option value="">-- Pilih Siswa --</option>' + 
            STATE.siswa.map(s => `<option value="${esc(s.id.toString())}">${esc(s.nama)}</option>`).join('');
    }
    
    if (selectMapel && STATE.mapel) {
        selectMapel.innerHTML = '<option value="">-- Pilih Mata Pelajaran --</option>' + 
            STATE.mapel.map(m => `<option value="${esc(m.id.toString())}">${esc(m.nama)}</option>`).join('');
    }
}

function handleSubmitNilai(e) {
    e.preventDefault();
    const siswaId = document.getElementById('nilai-siswa').value;
    const mapelId = document.getElementById('nilai-mapel').value;
    const jenis = document.getElementById('nilai-jenis').value;
    const angka = document.getElementById('nilai-angka').value.trim();

    if (!siswaId || !mapelId || !jenis || !angka) return showToast('Lengkapi semua kolom nilai.', 'error');

    if (!STATE.nilai) STATE.nilai = [];
    STATE.nilai.push({ id: Date.now(), siswaId, mapelId, jenis, angka: Number(angka) });
    saveState();

    // Hanya reset input angka agar guru bisa cepat input nilai selanjutnya
    document.getElementById('nilai-angka').value = ''; 
    renderNilai();
    showToast('Nilai berhasil disimpan.');
}

export function renderNilai() {
    const tbody = document.getElementById('tabel-nilai');
    if (!STATE.nilai || STATE.nilai.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">Belum ada data nilai.</td></tr>`;
        return;
    }

    const rowsHtml = STATE.nilai.map((n, index) => {
        // Cari nama siswa dan mapel berdasarkan ID
        const siswa = STATE.siswa?.find(s => s.id.toString() === n.siswaId) || { nama: '[Data Dihapus]' };
        const mapel = STATE.mapel?.find(m => m.id.toString() === n.mapelId) || { nama: '[Data Dihapus]' };
        
        return `
        <tr>
            <td>${esc(siswa.nama)}</td>
            <td>${esc(mapel.nama)}</td>
            <td>${esc(n.jenis)}</td>
            <td><strong>${esc(n.angka.toString())}</strong></td>
            <td><button class="btn btn-danger" data-action="delete" data-index="${index}" title="Hapus"><i class="fa-solid fa-trash"></i></button></td>
        </tr>
        `;
    }).join('');
    
    tbody.innerHTML = rowsHtml;
}

function hapusNilai(index) {
    showConfirm('Apakah Anda yakin ingin menghapus data nilai ini?', () => {
        STATE.nilai.splice(index, 1);
        saveState();
        renderNilai();
        showToast('Data nilai berhasil dihapus.');
    });
}

export async function initNilai() {
    await stateReady;
    
    // Render dropdown setiap kali modul di-init
    populateDropdowns(); 
    
    document.getElementById('form-nilai').addEventListener('submit', handleSubmitNilai);
    document.getElementById('tabel-nilai').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="delete"]');
        if (!btn) return;
        hapusNilai(Number(btn.dataset.index));
    });
    
    renderNilai();
}