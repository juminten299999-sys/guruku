// js/core/ui.js

document.addEventListener('DOMContentLoaded', () => {
    // Sesuaikan selector ini jika ID/Class di HTML Anda berbeda
    const hamburger = document.querySelector('.hamburger') || document.querySelector('#hamburger-menu');
    const sidebar = document.querySelector('.sidebar') || document.querySelector('#sidebar');
    const overlay = document.querySelector('#mobile-overlay');

    if (hamburger && sidebar) {
        // PERBAIKAN KHUSUS iOS: Memaksa Safari mengenali elemen ini sebagai tombol yang bisa diklik
        hamburger.style.cursor = 'pointer';
        hamburger.style.touchAction = 'manipulation';

        const toggleMenu = (e) => {
            // Mencegah klik ganda otomatis di layar sentuh
            if (e.cancelable) e.preventDefault(); 
            
            sidebar.classList.toggle('active');
            if (overlay) {
                overlay.classList.toggle('active');
            }
        };

        // Menggunakan touchstart agar respon di iPhone seketika, dibantu dengan click untuk desktop
        hamburger.addEventListener('touchstart', toggleMenu, { passive: false });
        hamburger.addEventListener('click', toggleMenu);
    }

    // Fungsi untuk menutup menu jika area gelap (overlay) diklik
    if (overlay) {
        const closeMenu = () => {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
        };
        overlay.addEventListener('click', closeMenu);
        overlay.addEventListener('touchstart', closeMenu, { passive: true });
    }
});

export const uiLoaded = true; // Ekspor dasar agar tidak error jika dipanggil oleh main.js