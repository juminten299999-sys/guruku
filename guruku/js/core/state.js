// ==========================================
// CORE: STATE MANAGEMENT (localForage)
// ==========================================
// Menggantikan "Bagian 1: STATE MANAGEMENT & INISIALISASI" di script.js lama
// (loadFromStorage + localStorage sinkron) dengan localForage (IndexedDB,
// ASYNC) sebagai mesin penyimpanan utama.
//
// PENTING — MIGRASI DATA LAMA:
// Guru yang sudah pakai versi lama datanya tersimpan lewat localStorage di
// key 'max08_*'. localForage secara default memakai IndexedDB sebagai
// driver -> BUKAN storage yang sama dengan localStorage walau nama key-nya
// sama. Tanpa penanganan, data lama akan terlihat "hilang" begitu versi
// modular ini dipakai. Karena itu readWithLegacyFallback() di bawah SELALU
// cek localForage dulu, dan kalau kosong, membaca localStorage lama lalu
// menuliskannya ke localForage (migrasi satu-kali, otomatis, tanpa aksi
// manual dari guru). localStorage lama TIDAK dihapus, dibiarkan sebagai
// cadangan.
//
// Asumsi: <script src=".../localforage.min.js"></script> sudah dipasang di
// index.html SEBELUM <script type="module" src="js/main.js">, sehingga
// window.localforage tersedia secara global di sini.

const db = window.localforage;
db.config({
    name: 'GuruKu',
    storeName: 'guruku_state'
});

// ------------------------------------------
// Pemetaan properti STATE <-> nama key penyimpanan. Nama key dipertahankan
// PERSIS sama dengan versi lama supaya migrasi dari localStorage tinggal
// mencocokkan 1:1, tidak perlu mapping tambahan.
// ------------------------------------------
const STORAGE_KEYS = {
    students: 'max08_students',
    attendance: 'max08_attendance',
    journals: 'max08_journals',
    reminders: 'max08_reminders',
    schedule: 'max08_schedule',
    grades: 'max08_grades',
    subjects: 'max08_subjects',
    tasks: 'max08_tasks',
    studentNotes: 'max08_studentNotes',
    duty: 'max08_duty',
    reflections: 'max08_reflections',
    extracurriculars: 'max08_extracurriculars',
    extracurricularAttendance: 'max08_extracurricularAttendance',
    profile: 'max08_profile'
};

const PIKET_DAY_KEYS = ['senin', 'selasa', 'rabu', 'kamis', 'jumat'];

function emptyDutyDay(legacyText) {
    return { siswa: [], legacyText: legacyText || '' };
}

function defaultDuty() {
    const duty = {};
    PIKET_DAY_KEYS.forEach(k => { duty[k] = emptyDutyDay(); });
    return duty;
}

function defaultProfile() {
    return { kelas: '', asalSekolah: '', bobotNilai: { uh: 30, uts: 30, uas: 40 } };
}

// Nilai default per properti STATE (dibungkus fungsi supaya tiap panggilan
// dapat objek/array baru, tidak berbagi referensi yang sama).
const DEFAULTS = {
    students: () => [],
    attendance: () => ({}),
    journals: () => [],
    reminders: () => [],
    schedule: () => [],
    grades: () => ({}),
    subjects: () => [],
    tasks: () => [],
    studentNotes: () => [],
    duty: () => defaultDuty(),
    reflections: () => [],
    extracurriculars: () => [],
    extracurricularAttendance: () => ({}),
    profile: () => defaultProfile()
};

