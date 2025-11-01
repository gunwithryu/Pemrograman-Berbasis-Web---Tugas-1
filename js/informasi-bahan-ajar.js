// Periksa apakah pengguna sudah login
const currentUser = checkAuth();

if (!currentUser || typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
    console.error('Data yang diperlukan tidak tersedia');
    window.location.href = 'index.html';
}

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    const container = document.querySelector('.notification-container');
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Fungsi untuk merender tabel bahan ajar
function renderTable() {
    const tableBody = document.getElementById('bahanAjarTable');
    tableBody.innerHTML = '';
    
    dataBahanAjar.forEach(item => {
        // Menentukan level stok berdasarkan jumlah stok:
        // Rendah: < 100, Sedang: 100-199, Tinggi: >= 200
        let stockLevel = 'Banyak';
        let stockClass = 'stock-high';
        if (item.stok < 100) {
            stockLevel = 'Sedikit';
            stockClass = 'stock-low';
        } else if (item.stok < 200) {
            stockLevel = 'sedang';
            stockClass = 'stock-medium';
        }
        
        // Buat elemen gambar untuk cover bahan ajar
        const imgElement = document.createElement('img');
        imgElement.src = item.cover || 'img/default.jpg';
        imgElement.alt = item.namaBarang;
        imgElement.style.width = '50px';
        imgElement.style.height = '50px';
        imgElement.style.objectFit = 'cover';
        imgElement.style.borderRadius = '4px';
        
        // Buat baris tabel baru dan isi dengan data item
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${imgElement.outerHTML}</td>
            <td>${item.kodeBarang}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td>${item.edisi}</td>
            <td>${item.stok}</td>
            <td><span class="stock-level ${stockClass}">${stockLevel}</span></td>
            <td>
                <button class="btn-icon edit-btn" onclick="editBahanAjar('${item.kodeBarang}')" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete-btn" onclick="showDeleteConfirmation('${item.kodeBarang}')" title="Hapus">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Fungsi preview gambar
function handleImagePreview(file) {
    const preview = document.querySelector('#imagePreview img');
    const reader = new FileReader();

    reader.onload = function(e) {
        preview.src = e.target.result;
        preview.style.display = 'block';
    };

    if (file) {
        reader.readAsDataURL(file);
    } else {
        preview.src = '';
        preview.style.display = 'none';
    }
}

// Fungsi untuk mengkonversi URL gambar ke Base64
async function urlToBase64(url) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (error) {
        console.error('Error converting image to base64:', error);
        return null;
    }
}

function showModal(mode = 'add', data = null) {
    const modal = document.getElementById('bahanAjarModal');
    const form = document.getElementById('bahanAjarForm');
    const editMode = document.getElementById('editMode');
    const modalTitle = document.getElementById('modalTitle');
    const preview = document.querySelector('#imagePreview img');
    
    editMode.value = mode;
    modalTitle.textContent = mode === 'add' ? 'Tambah Bahan Ajar' : 'Edit Bahan Ajar';
    
    if (mode === 'edit' && data) {
        document.getElementById('kodeLokasi').value = data.kodeLokasi;
        document.getElementById('kodeBarang').value = data.kodeBarang;
        document.getElementById('namaBarang').value = data.namaBarang;
        document.getElementById('jenisBarang').value = data.jenisBarang;
        document.getElementById('edisi').value = data.edisi;
        document.getElementById('stok').value = data.stok;
        
        if (data.cover) {
            preview.src = data.cover;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
    } else {
        form.reset();
        preview.style.display = 'none';
    }
    
    modal.style.display = 'block';
}

function hideModal() {
    const modal = document.getElementById('bahanAjarModal');
    modal.style.display = 'none';
}

// Fungsi untuk mengedit bahan ajar
function editBahanAjar(kodeBarang) {
    const data = dataBahanAjar.find(item => item.kodeBarang === kodeBarang);
    if (data) {
        showModal('edit', data);
    }
}

let deleteItemCode = null;

function showDeleteConfirmation(kodeBarang) {
    const modal = document.getElementById('deleteModal');
    const item = dataBahanAjar.find(item => item.kodeBarang === kodeBarang);
    
    if (item) {
        deleteItemCode = kodeBarang;
        document.querySelector('.delete-item-name').textContent = 
            `${item.kodeBarang} - ${item.namaBarang}`;
        modal.style.display = 'block';
    }
}

// Fungsi untuk menghapus bahan ajar
function deleteBahanAjar() {
    if (deleteItemCode) {
        const index = dataBahanAjar.findIndex(item => item.kodeBarang === deleteItemCode);
        if (index !== -1) {
            const item = dataBahanAjar[index];
            dataBahanAjar.splice(index, 1);
            hideDeleteModal();
            renderTable();
            showNotification(`Bahan ajar ${item.namaBarang} berhasil dihapus`, 'success');
            deleteItemCode = null;
        }
    }
}

function hideDeleteModal() {
    const modal = document.getElementById('deleteModal');
    modal.style.display = 'none';
    deleteItemCode = null;
}

// Fungsi untuk menyimpan data bahan ajar
async function saveBahanAjar(event) {
    event.preventDefault();
    
    const editMode = document.getElementById('editMode').value;
    const fileInput = document.getElementById('cover');
    let coverData = '';

    // Handle image file
    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        coverData = await new Promise((resolve) => {
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(fileInput.files[0]);
        });
    } else if (editMode === 'edit') {
        const existingPreview = document.querySelector('#imagePreview img');
        coverData = existingPreview.style.display !== 'none' ? existingPreview.src : '';
    }

    const newData = {
        kodeLokasi: document.getElementById('kodeLokasi').value,
        kodeBarang: document.getElementById('kodeBarang').value,
        namaBarang: document.getElementById('namaBarang').value,
        jenisBarang: document.getElementById('jenisBarang').value,
        edisi: parseInt(document.getElementById('edisi').value),
        stok: parseInt(document.getElementById('stok').value),
        cover: coverData
    };

    if (editMode === 'edit') {
        const index = dataBahanAjar.findIndex(item => item.kodeBarang === newData.kodeBarang);
        if (index !== -1) {
            dataBahanAjar[index] = newData;
            showNotification('Data bahan ajar berhasil diperbarui', 'success');
        }
    } else {
        if (dataBahanAjar.some(item => item.kodeBarang === newData.kodeBarang)) {
            showNotification('Kode barang sudah ada', 'error');
            return;
        }
        dataBahanAjar.push(newData);
        showNotification('Data bahan ajar berhasil ditambahkan', 'success');
    }
    
    hideModal();
    renderTable();
}

document.addEventListener('DOMContentLoaded', function() {
    setActiveNavLink('informasi-bahan-ajar.html');
    renderTable();

    const modal = document.getElementById('bahanAjarModal');
    const deleteModal = document.getElementById('deleteModal');
    const btnTambah = document.getElementById('btnTambahBahanAjar');
    const btnBatal = document.getElementById('btnBatal');
    const btnSimpan = document.getElementById('btnSimpan');
    const btnBatalHapus = document.getElementById('btnBatalHapus');
    const btnKonfirmasiHapus = document.getElementById('btnKonfirmasiHapus');
    const closeBtns = document.querySelectorAll('.close');
    const form = document.getElementById('bahanAjarForm');
    const fileInput = document.getElementById('cover');
    const uploadLabel = document.querySelector('.upload-label');

    fileInput.addEventListener('change', (e) => {
        handleImagePreview(e.target.files[0]);
    });

    uploadLabel.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadLabel.classList.add('dragover');
    });

    uploadLabel.addEventListener('dragleave', () => {
        uploadLabel.classList.remove('dragover');
    });

    uploadLabel.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadLabel.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            fileInput.files = e.dataTransfer.files;
            handleImagePreview(file);
        }
    });

    btnTambah.addEventListener('click', () => showModal('add'));
    btnBatal.addEventListener('click', hideModal);
    btnSimpan.addEventListener('click', saveBahanAjar);

    btnBatalHapus.addEventListener('click', hideDeleteModal);
    btnKonfirmasiHapus.addEventListener('click', deleteBahanAjar);

    closeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const parentModal = btn.closest('.modal');
            if (parentModal.id === 'deleteModal') {
                hideDeleteModal();
            } else {
                hideModal();
            }
        });
    });

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            hideModal();
        }
    });
});