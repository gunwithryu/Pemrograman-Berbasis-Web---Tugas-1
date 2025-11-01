function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Sembunyikan notifikasi setelah 3 detik
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

const currentUser = checkAuth();

if (!currentUser || typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
    console.error('Data yang diperlukan tidak tersedia');
    window.location.href = 'index.html';
}

document.getElementById('searchBtn').addEventListener('click', searchTracking);
document.getElementById('doNumber').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchTracking();
    }
});

// Fungsi untuk mencari data pengiriman berdasarkan nomor DO
function searchTracking() {
    const doNumber = document.getElementById('doNumber').value.trim();
    const errorMessage = document.getElementById('errorMessage');
    const trackingResult = document.getElementById('trackingResult');

    errorMessage.style.display = 'none';
    trackingResult.style.display = 'none';

    // Cari data tracking berdasarkan nomor DO
    const trackingData = dataTracking[doNumber];
    
    if (trackingData) {
        trackingResult.style.display = 'block';
        displayTrackingData(trackingData);
        showNotification(`Data pengiriman untuk DO ${doNumber} ditemukan!`, 'success');
    } else {
        // Jika data tidak ditemukan, tampilkan pesan error
        errorMessage.style.display = 'block';
        showNotification(`Nomor DO ${doNumber} tidak ditemukan!`, 'error');
    }
}

// Fungsi untuk menampilkan data tracking
function displayTrackingData(data) {
    document.getElementById('doNumberResult').textContent = data.nomorDO;
    document.getElementById('receiverName').textContent = data.nama;
    document.getElementById('status').textContent = data.status;
    document.getElementById('expedition').textContent = data.ekspedisi;
    document.getElementById('package').textContent = data.paket;
    document.getElementById('tanggalKirim').textContent = data.tanggalKirim;
    document.getElementById('totalPayment').textContent = data.total;

    updateProgressBar(data.status, data.perjalanan || []);

    updateTimeline(data.perjalanan);
}

function updateProgressBar(status, events) {
    const stepNames = ['Pengiriman', 'Dikemas', 'Dalam Perjalanan', 'Diterima'];
    const progressFill = document.getElementById('progressFill');

    events = Array.isArray(events) ? events : [];

    document.querySelectorAll('.progress-step').forEach(step => {
        step.classList.remove('active', 'completed');
        const d = step.querySelector('.step-date');
        if (d) d.remove();
    });

    let completed = Math.min(events.length, stepNames.length - 1);
    const lastText = events.length ? (events[events.length - 1].keterangan || '') : '';
    if (/selesai|penerima|terima/i.test(lastText)) {
        completed = stepNames.length;
    }

    for (let i = 0; i < stepNames.length; i++) {
        const stepEl = document.getElementById(`step${i + 1}`);
        if (!stepEl) continue;

        const ev = events[i];
        if (ev && ev.waktu) {
            const stepDate = document.createElement('div');
            stepDate.className = 'step-date';
            const dt = new Date(ev.waktu.replace(' ', 'T'));
            if (!isNaN(dt)) {
                stepDate.textContent = dt.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
            } else {
                stepDate.textContent = ev.waktu;
            }
            stepEl.appendChild(stepDate);
        }

        if (completed === stepNames.length) {
            stepEl.classList.add('completed');
        } else if (i < completed) {
            stepEl.classList.add('completed');
        } else if (i === completed) {
            stepEl.classList.add('active');
        }
    }

    let fillPercent = 0;
    if (completed >= stepNames.length) {
        fillPercent = 100;
    } else if (completed === 0) {
        fillPercent = 0;
    } else {
        fillPercent = ((completed - 1) / (stepNames.length - 1)) * 100;
        if (fillPercent === 0) fillPercent = 12.5;
    }

    progressFill.style.width = `${fillPercent}%`;
}

function updateTimeline(perjalanan) {
    const timelineContainer = document.getElementById('timelineItems');
    timelineContainer.innerHTML = '';

    perjalanan.forEach(item => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        
        timelineItem.innerHTML = `
            <div class="timeline-content">
                <div class="timeline-time">${item.waktu}</div>
                <div class="timeline-desc">${item.keterangan}</div>
            </div>
        `;
        
        timelineContainer.appendChild(timelineItem);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    setActiveNavLink('tracking.html');
    document.getElementById('doNumber').value = '';
});