document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Toggle (Dark/Light Mode)
    const themeToggle = document.getElementById('theme-toggle');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Set initial theme based on system preference or saved preference
    if (localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && prefersDark)) {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️'; // Sun icon for light mode
    } else {
        themeToggle.textContent = '🌙'; // Moon icon for dark mode
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
            themeToggle.textContent = '☀️';
        } else {
            localStorage.setItem('theme', 'light');
            themeToggle.textContent = '🌙';
        }
    });

    // 2. Scroll Reveal Animation (Fade In) - DIMODIFIKASI UNTUK ANIMASI BERULANG
    const fadeInElements = document.querySelectorAll('.fade-in');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Jika elemen masuk (intersecting), tambahkan kelas active untuk animasi
                entry.target.classList.add('active');
            } else {
                // Jika elemen keluar (not intersecting), hapus kelas active
                // Ini memungkinkan animasi muncul lagi saat di-scroll ke bawah/atas lagi
                entry.target.classList.remove('active');
            }
        });
    }, {
        rootMargin: '0px',
        threshold: 0.1 // Triggers when 10% of the element is visible
    });

    fadeInElements.forEach(element => {
        observer.observe(element);
    });
    
    // Jalankan pembaruan waktu saat DOM selesai dimuat
    updateTime(); 
    // Set interval untuk memperbarui waktu setiap 1 detik
    setInterval(updateTime, 1000); 
});

// 3. Fungsi untuk mengganti tampilan halaman - DIMODIFIKASI (MENGHAPUS SCROLL TO TOP)
function showPage(pageId) {
    // Simpan posisi scroll sebelum pindah halaman
    const scrollPosition = window.scrollY;

    // Sembunyikan semua halaman detail
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('detail-kriteria').style.display = 'none';
    document.getElementById('detail-bunga').style.display = 'none';
    document.getElementById('detail-kumbang').style.display = 'none';
    document.getElementById('detail-kavel').style.display = 'none';
    document.getElementById('detail-ancak').style.display = 'none';
    document.getElementById('detail-rotasi').style.display = 'none';
    document.getElementById('detail-taksasi').style.display = 'none';
    document.getElementById('detail-perhitungan').style.display = 'none';
    document.getElementById('detail-panen').style.display = 'none';
    document.getElementById('detail-olah').style.display = 'none';

    // Tampilkan halaman yang diminta
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
    }

    // Jika masuk ke halaman detail, gulir ke atas
    if (pageId !== 'landing-page') {
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
    } 
    // JIKA KEMBALI KE LANDING PAGE (DARI DETAIL), posisi scroll TIDAK diubah, 
    // sehingga user kembali ke tempat dia klik.

    // Panggil renderLogPanen jika kembali ke halaman Panen
    if (pageId === 'detail-panen') {
        renderLogPanen();
    }
}

// 4. Fungsi menghitung Rasio Bunga Jantan dan Betina
function hitungRasioBunga() {
    const betina = parseFloat(document.getElementById('bunga-betina').value);
    const jantan = parseFloat(document.getElementById('bunga-jantan').value);

    // Validasi input
    if (isNaN(betina) || isNaN(jantan) || betina < 0 || jantan < 0) {
        alert("Mohon masukkan input jumlah bunga yang valid.");
        return;
    }

    const totalBunga = betina + jantan;
    let rasioBetina = 0;

    if (totalBunga > 0) {
        rasioBetina = (betina / totalBunga) * 100;
    }

    // Tampilkan hasil
    document.getElementById('output-total-bunga').textContent = totalBunga.toFixed(0);
    document.getElementById('output-rasio-bunga').textContent = rasioBetina.toFixed(2) + '%';
}

