// ==========================================
// MODULE: JADWAL PELAJARAN
// ==========================================
import { STATE, saveState, stateReady } from '../../core/state.js';
import { showToast, esc, showConfirm } from '../../core/utils.js';

function handleSubmitJadwal(e) {
    e.preventDefault();
    const hari = document.getElementById('jadwal-hari').value;
    const kelas = document.getElementById('jadwal-kelas').value.trim();
    const mapel = document.getElementById('jadwal-mapel').value.trim();
    const jam = document.getElementById('jadwal-jam').value.trim();

    if (!hari || !kelas || !mapel || !jam) return showToast('Lengkapi semua kolom jadwal.', 'error');

    if (!STATE.jadwal) STATE.jadwal = [];
    STATE.jadwal.push({ id: Date.now(), hari, kelas, mapel, jam });
    saveState();

    document.getElementById('form-jadwal').reset();
    renderJadwal();
    showToast('Jadwal berhasil ditambahkan.');
}

export function renderJadwal() {
    const tbody = document.getElementById('tabel-jadwal');
    if (!STATE.jadwal || STATE.jadwal.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">Belum ada data jadwal pelajaran.</td></tr>`;
        return;
    }

    const rowsHtml = STATE.jadwal.map((j, index) => `
        <tr>
            <td>${esc(j.hari)}</td>
            <td>${esc(j.kelas)}</td>
            <td><strong>${esc(j.mapel)}</strong></td>
            <td>${esc(j.jam)}</td>
            <td><button class="btn btn-danger" data-action="delete" data-index="${index}" title="Hapus"><i class="fa-solid fa-trash"></i></button></td>
        </tr>
    `).join('');
    
    tbody.innerHTML = rowsHtml;
}

function hapusJadwal(index) {
    const j = STATE.jadwal[index];
    if (!j) return;
    showConfirm(`Hapus jadwal ${j.mapel} untuk kelas ${j.kelas}?`, () => {
        STATE.jadwal.splice(index, 1);
        saveState();
        renderJadwal();
        showToast('Jadwal berhasil dihapus.');
    });
}

export async function initJadwal() {
    await stateReady;
    document.getElementById('form-jadwal').addEventListener('submit', handleSubmitJadwal);
    
    // Event delegation untuk tombol hapus
    document.getElementById('tabel-jadwal').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="delete"]');
        if (!btn) return;
        hapusJadwal(Number(btn.dataset.index));
    });
    
    renderJadwal();
}