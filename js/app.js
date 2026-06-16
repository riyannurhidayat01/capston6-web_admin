// Landing Page JavaScript - Sehat App

document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.querySelector('.navbar');
  const tipsContainer = document.getElementById('tips-container');
  const BACKEND_URL = 'http://127.0.0.1:5000';

  // 1. Scroll Effect for Navbar
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // 2. Fetch Health Tips from Backend
  async function fetchTips() {
    try {
      tipsContainer.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px 0;">
          <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--color-primary); margin-bottom: 15px;"></i>
          <p>Memuat tips kesehatan terbaru...</p>
        </div>
      `;

      const response = await fetch(`${BACKEND_URL}/api/tips`);
      if (!response.ok) {
        throw new Error('Gagal mengambil data dari server');
      }
      
      const tips = await response.json();
      
      if (tips.length === 0) {
        tipsContainer.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px 0;">
            <p>Belum ada tips kesehatan saat ini.</p>
          </div>
        `;
        return;
      }

      tipsContainer.innerHTML = '';
      tips.forEach(tip => {
        // Map common icons to FontAwesome classes if needed, or default
        let iconClass = tip.icon || 'fa-heartbeat';
        if (!iconClass.startsWith('fa-')) {
          iconClass = 'fa-' + iconClass;
        }

        const card = document.createElement('div');
        card.className = 'tip-card';
        card.innerHTML = `
          <div class="tip-header">
            <div class="tip-icon-wrapper">
              <i class="fas ${iconClass}"></i>
            </div>
            <h3 class="tip-title">${escapeHTML(tip.title)}</h3>
          </div>
          <p class="tip-body">${escapeHTML(tip.description)}</p>
        `;
        tipsContainer.appendChild(card);
      });

    } catch (error) {
      console.error('Error fetching tips:', error);
      // Fallback tips in case backend is offline
      displayFallbackTips();
    }
  }

  // Escape HTML helper to prevent XSS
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

  // Fallback tips function
  function displayFallbackTips() {
    const fallbackTips = [
      {
        title: 'Minum Air Putih Cukup',
        description: 'Pastikan minum minimal 8 gelas air putih sehari untuk menjaga hidrasi tubuh tetap optimal dan metabolisme berjalan lancar.',
        icon: 'fa-tint'
      },
      {
        title: 'Olahraga Teratur',
        description: 'Lakukan aktivitas fisik setidaknya 30 menit sehari, seperti berjalan kaki atau bersepeda, untuk memperkuat jantung Anda.',
        icon: 'fa-running'
      },
      {
        title: 'Tidur Berkualitas',
        description: 'Tidur yang cukup 7-8 jam semalam membantu meregenerasi sel tubuh, meningkatkan fokus, dan memelihara sistem imun.',
        icon: 'fa-bed'
      }
    ];

    tipsContainer.innerHTML = '';
    fallbackTips.forEach(tip => {
      const card = document.createElement('div');
      card.className = 'tip-card';
      card.innerHTML = `
        <div class="tip-header">
          <div class="tip-icon-wrapper">
            <i class="fas ${tip.icon}"></i>
          </div>
          <h3 class="tip-title">${tip.title}</h3>
        </div>
        <p class="tip-body">${tip.description}</p>
      `;
      tipsContainer.appendChild(card);
    });
  }

  // Initial Fetch
  fetchTips();
});
