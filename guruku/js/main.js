// js/main.js
import { stateReady } from './core/state.js';
import { initNavigation, initModals, initMobileSidebar } from './core/ui.js';
import { initAuth } from './services/firebase.js';

// Import modul yang sudah di-refactor
import { initDashboard } from './modules/dashboard/dashboard.js';
import { initSiswa } from './modules/siswa.js';
import { initAbsensi } from './modules/absensi/absensi.js';
import { initJurnal } from './modules/jurnal/jurnal.js';
import { initJadwal } from './modules/jadwal/jadwal.js';
import { initNilai } from './modules/nilai/nilai.js';
import { initMapel } from './modules/mapel/mapel.js';
import { initTugas } from './modules/tugas/tugas.js';
import { initCatatan } from './modules/catatan/catatan.js';
import { initEkskul } from './modules/ekskul/ekskul.js';
import { initPiket } from './modules/piket/piket.js';
import { initRekap } from './modules/rekap/rekap.js';
import { initProfil } from './modules/profil/profil.js';

async function bootstrap() {
    console.log('Aplikasi GuruKu Modular dimulai...');

    // 1. Muat STATE dari IndexedDB (localForage) secara async SEBELUM
    //    modul manapun mencoba merender data (pakai stateReady dari Claude)
    await stateReady;
    console.log('Database localForage siap!');

    // 2. Pasang komponen UI generik (toast/modal sudah siap dipakai modul lain).
    // Pastikan file core/ui.js lu udah ada ya biar nggak error.
    if (typeof initModals === 'function') initModals();
    if (typeof initNavigation === 'function') initNavigation();
    if (typeof initMobileSidebar === 'function') initMobileSidebar();

    // 3. Pasang listener & render awal tiap modul halaman.
    await initDashboard();
    await initSiswa();
    await initAbsensi();
    await initJurnal();
    await initJadwal();
    await initNilai();
    await initMapel();
    await initTugas();
    await initCatatan();
    await initEkskul();
    await initPiket();
    await initRekap();
    await initProfil();

    // 4. Baru sambungkan ke Firebase (auth + realtime sync ke Firestore).
    // Pastikan file services/firebase.js lu udah siap
    if (typeof initAuth === 'function') initAuth();
}

bootstrap();