// ------------------------------------------
// STATE global — struktur PERSIS sama dengan script.js lama. Mulai dari
// nilai default/kosong, diisi secara ASYNC oleh loadState() di bawah.
// Modul lain WAJIB `await stateReady` (lihat ekspor di bawah) sebelum
// membaca/menulis STATE, supaya tidak bekerja dengan data kosong sesaat
// akibat localForage yang async (beda dari localStorage yang sinkron).
// ------------------------------------------
export const STATE = {
    students: DEFAULTS.students(),
    attendance: DEFAULTS.attendance(),
    journals: DEFAULTS.journals(),
    reminders: DEFAULTS.reminders(),
    // Jadwal Pelajaran: array baris { id, jam, senin, selasa, rabu, kamis, jumat }
    schedule: DEFAULTS.schedule(),
    // Nilai Siswa: { [mapel]: { [nisn]: { uh1..uh6, uts, uas } } }
    grades: DEFAULTS.grades(),
    // Mata Pelajaran: array { id, nama, kkm }
    subjects: DEFAULTS.subjects(),
    // Tugas Siswa: array { id, mapel, judul, deskripsi, deadline }
    tasks: DEFAULTS.tasks(),
    // Catatan Siswa: array { id, nisn, namaSiswa, tanggal, kategori, isi }
    studentNotes: DEFAULTS.studentNotes(),
    // Jadwal Piket: { senin, selasa, rabu, kamis, jumat } -> { siswa: [nisn,...], legacyText }
    duty: DEFAULTS.duty(),
    // Refleksi Mingguan: array { id, tanggal, berhasil, perbaikan }
    reflections: DEFAULTS.reflections(),
    // Ekstrakurikuler: array { id, nama }
    extracurriculars: DEFAULTS.extracurriculars(),
    // Absensi Ekskul: { [tanggal]: { [nisn]: { [ekskulId]: true/false } } }
    extracurricularAttendance: DEFAULTS.extracurricularAttendance(),
    // Profil Guru: { kelas, asalSekolah, bobotNilai }
    profile: DEFAULTS.profile()
};

// ------------------------------------------
// Baca satu key: coba localForage dulu; kalau kosong, fallback ke
// localStorage lama (format lama = JSON string mentah) dan migrasikan ke
// localForage supaya dipakai seterusnya.
// ------------------------------------------
async function readWithLegacyFallback(storageKey, defaultValue) {
    const fromForage = await db.getItem(storageKey);
    if (fromForage !== null && fromForage !== undefined) return fromForage;

    const raw = localStorage.getItem(storageKey);
    if (raw === null) return defaultValue;
    try {
        const parsed = JSON.parse(raw);
        await db.setItem(storageKey, parsed); // migrasi satu-kali ke localForage
        return parsed;
    } catch (e) {
        console.error(`Gagal membaca "${storageKey}" dari localStorage lama, memakai nilai default.`, e);
        return defaultValue;
    }
}

// ------------------------------------------
// Migrasi struktur data (disalin apa adanya dari script.js lama) supaya
// data guru yang sudah terlanjur diisi di format lama tetap aman, walau
// sumbernya sekarang localForage/localStorage campuran.
// ------------------------------------------
function migrateGradesToNestedBySubject() {
    const g = STATE.grades;
    if (!g || typeof g !== 'object') { STATE.grades = {}; return; }
    const gradeFieldKeys = ['uh1', 'uh2', 'uh3', 'uh4', 'uh5', 'uh6', 'uts', 'uas'];
    const looksLikeOldFlatFormat = Object.values(g).some(
        v => v && typeof v === 'object' && gradeFieldKeys.some(k => k in v)
    );
    if (looksLikeOldFlatFormat) {
        STATE.grades = { 'Umum': g };
    }
}

function migrateProfile() {
    if (!STATE.profile || typeof STATE.profile !== 'object') {
        STATE.profile = defaultProfile();
    } else if (!STATE.profile.bobotNilai || typeof STATE.profile.bobotNilai !== 'object') {
        STATE.profile.bobotNilai = { uh: 30, uts: 30, uas: 40 };
    }
}

