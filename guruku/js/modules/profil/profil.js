// ==========================================
// MODULE: PROFIL GURU
// ==========================================
import { STATE, saveState, stateReady } from '../../core/state.js';
import { showToast, esc } from '../../core/utils.js';

function loadProfilKeForm() {
    if (!STATE.profil) return;
    
    const inputNama = document.getElementById('profil-nama');
    const inputNip = document.getElementById('profil-nip');
    const inputSekolah = document.getElementById('profil-sekolah');

    if (inputNama) inputNama.value = STATE.profil.nama || '';
    if (inputNip) inputNip.value = STATE.profil.nip || '';
    if (inputSekolah) inputSekolah.value = STATE.profil.sekolah || '';
}

function handleSubmitProfil(e) {
    e.preventDefault();
    const nama = document.getElementById('profil-nama').value.trim();
    const nip = document.getElementById('profil-nip').value.trim();
    const sekolah = document.getElementById('profil-sekolah').value.trim();

    if (!nama) return showToast('Nama tidak boleh kosong.', 'error');

    STATE.profil = {
        ...STATE.profil,
        nama,
        nip,
        sekolah,
        terakhirDiperbarui: new Date().toISOString()
    };
    
    saveState();
    updateUIProfil();
    showToast('Profil berhasil diperbarui.');
}

export function updateUIProfil() {
    // Fungsi ini memperbarui teks profil di sidebar atau header navbar
    if (!STATE.profil) return;

    const displayNamaElements = document.querySelectorAll('.display-profil-nama');
    const displaySekolahElements = document.querySelectorAll('.display-profil-sekolah');

    displayNamaElements.forEach(el => el.textContent = esc(STATE.profil.nama || 'Guru'));
    displaySekolahElements.forEach(el => el.textContent = esc(STATE.profil.sekolah || '-'));
}

export async function initProfil() {
    await stateReady;
    
    loadProfilKeForm();
    updateUIProfil();

    const formProfil = document.getElementById('form-profil');
    if (formProfil) {
        formProfil.addEventListener('submit', handleSubmitProfil);
    }
}