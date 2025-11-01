if (typeof dataPengguna === 'undefined' || typeof dataBahanAjar === 'undefined' || typeof dataTracking === 'undefined') {
    console.error('Data tidak dimuat. Pastikan data.js dimuat sebelum login.js');
    window.location.href = 'index.html';
}

// Fungsi untuk menampilkan notifikasi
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

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMessage = document.getElementById('errorMessage');
    
    // Mencari pengguna dalam dataPengguna berdasarkan email dan password
    const user = dataPengguna.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        showNotification(`Selamat datang, ${user.nama}!`, 'success');
        window.location.href = 'dashboard.html';
    } else {
        errorMessage.style.display = 'block';
        showNotification('Email atau password salah!', 'error');
        // Sembunyikan pesan error setelah 3 detik
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 3000);
    }
});

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('email').value = 'email pengguna';
    document.getElementById('password').value = 'Password pengguna';
});

// Event handler untuk tombol "Lupa Password"
document.getElementById('forgotPassword').addEventListener('click', function(e) {
    e.preventDefault();
    showNotification('Fitur lupa password: Silakan hubungi administrator untuk reset password.', 'info');
});

// Event handler untuk tombol "Daftar"  
document.getElementById('register').addEventListener('click', function(e) {
    e.preventDefault(); 
    showNotification('Fitur pendaftaran: Silakan hubungi administrator untuk pendaftaran akun.', 'info');
});