function migrateDuty() {
    if (Array.isArray(STATE.duty)) {
        // v1 (lama) -> v3 (sekarang) langsung
        const migrated = defaultDuty();
        STATE.duty.forEach(row => {
            const key = String(row.hari || '').trim().toLowerCase();
            if (migrated.hasOwnProperty(key)) migrated[key].legacyText = row.petugas || '';
        });
        STATE.duty = migrated;
    } else if (!STATE.duty || typeof STATE.duty !== 'object') {
        STATE.duty = defaultDuty();
    } else {
        // v2 -> v3 per hari
        PIKET_DAY_KEYS.forEach(k => {
            const val = STATE.duty[k];
            if (typeof val === 'string') {
                STATE.duty[k] = emptyDutyDay(val);
            } else if (!val || typeof val !== 'object' || !Array.isArray(val.siswa)) {
                STATE.duty[k] = emptyDutyDay(val && val.legacyText);
            }
        });
    }
}

// ------------------------------------------
// Muat SEMUA key dari localForage (dgn fallback localStorage lama) secara
// paralel ke dalam STATE, lalu jalankan migrasi struktur.
// ------------------------------------------
async function loadState() {
    const entries = await Promise.all(
        Object.entries(STORAGE_KEYS).map(async ([stateKey, storageKey]) => {
            const value = await readWithLegacyFallback(storageKey, DEFAULTS[stateKey]());
            return [stateKey, value];
        })
    );
    entries.forEach(([stateKey, value]) => { STATE[stateKey] = value; });

    migrateGradesToNestedBySubject();
    migrateProfile();
    migrateDuty();

    return STATE;
}

// ------------------------------------------
// Promise TUNGGAL, di-export supaya SEMUA modul (dashboard.js, siswa.js,
// dst) bisa masing-masing `await stateReady` tanpa memicu loadState()
// berkali-kali — modul kedua dst yang meng-await Promise yang SUDAH
// resolve langsung lanjut jalan, tidak load ulang dari localForage.
// ------------------------------------------
export const stateReady = loadState();

// ------------------------------------------
// Sanitasi rekursif sebelum kirim ke server: Firestore menolak dokumen
// yang mengandung `undefined` di manapun (top-level, nested object, atau
// dalam array) -> diganti `null`. Disalin dari script.js lama.
// ------------------------------------------
function sanitizeForFirestore(value) {
    if (value === undefined) return null;
    if (value === null) return null;
    if (Array.isArray(value)) return value.map(sanitizeForFirestore);
    if (typeof value === 'object') {
        const out = {};
        Object.keys(value).forEach((k) => { out[k] = sanitizeForFirestore(value[k]); });
        return out;
    }
    return value;
}

let _cloudSaveTimer = null;

// ------------------------------------------
// saveState() — tulis semua properti STATE ke localForage (persisten,
// menggantikan localStorage.setItem satu-satu di versi lama), lalu
// (didebounce 500ms seperti versi lama) coba sinkron ke server lewat
// window.saveToServer KALAU tersedia. Sinkronisasi cloud belum
// diimplementasi ulang di modul ini — untuk sekarang cukup log ke console
// sebagai placeholder, supaya kode lain yang masih mengharapkan alur ini
// tidak error.
// ------------------------------------------
export async function saveState() {
    await Promise.all(
        Object.entries(STORAGE_KEYS).map(([stateKey, storageKey]) => db.setItem(storageKey, STATE[stateKey]))
    );

    // Placeholder indikator status cloud (lihat #cloud-sync-status di
    // index.html) — aman dipanggil walau fungsinya belum dimodularkan.
    window.setCloudSyncStatus?.('pending');

    clearTimeout(_cloudSaveTimer);
    _cloudSaveTimer = setTimeout(() => {
        if (window.saveToServer) {
            const cleanState = sanitizeForFirestore(STATE);
            window.saveToServer(cleanState)
                .then(() => window.setCloudSyncStatus?.('synced'))
                .catch((e) => {
                    console.error('Gagal menyimpan ke cloud:', e);
                    window.setCloudSyncStatus?.('error');
                });
        } else {
            // PLACEHOLDER: belum ada integrasi server di versi modular ini.
            // Tidak melempar error, hanya dicatat supaya kelihatan di console
            // saat development.
            console.log('[state.js] saveState(): window.saveToServer belum tersedia — sinkronisasi cloud dilewati.');
        }
    }, 500);
}
