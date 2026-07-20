// ==========================================
// MODULE: MATA PELAJARAN
// ==========================================
import { STATE, saveState, stateReady } from '../../core/state.js';
import { showToast, esc, showConfirm } from '../../core/utils.js';

function handleSubmitMapel(e) {
    e.preventDefault();
    const nama = document.getElementById('mapel-nama').value.trim();
    const kkm = document.getElementById('mapel-kkm').value.trim();

    if (!nama || !kkm) return showToast('Lengkapi nama mapel dan KKM.', 'error');

    if (!STATE.mapel) STATE.mapel = [];
    STATE.mapel.push({ id: Date.now().toString(), nama, kkm: Number(kkm) });
    saveState();

    document.getElementById('form-mapel').reset();
    renderMapel();
    showToast('Mata pelajaran berhasil ditambahkan.');
}

export function renderMapel() {
    const tbody = document.getElementById('tabel-mapel');
    if (!STATE.mapel || STATE.mapel.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center">Belum ada data mata pelajaran.</td></tr>`;
        return;
    }

    const rowsHtml = STATE.mapel.map((m, index) => `
        <tr>
            <td><strong>${esc(m.nama)}</strong></td>
            <td>${esc(m.kkm.toString())}</td>
            <td><button class="btn btn-danger" data-action="delete" data-index="${index}" title="Hapus"><i class="fa-solid fa-trash"></i></button></td>
        </tr>
    `).join('');
    
    tbody.innerHTML = rowsHtml;
}

function hapusMapel(index) {
    const m = STATE.mapel[index];
    if (!m) return;
    showConfirm(`Hapus mata pelajaran ${m.nama}?`, () => {
        STATE.mapel.splice(index, 1);
        saveState();
        renderMapel();
        showToast('Mata pelajaran berhasil dihapus.');
    });
}

export async function initMapel() {
    await stateReady;
    document.getElementById('form-mapel').addEventListener('submit', handleSubmitMapel);
    
    document.getElementById('tabel-mapel').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="delete"]');
        if (!btn) return;
        hapusMapel(Number(btn.dataset.index));
    });
    
    renderMapel();
}