// 5. Fungsi menghitung Rotasi Panen
function hitungRotasi() {
    const luasTotal = parseFloat(document.getElementById('luas-total').value);
    const luasHarian = parseFloat(document.getElementById('luas-harian').value);
    const outputHari = document.getElementById('output-hari-rotasi');
    const outputStatus = document.getElementById('output-status-rotasi');

    // Validasi input
    if (isNaN(luasTotal) || isNaN(luasHarian) || luasTotal <= 0 || luasHarian <= 0) {
        alert("Mohon masukkan luas total dan target panen harian yang valid (lebih dari 0).");
        outputHari.textContent = '0';
        outputStatus.textContent = 'Data Tidak Valid';
        outputStatus.style.color = 'red';
        return;
    }

    const hariRotasi = luasTotal / luasHarian;
    outputHari.textContent = hariRotasi.toFixed(1);

    // Memberikan feedback status (Rotasi ideal 7-10 hari)
    let statusText = '';
    let statusColor = '';
    
    if (hariRotasi >= 7 && hariRotasi <= 10) {
        statusText = 'Ideal (7-10 Hari)';
        statusColor = 'var(--primary-green)';
    } else if (hariRotasi < 7) {
        statusText = 'Terlalu Cepat (Potensi buah mentah)';
        statusColor = 'orange';
    } else {
        statusText = 'Terlalu Lambat (Potensi buah lewat matang)';
        statusColor = 'red';
    }

    outputStatus.textContent = statusText;
    outputStatus.style.color = statusColor;
}

// Array global untuk menyimpan data log
const logPanen = [];

// 6. Fungsi Form Pencatatan Panen
function tambahCatatanPanen() {
    const blok = document.getElementById('panen-blok').value.trim();
    const tbs = parseFloat(document.getElementById('panen-tbs').value);
    const brondolan = parseFloat(document.getElementById('panen-brondolan').value);
    const logList = document.getElementById('log-panen-list');

    // Validasi Input
    if (blok === '' || isNaN(tbs) || isNaN(brondolan) || tbs < 0 || brondolan < 0) {
        alert("Mohon isi semua kolom dengan data yang valid.");
        return;
    }

    // Buat objek catatan baru
    const catatanBaru = {
        blok: blok,
        tbs: tbs,
        brondolan: brondolan,
        waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    // Tambahkan ke array
    logPanen.push(catatanBaru);

    // Render ulang list log
    renderLogPanen();

    // Reset Form
    document.getElementById('panen-tbs').value = '0';
    document.getElementById('panen-brondolan').value = '0';
    document.getElementById('panen-blok').value = ''; 
}

// 7. Fungsi untuk merender list log panen
function renderLogPanen() {
    const logList = document.getElementById('log-panen-list');
    if (!logList) return; 

    logList.innerHTML = ''; // Kosongkan list
    
    let totalTBS = 0;
    let totalBrondolan = 0;

    logPanen.forEach((catatan, index) => {
        totalTBS += catatan.tbs;
        totalBrondolan += catatan.brondolan;

        const listItem = document.createElement('li');
        listItem.innerHTML = `
            [${catatan.waktu}] Blok: <strong>${catatan.blok}</strong> | TBS: <strong>${catatan.tbs}</strong> tandan | Brondolan: <strong>${catatan.brondolan}</strong> karung.
        `;
        logList.appendChild(listItem);
    });

    if (logPanen.length > 0) {
        const summaryItem = document.createElement('li');
        summaryItem.style.fontWeight = 'bold';
        summaryItem.style.backgroundColor = 'var(--primary-green)';
        summaryItem.style.color = 'white';
        summaryItem.style.borderLeft = '4px solid white';
        summaryItem.innerHTML = `
            TOTAL SEMENTARA: TBS <strong>${totalTBS}</strong> | Brondolan <strong>${totalBrondolan}</strong>
        `;
        logList.prepend(summaryItem);
    } else {
        logList.innerHTML = '<li>Belum ada catatan panen hari ini.</li>';
    }
}

// 8. Fungsi untuk memperbarui jam dan tanggal secara otomatis (FUNGSI BARU UNTUK LIVE CLOCK)
function updateTime() {
    const timeElement = document.getElementById('live-time');
    
    if (timeElement) {
        const now = new Date();
        
        // Format Waktu (Contoh: 08:35)
        const time = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        
        // Format Tanggal (Contoh: 28/10)
        const day = now.getDate().toString().padStart(2, '0');
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const date = `${day}/${month}`;
        
        // Gabungkan ikon, waktu (termasuk detik), dan tanggal
        timeElement.innerHTML = `🔒 📖 ${time} &nbsp; <span style="font-size:0.8em;">${date}</span>`;
    }
}