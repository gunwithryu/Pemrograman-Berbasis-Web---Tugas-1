const currentUser = checkAuth();

if (!currentUser || typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
    console.error('Data yang diperlukan tidak tersedia');
    window.location.href = 'index.html';
}

const bahanAjarTable = document.getElementById('bahanAjarTable');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const stockFilter = document.getElementById('stockFilter');

// State - variabel untuk menyimpan status aplikasi
let currentData = [...dataBahanAjar];

// Fungsi untuk menghitung statistik bahan ajar
function calculateStats() {
    document.getElementById('totalBahanAjar').textContent = dataBahanAjar.length;
    const totalStok = dataBahanAjar.reduce((sum, item) => sum + item.stok, 0);
    document.getElementById('totalStok').textContent = totalStok;
    const categories = new Set(dataBahanAjar.map(item => item.jenisBarang));
    document.getElementById('totalKategori').textContent = categories.size;
    const lowStockCount = dataBahanAjar.filter(item => item.stok < 100).length;
    document.getElementById('stokRendah').textContent = lowStockCount;
}

function renderTable() {
    bahanAjarTable.innerHTML = '';
    
    // Iterasi melalui data dan buat baris tabel untuk setiap item
    currentData.forEach(item => {
        // Menentukan level stok berdasarkan jumlah stok:
        // Rendah: < 100, Sedang: 100-199, Tinggi: >= 200
        let stockLevel = 'Banyak';
        let stockClass = 'stock-high';
        if (item.stok < 100) {
            stockLevel = 'Sedikit';
            stockClass = 'stock-low';
        } else if (item.stok < 200) {
            stockLevel = 'Sedang';
            stockClass = 'stock-medium';
        }
        
        const imgElement = document.createElement('img');
        imgElement.src = item.cover || 'img/default.jpg';
        imgElement.alt = item.namaBarang;
        imgElement.style.width = '50px';
        imgElement.style.height = '50px';
        imgElement.style.objectFit = 'cover';
        imgElement.style.borderRadius = '4px';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${imgElement.outerHTML}</td>
            <td>${item.kodeBarang}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td>${item.edisi}</td>
            <td>${item.stok}</td>
            <td><span class="stock-level ${stockClass}">${stockLevel}</span></td>
        `;
        
        bahanAjarTable.appendChild(row);
    });
}

// Fungsi untuk pencarian dan filter
function filterData() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const stock = stockFilter.value;
    
    currentData = dataBahanAjar.filter(item => {
        const matchesSearch = 
            item.namaBarang.toLowerCase().includes(searchTerm) ||
            item.kodeBarang.toLowerCase().includes(searchTerm);
        
        const matchesCategory = category ? item.jenisBarang === category : true;
        
        let matchesStock = true;
        if (stock === 'high') {
            matchesStock = item.stok >= 200;
        } else if (stock === 'medium') {
            matchesStock = item.stok >= 100 && item.stok < 200;
        } else if (stock === 'low') {
            matchesStock = item.stok < 100;
        }
        
        return matchesSearch && matchesCategory && matchesStock;
    });
    
    renderTable();
}

document.addEventListener('DOMContentLoaded', function() {
    setActiveNavLink('rekap-bahan-ajar.html');
    calculateStats();
    renderTable();
    
    // Tambahkan event listener untuk filter
    searchInput.addEventListener('input', filterData);
    categoryFilter.addEventListener('change', filterData);
    stockFilter.addEventListener('change', filterData);
});