const currentUser = checkAuth();

if (!currentUser || typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
    console.error('Data yang diperlukan tidak tersedia');
    window.location.href = 'index.html';
}

// Fungsi untuk menghitung statistik pengiriman
function calculateStats() {
    document.getElementById('totalPengiriman').textContent = Object.keys(dataTracking).length;
    
    // Hitung jumlah yang selesai dikirim
    const completedCount = Object.values(dataTracking).filter(item => {
        const lastJourney = item.perjalanan[item.perjalanan.length - 1];
        return lastJourney && lastJourney.keterangan.includes('Selesai Antar');
    }).length;
    document.getElementById('selesaiKirim').textContent = completedCount;
    
    // Hitung jumlah yang dalam perjalanan
    const inProgressCount = Object.values(dataTracking).filter(item => {
        const lastJourney = item.perjalanan[item.perjalanan.length - 1];
        return !lastJourney.keterangan.includes('Selesai Antar') && 
               (item.status.includes('Perjalanan') || item.status === 'Dikirim');
    }).length;
    document.getElementById('dalamPerjalanan').textContent = inProgressCount;
    
    // Hitung jumlah yang tertunda
    const delayedCount = Object.values(dataTracking).filter(item => 
        item.status === 'Tertunda'
    ).length;
    document.getElementById('tertunda').textContent = delayedCount;
}

// Fungsi untuk mendapatkan informasi status
function getStatusInfo(tracking) {
    // Cek apakah paket sudah selesai diantar berdasarkan perjalanan terakhir
    const lastJourney = tracking.perjalanan[tracking.perjalanan.length - 1];
    const isDelivered = lastJourney && lastJourney.keterangan.includes('Selesai Antar');

    // Status mapping berdasarkan kondisi
    if (isDelivered) {
        return { class: 'completed', progress: 100, displayStatus: 'Selesai Dikirim' };
    }

    // Status mapping untuk kondisi lainnya
    const statusMap = {
        'Dikirim': { class: 'shipped', progress: 50, displayStatus: 'Sedang Dikirim' },
        'Dalam Perjalanan': { class: 'processing', progress: 75, displayStatus: 'Dalam Perjalanan' },
        'Tertunda': { class: 'pending', progress: 25, displayStatus: 'Tertunda' }
    };

    const statusInfo = statusMap[tracking.status] || { class: 'pending', progress: 0, displayStatus: tracking.status };
    
    // Kalkulasi progress berdasarkan jumlah tahapan perjalanan
    if (!isDelivered && tracking.perjalanan && tracking.perjalanan.length > 0) {
        const progressStep = 75 / Math.max(6, tracking.perjalanan.length); // Max steps diset ke 6
        const currentProgress = Math.min(75, progressStep * tracking.perjalanan.length);
        statusInfo.progress = Math.round(currentProgress);
    }

    return statusInfo;
}

// Fungsi untuk memformat tanggal
function formatDate(dateString) {
    const options = { 
        day: '2-digit',
        month: 'long', 
        year: 'numeric'
    };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Fungsi untuk merender tabel progress pengiriman
function renderTable() {
    const tableBody = document.getElementById('progressTable');
    tableBody.innerHTML = '';
    
    Object.values(dataTracking).forEach(tracking => {
        const statusInfo = getStatusInfo(tracking);
        
        // Buat row untuk data tracking
        const row = document.createElement('tr');
        
        // Buat progress bar HTML
        const progressBar = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <div style="flex-grow: 1; background: #e2e8f0; height: 8px; border-radius: 4px;">
                    <div style="width: ${statusInfo.progress}%; height: 100%; border-radius: 4px; 
                         background: ${statusInfo.progress === 100 ? '#48bb78' : 
                                    statusInfo.progress >= 75 ? '#4299e1' : 
                                    statusInfo.progress >= 50 ? '#ed8936' : 
                                    statusInfo.progress >= 25 ? '#ecc94b' : '#f56565'
                                   };">
                    </div>
                </div>
                <span style="min-width: 45px; font-weight: 500;">${statusInfo.progress}%</span>
            </div>
        `;

        // Format tanggal pengiriman
        const formattedDate = formatDate(tracking.tanggalKirim);

        row.innerHTML = `
            <td><strong>${tracking.nomorDO}</strong></td>
            <td>${tracking.nama}</td>
            <td>${tracking.ekspedisi}</td>
            <td><span class="status ${statusInfo.class}">${statusInfo.displayStatus}</span></td>
            <td>${progressBar}</td>
            <td>${formattedDate}</td>
        `;
        
        row.style.transition = 'background-color 0.2s ease';
        row.addEventListener('mouseover', () => row.style.backgroundColor = '#f7fafc');
        row.addEventListener('mouseout', () => row.style.backgroundColor = '');
        
        tableBody.appendChild(row);
    });
}

        document.addEventListener('DOMContentLoaded', function() {
            const menuToggle = document.getElementById('menuToggle');
            const sidebar = document.getElementById('sidebar');
            
            if (menuToggle && sidebar) {
                menuToggle.addEventListener('click', function() {
                    sidebar.classList.toggle('active');
                });
                
                // Close sidebar when clicking outside on mobile
                document.addEventListener('click', function(event) {
                    const isClickInsideSidebar = sidebar.contains(event.target);
                    const isClickOnMenuToggle = menuToggle.contains(event.target);
                    
                    if (!isClickInsideSidebar && !isClickOnMenuToggle && 
                        window.innerWidth <= 767 && sidebar.classList.contains('active')) {
                        sidebar.classList.remove('active');
                    }
                });
            }
        });

document.addEventListener('DOMContentLoaded', function() {
    setActiveNavLink('monitoring-progress.html');
    calculateStats();
    renderTable();
});