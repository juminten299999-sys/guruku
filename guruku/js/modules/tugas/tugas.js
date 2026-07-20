// ==========================================
// MODULE: TUGAS / PR
// ==========================================
import { STATE, saveState, stateReady } from '../../core/state.js';
import { showToast, esc, showConfirm } from '../../core/utils.js';

function populateMapelDropdown() {
    const selectMapel = document.getElementById('tugas-mapel');
    if (selectMapel && STATE.mapel) {
        selectMapel.innerHTML = '<option value="">-- Pilih Mata Pelajaran --</option>' + 
            STATE.mapel.map(m => `<option value="${esc(m.id.toString())}">${esc(m.nama)}</option>`).join('');
    }
}

function handleSubmitTugas(e) {
    e.preventDefault();
    const tanggal = document.getElementById('tugas-tanggal').value;
    const mapelId = document.getElementById('tugas-mapel').value;
    const judul = document.getElementById('tugas-judul').value.trim();
    const deskripsi = document.getElementById('tugas-deskripsi').value.trim();

    if (!tanggal || !mapelId || !judul) return showToast('Lengkapi tanggal, mapel, dan judul tugas.', 'error');

    if (!STATE.tugas) STATE.tugas = [];
    STATE.tugas.push({ id: Date.now(), tanggal, mapelId, judul, deskripsi });
    // Urutkan dari yang terbaru
    STATE.tugas.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
    saveState();

    document.getElementById('form-tugas').reset();
    document.getElementById('tugas-tanggal').value = new Date().toISOString().split('T')[0]; // Set ke hari ini
    renderTugas();
    showToast('Tugas berhasil ditambahkan.');
}

export function renderTugas() {
    const tbody = document.getElementById('tabel-tugas');
    if (!STATE.tugas || STATE.tugas.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">Belum ada catatan tugas.</td></tr>`;
        return;
    }

    const rowsHtml = STATE.tugas.map((t, index) => {
        const mapel = STATE.mapel?.find(m => m.id.toString() === t.mapelId) || { nama: '[Data Dihapus]' };
        return `
        <tr>
            <td class="mono">${esc(t.tanggal)}</td>
            <td><strong>${esc(mapel.nama)}</strong></td>
            <td>${esc(t.judul)}</td>
            <td>${esc(t.deskripsi)}</td>
            <td><button class="btn btn-danger" data-action="delete" data-index="${index}" title="Hapus"><i class="fa-solid fa-trash"></i></button></td>
        </tr>
        `;
    }).join('');
    
    tbody.innerHTML = rowsHtml;
}

function hapusTugas(index) {
    showConfirm('Hapus catatan tugas ini?', () => {
        STATE.tugas.splice(index, 1);
        saveState();
        renderTugas();
        showToast('Tugas berhasil dihapus.');
    });
}

export async function initTugas() {
    await stateReady;
    populateMapelDropdown();
    
    const inputTanggal = document.getElementById('tugas-tanggal');
    if (inputTanggal) inputTanggal.value = new Date().toISOString().split('T')[0];

    document.getElementById('form-tugas').addEventListener('submit', handleSubmitTugas);
    document.getElementById('tabel-tugas').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="delete"]');
        if (!btn) return;
        hapusTugas(Number(btn.dataset.index));
    });
    
    renderTugas();
}