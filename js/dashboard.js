// Periksa apakah pengguna sudah login
const currentUser = checkAuth();

if (!currentUser || typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
    console.error('Data yang diperlukan tidak tersedia');
    window.location.href = 'index.html';
}

// Fungsi untuk memperbarui sapaan berdasarkan waktu
function updateGreetingTime() {
    const greeting = getGreetingTime();
    document.querySelector('.greeting').innerHTML = `${greeting}, Selamat Datang di Dashboard <span id="userName">${currentUser.nama}</span>`;
    document.getElementById('userName').textContent = currentUser.nama;
}

document.getElementById('userInitial').textContent = currentUser.nama.charAt(0).toUpperCase();

// Fungsi untuk menghitung statistik
function calculateStats() {
    // Total bahan ajar - jumlah semua item dalam dataBahanAjar
    document.getElementById('totalBahanAjar').textContent = dataBahanAjar.length;
    
    const lowStockCount = dataBahanAjar.filter(item => item.stok < 100).length;
    document.getElementById('stokRendah').textContent = lowStockCount;
    
    const activeShipments = Object.values(dataTracking).filter(item => 
        item.status !== 'Selesai Antar'
    ).length;
    document.getElementById('pengirimanAktif').textContent = activeShipments;
    
    const totalProgress = Object.values(dataTracking).length * 100;
    const completedCount = Object.values(dataTracking).filter(item => 
        item.status === 'Selesai Antar'
    ).length;
    const avgProgress = totalProgress > 0 ? Math.round((completedCount / Object.values(dataTracking).length) * 100) : 0;
    document.getElementById('progressRata').textContent = avgProgress + '%';
}

// Fungsi untuk mengisi tabel bahan ajar
function populateBahanAjarTable() {
    // Ambil elemen tbody dari tabel
    const tableBody = document.getElementById('bahanAjarTable');
    tableBody.innerHTML = '';
    
    dataBahanAjar.forEach(item => {
        const row = document.createElement('tr');
        
        // Isi baris dengan data item
        row.innerHTML = `
            <td>${item.kodeBarang}</td>
            <td>${item.namaBarang}</td>
            <td>${item.stok}</td>
            <td>${item.jenisBarang}</td>
        `;
        
        // Tambahkan baris ke tabel
        tableBody.appendChild(row);
    });
}

// Inisialisasi semua fungsi saat halaman selesai dimuat
document.addEventListener('DOMContentLoaded', function() {
    setActiveNavLink('dashboard.html');
    updateGreetingTime();
    calculateStats();
    populateBahanAjarTable();
});