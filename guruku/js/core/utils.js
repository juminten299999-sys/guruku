// ==========================================
// CORE: UTILS
// ==========================================
// Kumpulan util kecil lintas modul: escape HTML, toast notifikasi, dan
// modal konfirmasi (pengganti window.confirm bawaan browser).
//
// File ini BARU dibuat sekarang karena siswa.js butuh showConfirm() (dipakai
// saat hapus siswa) dan showToast() — sebelumnya di script.js lama, dua
// fungsi ini didefinisikan SEKALI secara global dan dipakai di mana saja.
// Di arsitektur modular, supaya tidak terduplikasi di tiap modul (siswa.js,
// nanti absensi.js, nilai.js, dst), keduanya dipindah ke sini.
//
// Modul lain tinggal:
//   import { esc, showToast, showConfirm } from '../core/utils.js';
//
// Catatan: dashboard.js (dibuat sebelum file ini ada) masih punya salinan
// esc()/getTodayString()/getFormattedDate() lokal sendiri. Itu aman, tidak
// perlu buru-buru diubah — tapi kalau mau konsisten, silakan pindahkan juga
// isinya ke sini nanti dan ganti importnya.

export function esc(value) {
    // Escape teks yang berasal dari input guru sebelum masuk innerHTML, supaya
    // nama/catatan yang mengandung <, >, &, kutip dsb. tidak merusak layout
    // atau menyisipkan markup asing.
    return String(value ?? '').replace(/[&<>"']/g, (m) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
}

export function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) {
        console.warn('showToast(): #toast-container tidak ditemukan di halaman ini.', message);
        return;
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${esc(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('leaving');
        setTimeout(() => toast.remove(), 200);
    }, 3200);
}

// ------------------------------------------
// Modal konfirmasi. Beda dari versi lama: callback disimpan di closure modul
// ini (bukan variabel global `confirmCallback`), dan listener tombol
// Ya/Batal/klik-di-luar-modal hanya dipasang SEKALI (attachConfirmListenersOnce)
// walau showConfirm() dipanggil berkali-kali dari modul manapun.
// ------------------------------------------
let _confirmCallback = null;
let _confirmListenersAttached = false;

function attachConfirmListenersOnce() {
    if (_confirmListenersAttached) return;
    const modal = document.getElementById('confirm-modal');
    const yesBtn = document.getElementById('confirm-yes');
    const noBtn = document.getElementById('confirm-no');
    if (!modal || !yesBtn) return; // elemen modal belum ada di halaman ini

    yesBtn.addEventListener('click', () => {
        const cb = _confirmCallback;
        closeConfirm();
        if (cb) cb();
    });
    noBtn?.addEventListener('click', closeConfirm);
    modal.addEventListener('click', (e) => {
        if (e.target.id === 'confirm-modal') closeConfirm();
    });
    _confirmListenersAttached = true;
}

export function showConfirm(message, onConfirm) {
    attachConfirmListenersOnce();
    const msgEl = document.getElementById('confirm-message');
    const modal = document.getElementById('confirm-modal');
    if (!msgEl || !modal) {
        console.warn('showConfirm(): elemen modal konfirmasi tidak ditemukan.');
        return;
    }
    msgEl.textContent = message;
    _confirmCallback = onConfirm;
    modal.classList.add('open');
}

export function closeConfirm() {
    document.getElementById('confirm-modal')?.classList.remove('open');
    _confirmCallback = null;
}

// ------------------------------------------
// STATE.attendance[tanggal][absen] BERUBAH BENTUK di modul absensi.js versi
// baru: dari string status ('hadir'/'sakit'/'izin'/'alpha') menjadi objek
// { status, catatan }, supaya bisa menampung catatan per siswa.
//
// Guru yang sudah pakai versi lama (chip, tanpa catatan) datanya masih
// tersimpan sebagai STRING di localForage. getAttendanceEntry() menormalkan
// KEDUA bentuk itu jadi satu bentuk objek yang konsisten, supaya modul mana
// pun (absensi.js, dashboard.js, nanti rekap.js) tidak perlu tahu format
// mana yang sedang dibaca.
// ------------------------------------------
export function getAttendanceEntry(raw) {
    if (typeof raw === 'string') return { status: raw, catatan: '' };
    if (raw && typeof raw === 'object') return { status: raw.status || '', catatan: raw.catatan || '' };
    return { status: '', catatan: '' };
}
