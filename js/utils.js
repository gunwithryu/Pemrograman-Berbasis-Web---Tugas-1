// Fungsi-fungsi utilitas untuk aplikasi
function checkAuth() {
    if (typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
        console.error('Data tidak dimuat. Pastikan data.js dimuat sebelum utils.js');
        window.location.href = '../index.html';
        return null;
    }
    
    // Ambil data pengguna dari localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = '../index.html';
    }
    return currentUser;
}

function getGreetingTime() {
    const now = new Date();
    const hour = now.getHours();
    let greeting = "Selamat Malam";

    // greeting berdasarkan waktu:
    if (hour >= 5 && hour < 12) {
        greeting = "Selamat Pagi";
    } else if (hour >= 12 && hour < 15) {
        greeting = "Selamat Siang";
    } else if (hour >= 15 && hour < 18) {
        greeting = "Selamat Sore";
    } else if (hour >= 18 && hour < 24) {
        greeting = "Selamat Malam";
    }

    return greeting;
}

function setActiveNavLink(currentPage) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const currentLink = document.querySelector(`a[href="${currentPage}"]`);
    if (currentLink) {
        currentLink.classList.add('active');
    }
}
