document.addEventListener('DOMContentLoaded', () => {
    // --- DEKLARASI VARIABEL (Sama seperti sebelumnya) ---
    const sidebar = document.getElementById('sidebar');
    const toggleSidebarBtn = document.getElementById('toggle-sidebar-btn');
    const topNavLinks = document.querySelectorAll('.top-nav .nav-link');
    const sidebarLinks = document.querySelectorAll('.sidebar-nav .sidebar-link');
    let jobListings = document.querySelectorAll('.job-listing'); 
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.getElementById('login-modal');
    const closeBtn = document.querySelector('.close-btn');
    const loginForm = document.getElementById('login-form');
    const userNameElement = document.getElementById('user-name');
    const profileNameElement = document.getElementById('edit-name');
    
    const jobSearchInput = document.getElementById('job-search-input');
    const searchButton = document.getElementById('search-button');

    const contentArea = document.getElementById('content-area'); 
    const allSections = document.querySelectorAll('#content-area > section');
    const formSection = document.getElementById('online-form');
    const settingsSection = document.getElementById('settings-section');
    const profileSection = document.getElementById('profile-section');
    const applicationsSection = document.getElementById('applications-section');
    const managementSection = document.getElementById('job-management-section'); 

    const addJobForm = document.getElementById('add-job-form');
    const adminLink = document.querySelector('.hidden-admin-link[data-action="management"]');
    
    // Variabel state user
    let isLoggedIn = false;
    let isAdmin = false; 
    let currentUserName = "Guest Pelamar";

    // --- FUNGSI UTILITY (Sama seperti sebelumnya) ---
    
    const animateJobListings = () => {
        jobListings = document.querySelectorAll('.job-listing'); 
        jobListings.forEach((job, index) => {
            if (job.style.display !== 'none' && !job.classList.contains('animated')) {
                job.style.opacity = '0';
                job.style.transform = 'translateY(20px)';
                job.style.animation = `fadeInSlideUp 0.6s ease-out forwards ${index * 0.1}s`;
                job.classList.add('animated'); 
            } else if (job.style.display !== 'none' && job.classList.contains('animated')) {
                 job.style.opacity = '1';
                 job.style.transform = 'translateY(0)';
            } else {
                job.style.animation = 'none';
            }
        });
    };

    const hideAllContent = () => {
        allSections.forEach(section => section.classList.add('hidden-section'));
        jobListings.forEach(job => job.style.display = 'none');
        document.querySelector('#content-area h1').style.display = 'block'; 
        document.querySelector('#content-area p').style.display = 'block';
    };
    
    window.showForm = (title) => {
        hideAllContent();
        document.getElementById('form-title').textContent = title;
        formSection.classList.remove('hidden-section');
    };
    
    window.hideForm = () => {
        formSection.classList.add('hidden-section');
        topNavLinks[0].click(); 
    };
    
    const filterJobs = () => {
        const query = jobSearchInput.value.toLowerCase().trim();
        let jobsFound = 0;
        
        topNavLinks.forEach(l => l.classList.remove('active'));
        document.querySelector('.top-nav .nav-link[data-company="all"]').classList.add('active');

        hideAllContent();
        document.querySelector('#content-area h1').textContent = "Hasil Telusuri Lowongan";
        document.querySelector('#content-area p').textContent = query ? 
            `Menampilkan hasil untuk: "${query}"` : 
            "Temukan pekerjaan impian Anda. Gunakan navigasi di atas untuk melihat lowongan perusahaan.";

        jobListings = document.querySelectorAll('.job-listing');
        jobListings.forEach(job => {
            const content = job.textContent.toLowerCase();
            
            if (content.includes(query)) {
                job.style.display = 'block';
                jobsFound++;
            } else {
                job.style.display = 'none';
            }
        });
        
        animateJobListings(); 

        if (query && jobsFound === 0) {
             document.querySelector('#content-area p').innerHTML = `❌ Maaf, tidak ditemukan lowongan untuk kata kunci: "<strong>${query}</strong>"`;
        }
    };
    
    const addNewJobListing = (jobTitle, companyTag, requirements, address) => {
        const ulRequirements = requirements.split('\n').filter(req => req.trim() !== '').map(req => `<li>${req.trim()}</li>`).join('');
        
        const companyId = companyTag; 
        // Mengambil nama perusahaan dari opsi select
        const companyName = document.querySelector(`#company-name option[value="${companyTag}"]`).textContent;
        
        const newJob = document.createElement('section');
        newJob.className = 'job-listing';
        newJob.setAttribute('data-company', companyId);
        newJob.id = `job-${companyId}-${Date.now()}`; 
        
        newJob.innerHTML = `
            <div class="job-header">
                <h2>Lowongan: ${jobTitle}</h2>
                <span class="company-tag">${companyName}</span>
            </div>
            <div class="job-details">
                <div class="poster-container"></div>
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                <div class="requirements">
                    <h3>Syarat & Kualifikasi</h3>
                    <ul>${ulRequirements}</ul>
                </div>
                <div class="application-actions">
                    <h3>Aksi Lamaran</h3>
                    <a href="#" class="btn btn-success"><i class="fas fa-download"></i> Download Formulir</a>
                    <button class="btn btn-warning" onclick="showForm('${companyName}')"><i class="fas fa-edit"></i> Isi Formulir Online</button>
                </div>
                <div class="company-info">
                    <h3>Alamat Perusahaan</h3>
                    <p><i class="fas fa-map-marker-alt"></i> ${address}</p>
                </div>
                <div class="comment-section">
                    <h3>💬 Komentar Pelamar</h3>
                    <div class="comment-box">
                        <p><strong>Admin</strong>: "Lowongan baru telah diunggah!"</p>
                    </div>
                    <textarea placeholder="Tambahkan komentar Anda..." rows="3"></textarea>
                    <button class="btn btn-secondary">Kirim Komentar</button>
                </div>
            </div>
        `;
        
        // PENTING: Tambahkan sebelum section managemenet agar lowongan terlihat di daftar utama
        contentArea.insertBefore(newJob, managementSection);
        
        jobListings = document.querySelectorAll('.job-listing'); 
        setupCommentSubmission();
    };


    const setupCommentSubmission = () => {
        document.querySelectorAll('.comment-section .btn-secondary').forEach(button => {
            if (!button.hasAttribute('data-listener-added')) {
                button.setAttribute('data-listener-added', 'true');
                
                button.addEventListener('click', () => {
                    const commentSection = button.closest('.comment-section');
                    const textarea = commentSection.querySelector('textarea');
                    const commentBox = commentSection.querySelector('.comment-box');
                    const commentText = textarea.value.trim();

                    if (!isLoggedIn) {
                        alert('Anda harus Login Pelamar untuk mengirim komentar.');
                        return;
                    }

                    if (commentText) {
                        const newComment = document.createElement('p');
                        newComment.innerHTML = `<strong>${currentUserName}</strong>: "${commentText}"`;
                        
                        commentBox.prepend(newComment);
                        
                        button.textContent = 'Terkirim! ✅';
                        button.disabled = true;

                        setTimeout(() => {
                            button.textContent = 'Kirim Komentar';
                            button.disabled = false;
                        }, 1500);

                        textarea.value = '';
                    } else {
                        alert('Komentar tidak boleh kosong!');
                    }
                });
            }
        });
    };

    const setupFileUploadSimulation = () => {
        const cvFileInput = document.getElementById('cv-file');
        if (cvFileInput) {
            cvFileInput.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    if (e.target.files[0].size > 2 * 1024 * 1024) {
                        alert('Ukuran file melebihi batas maksimum 2MB.');
                        e.target.value = ''; 
                        return;
                    }
                    alert(`File berhasil dipilih: ${e.target.files[0].name}. Siap untuk dikirim!`);
                } 
            });
        }
    };
    
    const updateUIForUser = (name, role) => {
        currentUserName = name;
        userNameElement.textContent = `${name} (${role})`;
        document.getElementById('edit-name').value = name;
        loginBtn.innerHTML = `<i class="fas fa-user"></i> ${name}`;
        loginBtn.classList.remove('btn-primary');
        loginBtn.classList.add('btn-success');
        loginBtn.removeEventListener('click', showModal);
        loginBtn.addEventListener('click', () => {
             alert('Anda sudah login sebagai ' + name);
        });
        
        if (role === 'Admin') {
            adminLink.style.display = 'flex';
        } else {
            adminLink.style.display = 'none';
        }
    };
    
    const resetUIForGuest = () => {
        isLoggedIn = false;
        isAdmin = false;
        currentUserName = "Guest Pelamar";
        userNameElement.textContent = currentUserName;
        profileNameElement.value = "Test Pelamar"; 
        loginBtn.innerHTML = `<i class="fas fa-sign-in-alt"></i> Login Pelamar`;
        loginBtn.classList.add('btn-primary');
        loginBtn.classList.remove('btn-success');
        loginBtn.removeEventListener('click', () => alert('Anda sudah login'));
        loginBtn.addEventListener('click', showModal);
        adminLink.style.display = 'none'; 
    };

    // --- EVENT LISTENERS UTAMA ---
    
    // 1. FUNGSI SIDEBAR KIRI (Sama)
    toggleSidebarBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        const icon = toggleSidebarBtn.querySelector('i');
        icon.classList.toggle('fa-chevron-right', sidebar.classList.contains('collapsed'));
        icon.classList.toggle('fa-chevron-left', !sidebar.classList.contains('collapsed'));
    });
    
    // 2. FUNGSI NAVIGASI AKUN (SIDEBAR)
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const action = e.currentTarget.getAttribute('data-action');
            
            if (action === 'logout') {
                resetUIForGuest();
                topNavLinks[0].click(); 
                return;
            }
            
            if (action !== 'dashboard' && !isLoggedIn) {
                 alert('Anda harus Login Pelamar untuk mengakses halaman ini.');
                 return;
            }
            
            if (action === 'management' && !isAdmin) {
                 alert('Akses ditolak. Anda bukan Admin.');
                 return;
            }

            sidebarLinks.forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            topNavLinks.forEach(l => l.classList.remove('active'));

            hideAllContent();
            
            document.querySelector('#content-area h1').style.display = 'none'; 
            document.querySelector('#content-area p').style.display = 'none';

            if (action === 'dashboard') {
                document.querySelector('.sidebar-link[data-action="dashboard"]').classList.add('active'); 
                topNavLinks[0].click(); 
            } else if (action === 'settings') {
                settingsSection.classList.remove('hidden-section');
            } else if (action === 'profile') {
                profileSection.classList.remove('hidden-section');
            } else if (action === 'applications') {
                applicationsSection.classList.remove('hidden-section');
            } else if (action === 'management') {
                managementSection.classList.remove('hidden-section');
                // Pastikan admin bisa melihat list lowongan yang sudah ada
                document.querySelector('#content-area h1').style.display = 'block'; 
                document.querySelector('#content-area p').style.display = 'block';
                document.querySelector('#content-area h1').textContent = "Kelola Lowongan Pekerjaan";
                document.querySelector('#content-area p').textContent = "Gunakan formulir di bawah untuk menambah lowongan baru. (Perubahan ini hanya terlihat di sisi Anda)";
            }
        });
    });

    // 3. FUNGSI NAV BAR ATAS (Sama)
    topNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            jobSearchInput.value = ''; 
            
            const company = e.target.getAttribute('data-company');

            topNavLinks.forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            
            sidebarLinks.forEach(l => l.classList.remove('active'));
            document.querySelector('.sidebar-link[data-action="dashboard"]').classList.add('active');

            hideAllContent();
            document.querySelector('#content-area h1').textContent = "Selamat Datang di Portal JobKingss! 👋";
            document.querySelector('#content-area p').textContent = "Temukan pekerjaan impian Anda. Gunakan navigasi di atas untuk melihat lowongan perusahaan.";

            let delay = 0;
            jobListings = document.querySelectorAll('.job-listing'); // Refresh daftar
            jobListings.forEach(job => {
                if (company === 'all' || job.getAttribute('data-company') === company) {
                    job.style.display = 'block';
                    job.classList.remove('animated');
                    job.style.opacity = '0'; 
                    job.style.transform = 'translateY(20px)';
                    job.style.animation = `fadeInSlideUp 0.6s ease-out forwards ${delay}s`;
                    delay += 0.1;        
                } else {
                    job.style.display = 'none';
                    job.style.animation = 'none';
                }
            });
        });
    });
    
    // 4. EVENT LISTENER UNTUK PENCARIAN (Sama)
    searchButton.addEventListener('click', filterJobs);
    jobSearchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            filterJobs();
        }
    });

    // 5. MODAL LOGIN (Sama)
    const showModal = () => {
        loginModal.style.display = 'block';
    };
    loginBtn.addEventListener('click', showModal);
    closeBtn.addEventListener('click', () => {
        loginModal.style.display = 'none';
    });
    window.addEventListener('click', (event) => {
        if (event.target == loginModal) {
            loginModal.style.display = 'none';
        }
    });

    // 6. SIMULASI LOGIN (Validasi Role Admin)
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        let loginRole = null;
        let loginName = null;

        if (email === 'test@job.com' && password === '123') {
            isLoggedIn = true;
            isAdmin = false;
            loginName = "Test Pelamar";
            loginRole = "Pelamar";
            
        } else if (email === 'admin@job.com' && password === '123') {
            isLoggedIn = true;
            isAdmin = true;
            loginName = "Admin JobKingss";
            loginRole = "Admin";

        } else {
            alert('Email atau password salah. (Simulasi: test@job.com / admin@job.com, password: 123)');
            return;
        }
        
        updateUIForUser(loginName, loginRole);
        loginModal.style.display = 'none';
        alert(`Login Berhasil! Selamat datang ${loginName} sebagai ${loginRole}.`);
    });
    
    // 7. FUNGSI UNGGAH LOWONGAN BARU (SIMULASI ADMIN)
    addJobForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!isAdmin) {
            alert('❌ GAGAL UNGGAH: Akses ditolak. Hanya Admin yang dapat mengunggah lowongan.');
            return;
        }

        const title = document.getElementById('job-title').value;
        const company = document.getElementById('company-name').value;
        const requirements = document.getElementById('job-requirements').value;
        const address = document.getElementById('company-address').value;
        
        if (!title || !company || !requirements || !address) {
             alert('Mohon lengkapi semua bidang yang wajib diisi.');
             return;
        }

        addNewJobListing(title, company, requirements, address);

        alert(`✅ Lowongan "${title}" berhasil diunggah!`);
        addJobForm.reset();
        
        // Arahkan kembali ke dashboard untuk melihat lowongan baru
        document.querySelector('.sidebar-link[data-action="dashboard"]').click();
        
    });
    
    // 8. SIMULASI SUBMIT FORM LAMARAN (Sama)
    document.getElementById('job-application-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!isLoggedIn) {
            alert('Anda harus login untuk mengirim lamaran.');
            return;
        }
        alert(`Lamaran untuk ${document.getElementById('form-title').textContent} berhasil dikirim! (Simulasi)`);
        document.getElementById('job-application-form').reset();
        window.hideForm();
        document.querySelector('.sidebar-link[data-action="applications"]').click();
    });
    
    // 9. SIMULASI SIMPAN PROFILE (Sama)
    document.getElementById('profile-edit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newName = document.getElementById('edit-name').value;
        updateUIForUser(newName, isAdmin ? 'Admin' : 'Pelamar');
        alert('Perubahan profil berhasil disimpan! (Simulasi)');
    });
    
    // 10. SIMULASI GANTI PASSWORD (Sama)
    document.getElementById('account-settings-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newPass = document.getElementById('new-password').value;
        const confirmPass = document.getElementById('confirm-password').value;

        if (newPass !== confirmPass) {
            alert('Password baru dan konfirmasi password tidak cocok.');
            return;
        }

        alert('Password berhasil diubah! (Simulasi)');
        document.getElementById('account-settings-form').reset();
    });
    
    // Inisialisasi
    setupCommentSubmission();
    setupFileUploadSimulation();
});