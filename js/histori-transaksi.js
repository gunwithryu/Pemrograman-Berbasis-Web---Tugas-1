// Periksa apakah pengguna sudah login
const currentUser = checkAuth();

// Pastikan data tersedia setelah pemeriksaan otentikasi
if (!currentUser || typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
    console.error('Data yang diperlukan tidak tersedia');
    window.location.href = 'index.html';
}

// Elemen DOM
const transaksiTable = document.getElementById('transaksiTable');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const expeditionFilter = document.getElementById('expeditionFilter');

// Ambil semua nilai dari dataTracking
let currentData = Object.values(dataTracking);

// Fungsi untuk merender tabel histori transaksi
function renderTable() {
    transaksiTable.innerHTML = '';
    
    currentData.forEach(item => {
        let statusClass = 'pending';
        if (item.status === 'Selesai Antar') statusClass = 'completed';
        else if (item.status.includes('Perjalanan')) statusClass = 'processing';
        else if (item.status.includes('Kirim')) statusClass = 'shipped';
        
        // Buat baris tabel baru dan isi dengan data transaksi
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.nomorDO}</td>
            <td>${item.nama}</td>
            <td>${item.ekspedisi}</td>
            <td><span class="status ${statusClass}">${item.status}</span></td>
            <td>${item.tanggalKirim}</td>
            <td>${item.total}</td>
        `;
        
        // Tambahkan baris ke tabel
        transaksiTable.appendChild(row);
    });
}

// Fungsi untuk menyaring data berdasarkan pencarian dan filter
function filterData() {
    const searchTerm = searchInput.value.toLowerCase();
    const status = statusFilter.value;
    const expedition = expeditionFilter.value;
    
    // Filter data tracking berdasarkan kriteria
    currentData = Object.values(dataTracking).filter(item => {
        const matchesSearch = 
            item.nomorDO.toLowerCase().includes(searchTerm) ||
            item.nama.toLowerCase().includes(searchTerm);
        
        const matchesStatus = status ? item.status === status : true;
        const matchesExpedition = expedition ? item.ekspedisi === expedition : true;        
        return matchesSearch && matchesStatus && matchesExpedition;
    });
    
    renderTable();
}

// Inisialisasi saat halaman selesai dimuat
document.addEventListener('DOMContentLoaded', function() {
    setActiveNavLink('histori-transaksi.html');
    renderTable();
    
    // Tambahkan event listener untuk filter
    searchInput.addEventListener('input', filterData);
    statusFilter.addEventListener('change', filterData);
    expeditionFilter.addEventListener('change', filterData);
});