// Admin Portal JavaScript - Sehat App

document.addEventListener('DOMContentLoaded', () => {
  const BACKEND_URL = 'http://127.0.0.1:5000';

  // Elements - Authentication Panels
  const loginSection = document.getElementById('login-section');
  const dashboardSection = document.getElementById('dashboard-section');
  const loginForm = document.getElementById('login-form');

  // Elements - Dashboard Views
  const navItems = document.querySelectorAll('.sidebar-menu li');
  const panels = document.querySelectorAll('.content-panel');
  const adminNameElements = document.querySelectorAll('.admin-name');
  const btnLogout = document.getElementById('btn-logout');

  // Elements - Stats
  const statTotalTips = document.getElementById('stat-total-tips');
  const statTotalUsers = document.getElementById('stat-total-users');

  // Elements - Data Tables
  const tipsTableBody = document.getElementById('tips-table-body');
  const usersTableBody = document.getElementById('users-table-body');

  // Elements - Modals
  const btnAddTip = document.getElementById('btn-add-tip');
  const tipModal = document.getElementById('tip-modal');
  const tipForm = document.getElementById('tip-form');
  const modalTitle = document.getElementById('modal-title');
  const modalClose = document.getElementById('modal-close');
  const btnCancelTip = document.getElementById('btn-cancel-tip');

  // Form Fields
  const tipIdField = document.getElementById('tip-id');
  const tipTitleField = document.getElementById('tip-title');
  const tipDescField = document.getElementById('tip-desc');
  const tipIconField = document.getElementById('tip-icon');

  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  // Dashboard Data State
  let allTips = [];
  let allUsers = [];

  // ==========================================
  // AUTHENTICATION CHECK
  // ==========================================
  function checkAuth() {
    const token = localStorage.getItem('sehat_admin_token');
    const username = localStorage.getItem('sehat_admin_username');

    if (token) {
      // User is logged in
      loginSection.style.display = 'none';
      dashboardSection.style.display = 'flex';
      document.body.className = ''; // remove admin-body class for normal layout
      
      // Update admin name
      const fullname = localStorage.getItem(`sehat_admin_fullname_${username}`) || username || 'Admin';
      adminNameElements.forEach(el => el.textContent = fullname);

      // Update avatar
      const avatar = localStorage.getItem(`sehat_admin_avatar_${username}`);
      const headerAvatarEl = document.getElementById('header-avatar');
      if (headerAvatarEl) {
        if (avatar) {
          headerAvatarEl.innerHTML = `<img src="${avatar}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;
        } else {
          headerAvatarEl.textContent = (username || 'A')[0].toUpperCase();
        }
      }

      // Populate settings form
      const fullnameInput = document.getElementById('settings-fullname');
      const emailInput = document.getElementById('settings-email');
      const phoneInput = document.getElementById('settings-phone');
      const bioInput = document.getElementById('settings-bio');
      const profilePreview = document.getElementById('profile-preview');
      const profileDisplayName = document.getElementById('profile-display-name');

      if (fullnameInput) fullnameInput.value = localStorage.getItem(`sehat_admin_fullname_${username}`) || '';
      if (emailInput) emailInput.value = username || '';
      if (phoneInput) phoneInput.value = localStorage.getItem(`sehat_admin_phone_${username}`) || '';
      if (bioInput) bioInput.value = localStorage.getItem(`sehat_admin_bio_${username}`) || '';
      if (profilePreview) profilePreview.src = avatar || 'images/default_avatar.png';
      if (profileDisplayName) profileDisplayName.textContent = localStorage.getItem(`sehat_admin_fullname_${username}`) || username || 'Administrator';
      
      initDashboard();
    } else {
      // User is logged out
      loginSection.style.display = 'flex';
      dashboardSection.style.display = 'none';
      document.body.className = 'admin-body'; // add admin-body centered grid class
    }
  }

  // Handle Login Form
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const usernameInput = document.getElementById('username').value.trim();
      const passwordInput = document.getElementById('password').value.trim();
      const btnSubmit = loginForm.querySelector('.btn-submit');
      
      if (!usernameInput || !passwordInput) {
        showToast('Username dan password wajib diisi!', 'warning');
        return;
      }

      try {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';

        const response = await fetch(`${BACKEND_URL}/api/admin/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: usernameInput,
            password: passwordInput
          })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          localStorage.setItem('sehat_admin_token', data.token);
          localStorage.setItem('sehat_admin_username', data.username);
          
          showToast('Login Berhasil! Selamat datang.', 'success');
          
          setTimeout(() => {
            checkAuth();
            loginForm.reset();
          }, 1000);
        } else {
          showToast(data.message || 'Login Gagal!', 'error');
        }
      } catch (error) {
        console.error('Login error:', error);
        showToast('Tidak dapat terhubung ke server backend.', 'error');
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = 'Login';
      }
    });
  }

  // Handle Logout
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      localStorage.removeItem('sehat_admin_token');
      localStorage.removeItem('sehat_admin_username');
      showToast('Anda telah logout.', 'success');
      setTimeout(() => {
        checkAuth();
      }, 500);
    });
  }

  // ==========================================
  // DASHBOARD MANAGEMENT
  // ==========================================
  async function initDashboard() {
    await fetchStatsAndData();
    setupTabSwitching();
  }

  // Tab switching
  function setupTabSwitching() {
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active from all nav items
        navItems.forEach(nav => nav.classList.remove('active'));
        // Add active to current
        item.classList.add('active');
        
        // Get targeted panel
        const targetPanelId = item.getAttribute('data-target');
        
        // Toggle Panels
        panels.forEach(panel => {
          if (panel.id === targetPanelId) {
            panel.classList.add('active');
          } else {
            panel.classList.remove('active');
          }
        });
      });
    });
  }

  // Fetch all stats & lists
  async function fetchStatsAndData() {
    const token = localStorage.getItem('sehat_admin_token');
    
    // Fetch tips (public)
    try {
      const response = await fetch(`${BACKEND_URL}/api/tips`);
      if (response.ok) {
        allTips = await response.json();
      }
    } catch (e) {
      console.error('Error fetching tips:', e);
    }

    // Fetch users (requires JWT token)
    try {
      const response = await fetch(`${BACKEND_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        allUsers = data.users || [];
      } else if (response.status === 401 || response.status === 403) {
        // Token expired or invalid
        localStorage.removeItem('sehat_admin_token');
        checkAuth();
        showToast('Sesi Anda telah berakhir, silakan login kembali.', 'error');
        return;
      }
    } catch (e) {
      console.error('Error fetching users:', e);
    }

    // Update Stats Display
    statTotalTips.textContent = allTips.length;
    statTotalUsers.textContent = allUsers.length;

    // Render Tables
    renderTipsTable();
    renderUsersTable();
  }

  // Render Tips CRUD Table
  function renderTipsTable() {
    if (!tipsTableBody) return;
    
    if (allTips.length === 0) {
      tipsTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted);">Belum ada tips kesehatan.</td>
        </tr>
      `;
      return;
    }

    tipsTableBody.innerHTML = '';
    allTips.forEach((tip, idx) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${idx + 1}</td>
        <td><strong>${escapeHTML(tip.title)}</strong></td>
        <td>${escapeHTML(tip.description)}</td>
        <td><i class="fas fa-${escapeHTML(tip.icon || 'heartbeat')}" style="color: var(--color-secondary); font-size: 16px;"></i> <code style="margin-left: 5px;">${escapeHTML(tip.icon || 'heartbeat')}</code></td>
        <td>
          <div class="action-buttons">
            <button class="btn-icon btn-edit" title="Edit Tip" data-id="${tip.id}"><i class="fas fa-edit"></i></button>
            <button class="btn-icon btn-delete" title="Hapus Tip" data-id="${tip.id}"><i class="fas fa-trash-alt"></i></button>
          </div>
        </td>
      `;
      tipsTableBody.appendChild(row);
    });

    // Add event listeners to action buttons
    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', () => {
        const tipId = parseInt(btn.getAttribute('data-id'));
        const tip = allTips.find(t => t.id === tipId);
        if (tip) openTipModal('edit', tip);
      });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const tipId = parseInt(btn.getAttribute('data-id'));
        handleDeleteTip(tipId);
      });
    });
  }

  // Render Users List Table
  function renderUsersTable() {
    if (!usersTableBody) return;

    if (allUsers.length === 0) {
      usersTableBody.innerHTML = `
        <tr>
          <td colspan="3" style="text-align: center; color: var(--text-muted);">Belum ada pengguna terdaftar.</td>
        </tr>
      `;
      return;
    }

    usersTableBody.innerHTML = '';
    allUsers.forEach((user, idx) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${idx + 1}</td>
        <td><strong>${escapeHTML(user.username)}</strong></td>
        <td><span style="background: rgba(16, 185, 129, 0.1); color: var(--color-success); padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500;">Aktif</span></td>
      `;
      usersTableBody.appendChild(row);
    });
  }

  // ==========================================
  // MODAL & FORM OPERATIONS
  // ==========================================
  
  // Open modal
  function openTipModal(mode, tipData = null) {
    if (!tipModal) return;

    tipModal.classList.add('active');
    
    if (mode === 'edit' && tipData) {
      modalTitle.textContent = 'Edit Tip Kesehatan';
      tipIdField.value = tipData.id;
      tipTitleField.value = tipData.title;
      tipDescField.value = tipData.description;
      tipIconField.value = tipData.icon || 'heartbeat';
    } else {
      modalTitle.textContent = 'Tambah Tip Kesehatan';
      tipForm.reset();
      tipIdField.value = '';
      tipIconField.value = 'heartbeat'; // default icon
    }
  }

  // Close modal
  function closeTipModal() {
    if (tipModal) tipModal.classList.remove('active');
  }

  if (btnAddTip) btnAddTip.addEventListener('click', () => openTipModal('add'));
  if (modalClose) modalClose.addEventListener('click', closeTipModal);
  if (btnCancelTip) btnCancelTip.addEventListener('click', closeTipModal);

  // Close modal when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === tipModal) {
      closeTipModal();
    }
  });

  // Handle Form Submit (Add / Edit Tip)
  if (tipForm) {
    tipForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const token = localStorage.getItem('sehat_admin_token');
      const id = tipIdField.value;
      const title = tipTitleField.value.trim();
      const description = tipDescField.value.trim();
      const icon = tipIconField.value.trim();

      if (!title || !description || !icon) {
        showToast('Semua field wajib diisi!', 'warning');
        return;
      }

      const bodyData = { title, description, icon };
      const isEdit = id !== '';
      const url = isEdit ? `${BACKEND_URL}/api/admin/tips/${id}` : `${BACKEND_URL}/api/admin/tips`;
      const method = isEdit ? 'PUT' : 'POST';

      try {
        const response = await fetch(url, {
          method: method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(bodyData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
          showToast(data.message || 'Aksi berhasil disimpan!', 'success');
          closeTipModal();
          fetchStatsAndData(); // Refresh tables and stats
        } else {
          showToast(data.message || 'Gagal menyimpan tip!', 'error');
        }
      } catch (error) {
        console.error('Error saving tip:', error);
        showToast('Terjadi kesalahan koneksi server.', 'error');
      }
    });
  }

  // Handle Delete Tip
  async function handleDeleteTip(id) {
    const confirmDelete = confirm('Apakah Anda yakin ingin menghapus tip kesehatan ini?');
    if (!confirmDelete) return;

    const token = localStorage.getItem('sehat_admin_token');

    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/tips/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showToast(data.message || 'Tip berhasil dihapus!', 'success');
        fetchStatsAndData(); // Refresh
      } else {
        showToast(data.message || 'Gagal menghapus tip!', 'error');
      }
    } catch (error) {
      console.error('Delete error:', error);
      showToast('Gagal terhubung ke server.', 'error');
    }
  }

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================
  
  // Custom Toast Notification System
  function showToast(message, type = 'success') {
    if (!toastContainer) return;

    // Toast Element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Choose icon
    let iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-exclamation-circle';
    if (type === 'warning') iconClass = 'fa-exclamation-triangle';

    toast.innerHTML = `
      <i class="fas ${iconClass}"></i>
      <span>${escapeHTML(message)}</span>
    `;

    toastContainer.appendChild(toast);

    // Slide in
    setTimeout(() => {
      toast.classList.add('show');
    }, 50);

    // Slide out and remove
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3500);
  }

  // Escape HTML utility
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  // ==========================================
  // SETTINGS & PROFILE MANAGEMENT
  // ==========================================
  const settingsProfileForm = document.getElementById('settings-profile-form');
  const profileUploadInput = document.getElementById('profile-upload-input');
  const btnUploadTrigger = document.getElementById('btn-upload-trigger');
  const btnDeleteAvatar = document.getElementById('btn-delete-avatar');

  // Trigger file upload when clicking "Unggah" button
  if (btnUploadTrigger && profileUploadInput) {
    btnUploadTrigger.addEventListener('click', () => {
      profileUploadInput.click();
    });
  }

  // Handle avatar image upload change
  if (profileUploadInput) {
    profileUploadInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        showToast('Ukuran file maksimal adalah 2MB!', 'warning');
        profileUploadInput.value = '';
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        showToast('File harus berupa gambar (JPG, PNG, dll)!', 'warning');
        profileUploadInput.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = function(event) {
        const username = localStorage.getItem('sehat_admin_username') || 'admin';
        const base64Data = event.target.result;
        
        // Save to localStorage
        localStorage.setItem(`sehat_admin_avatar_${username}`, base64Data);
        
        // Update UI
        const profilePreview = document.getElementById('profile-preview');
        if (profilePreview) profilePreview.src = base64Data;
        
        const headerAvatar = document.getElementById('header-avatar');
        if (headerAvatar) {
          headerAvatar.innerHTML = `<img src="${base64Data}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;
        }
        
        showToast('Foto profil berhasil diperbarui!', 'success');
      };
      reader.readAsDataURL(file);
    });
  }

  // Handle delete/reset avatar
  if (btnDeleteAvatar) {
    btnDeleteAvatar.addEventListener('click', () => {
      const username = localStorage.getItem('sehat_admin_username') || 'admin';
      const avatarExists = localStorage.getItem(`sehat_admin_avatar_${username}`);
      
      if (!avatarExists) {
        showToast('Anda menggunakan foto profil default.', 'warning');
        return;
      }

      const confirmDelete = confirm('Apakah Anda yakin ingin menghapus foto profil?');
      if (!confirmDelete) return;

      localStorage.removeItem(`sehat_admin_avatar_${username}`);
      
      // Reset UI
      const profilePreview = document.getElementById('profile-preview');
      if (profilePreview) profilePreview.src = 'images/default_avatar.png';
      
      const headerAvatar = document.getElementById('header-avatar');
      if (headerAvatar) {
        headerAvatar.innerHTML = '';
        headerAvatar.textContent = (username || 'A')[0].toUpperCase();
      }

      if (profileUploadInput) profileUploadInput.value = '';
      
      showToast('Foto profil berhasil dihapus.', 'success');
    });
  }

  // Handle profile form submit
  if (settingsProfileForm) {
    settingsProfileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const username = localStorage.getItem('sehat_admin_username') || 'admin';
      const fullname = document.getElementById('settings-fullname').value.trim();
      const phone = document.getElementById('settings-phone').value.trim();
      const bio = document.getElementById('settings-bio').value.trim();

      if (!fullname) {
        showToast('Nama Lengkap wajib diisi!', 'warning');
        return;
      }

      // Save details to localStorage
      localStorage.setItem(`sehat_admin_fullname_${username}`, fullname);
      localStorage.setItem(`sehat_admin_phone_${username}`, phone);
      localStorage.setItem(`sehat_admin_bio_${username}`, bio);

      // Update UI names
      adminNameElements.forEach(el => el.textContent = fullname);
      const profileDisplayName = document.getElementById('profile-display-name');
      if (profileDisplayName) profileDisplayName.textContent = fullname;

      showToast('Informasi profil berhasil diperbarui!', 'success');
    });
  }

  // Initial Run
  checkAuth();
});
