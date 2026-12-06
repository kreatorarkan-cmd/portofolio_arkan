// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    
    e.preventDefault();
    target.scrollIntoView({ 
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start' 
    });
  });
});

// Active nav state on scroll
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.floating-nav .nav-list a');

window.addEventListener('scroll', () => {
  let current = '';
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    if (scrollY >= (sectionTop - 200)) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});

// Profile image flip: klik / Enter / Space untuk balik ke Kimi Antonelli
const profileImage = document.querySelector('.hero-image');

if (profileImage) {
  const setKimiMode = (on) => document.body.classList.toggle('kimi-mode', on);
  const toggleFlip = () => {
    const flipped = profileImage.classList.toggle('flipped');
    profileImage.classList.toggle('active', flipped);
    profileImage.setAttribute('aria-pressed', String(flipped));
    setKimiMode(flipped);
  };
  // Desktop: hover = foto Kimi muncul = tema Kimi nyala. Lepas hover = balik normal.
  // (Di HP, hover tidak ada, jadi cuma klik yang nyalain via toggleFlip di atas.)
  profileImage.addEventListener('mouseenter', () => setKimiMode(true));
  profileImage.addEventListener('mouseleave', () => { if (!profileImage.classList.contains('flipped')) setKimiMode(false); });
  profileImage.addEventListener('focus', () => setKimiMode(true));
  profileImage.addEventListener('blur', () => { if (!profileImage.classList.contains('flipped')) setKimiMode(false); });
  // Desktop: flip otomatis cukup dengan hover (CSS). Klik hanya untuk layar sentuh (tanpa hover).
  if (window.matchMedia('(hover: none)').matches) {
    profileImage.addEventListener('click', toggleFlip);
  }
  profileImage.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  });
}

// Close profile on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    profileImage?.classList.remove('active');
    profileImage?.classList.remove('flipped');
    profileImage?.setAttribute('aria-pressed', 'false');
  }
});

// Scroll reveal animation (IN & OUT)
const elements = document.querySelectorAll('section, .prestasi-card, .pesan-item');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      // Tambah class 'show' saat masuk layar, hapus saat keluar layar
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
      } else {
        entry.target.classList.remove('show');
      }
    });
  }, { 
    threshold: 0.15,
    rootMargin: '0px 0px -80px 0px' // Animasi out triggered sedikit sebelum elemen hilang total
  });

  elements.forEach(el => {
    el.classList.add('hidden');
    observer.observe(el);
  });
} else {
  elements.forEach(el => el.classList.add('show'));
}

// Uji Refleks: game lampu start ala F1
const reflexBtn = document.getElementById('refleks-btn');
const reflexStatus = document.getElementById('refleks-status');
const reflexLast = document.getElementById('refleks-last');
const reflexBest = document.getElementById('refleks-best');
const startLights = document.querySelectorAll('#start-lights .light');

if (reflexBtn && reflexStatus) {
  let state = 'idle'; // idle | counting | waiting | go
  let timers = [];
  let goTime = 0;
  const BEST_KEY = 'portofolio_refleks_best';

  const readBest = () => {
    try {
      const v = parseInt(localStorage.getItem(BEST_KEY), 10);
      return Number.isFinite(v) ? v : null;
    } catch (err) {
      return null;
    }
  };

  const saveBest = ms => {
    try { localStorage.setItem(BEST_KEY, String(ms)); } catch (err) { /* abaikan */ }
  };

  const showBest = () => {
    const best = readBest();
    reflexBest.textContent = best === null ? '-' : best + ' ms';
  };

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  const setLights = count => {
    startLights.forEach((light, i) => light.classList.toggle('on', i < count));
  };

  const reset = () => {
    clearTimers();
    setLights(0);
    reflexBtn.classList.remove('go', 'fout');
    state = 'idle';
  };

  const startRound = () => {
    reset();
    state = 'counting';
    reflexBtn.textContent = 'Tunggu...';
    reflexStatus.textContent = 'Lampu menyala satu per satu. Jangan klik dulu!';

    startLights.forEach((_, i) => {
      timers.push(setTimeout(() => setLights(i + 1), 700 * (i + 1)));
    });

    const allOn = 700 * startLights.length;
    const randomHold = 800 + Math.random() * 2200;
    timers.push(setTimeout(() => { state = 'waiting'; }, allOn));
    timers.push(setTimeout(() => {
      setLights(0);
      state = 'go';
      goTime = performance.now();
      reflexBtn.classList.add('go');
      reflexBtn.textContent = 'KLIK!';
      reflexStatus.textContent = 'Lampu padam. Klik sekarang!';
    }, allOn + randomHold));
  };

  const jumpStart = () => {
    clearTimers();
    setLights(0);
    state = 'idle';
    reflexBtn.classList.add('fout');
    reflexBtn.textContent = 'Coba lagi';
    reflexStatus.textContent = 'Jump start! Kamu klik sebelum lampu padam.';
  };

  const finishRound = () => {
    const ms = Math.round(performance.now() - goTime);
    state = 'idle';
    reflexBtn.classList.remove('go');
    reflexBtn.textContent = 'Main lagi';
    reflexLast.textContent = ms + ' ms';

    const best = readBest();
    if (best === null || ms < best) {
      saveBest(ms);
      showBest();
      reflexStatus.textContent = 'Rekor baru: ' + ms + ' ms!';
    } else if (ms < 250) {
      reflexStatus.textContent = ms + ' ms. Secepat pembalap F1!';
    } else if (ms < 400) {
      reflexStatus.textContent = ms + ' ms. Lumayan cepat.';
    } else {
      reflexStatus.textContent = ms + ' ms. Coba lagi, pasti bisa lebih cepat.';
    }
  };

  reflexBtn.addEventListener('click', () => {
    if (state === 'idle') {
      startRound();
    } else if (state === 'counting' || state === 'waiting') {
      jumpStart();
    } else if (state === 'go') {
      finishRound();
    }
  });

  showBest();
}

// Pesan & Kesan feature
const pesanForm = document.getElementById('pesan-form');
const daftarPesan = document.getElementById('daftar-pesan');

const escapeHtml = text => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

let devMode = false;

const loadMessages = () => {
  if (!daftarPesan) return;

  const messages = JSON.parse(localStorage.getItem('portofolio_pesan') || '[]');
  daftarPesan.innerHTML = '';

  if (messages.length === 0) {
    daftarPesan.innerHTML = '<p style="color: var(--muted); text-align: center; padding: 20px;">Belum ada pesan. Jadilah yang pertama!</p>';
    return;
  }

  [...messages].map((msg, idx) => ({ msg, idx })).reverse().forEach(({ msg, idx }) => {
    const item = document.createElement('div');
    item.className = 'pesan-item';
    const deleteBtn = devMode
      ? `<button type="button" class="pesan-delete" data-idx="${idx}" aria-label="Hapus pesan dari ${escapeHtml(msg.nama)}">Hapus</button>`
      : '';
    item.innerHTML = `
      <h4>${escapeHtml(msg.nama)}</h4>
      <p>${escapeHtml(msg.isi)}</p>
      <span class="pesan-date">${msg.tanggal}</span>
      ${deleteBtn}
    `;
    daftarPesan.appendChild(item);
  });
};

if (pesanForm) {
  pesanForm.addEventListener('submit', e => {
    e.preventDefault();
    
    const nama = document.getElementById('pesan-nama').value.trim();
    const isi = document.getElementById('pesan-isikan').value.trim();
    
    if (!nama || !isi) return;

    const messages = JSON.parse(localStorage.getItem('portofolio_pesan') || '[]');
    messages.push({
      nama,
      isi,
      tanggal: new Date().toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    });
    
    localStorage.setItem('portofolio_pesan', JSON.stringify(messages));
    
    document.getElementById('pesan-nama').value = '';
    document.getElementById('pesan-isikan').value = '';
    
    loadMessages();
  });
}

document.addEventListener('DOMContentLoaded', loadMessages);

// Tentang: papan timing interaktif
document.querySelectorAll('.tower-row').forEach((row, i, rows) => {
  row.addEventListener('click', () => {
    rows.forEach(r => {
      r.classList.toggle('is-active', r === row);
      r.setAttribute('aria-selected', r === row ? 'true' : 'false');
    });
    document.getElementById('tower-detail-text').textContent = row.dataset.detail;
  });
});

// Navigasi papan timing pakai tombol panah
const tower = document.querySelector('.timing-tower');

if (tower) {
  tower.addEventListener('keydown', e => {
    const rows = Array.from(tower.querySelectorAll('.tower-row'));
    const current = rows.indexOf(document.activeElement);
    if (current === -1) return;

    let next = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = rows[(current + 1) % rows.length];
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = rows[(current - 1 + rows.length) % rows.length];

    if (next) {
      e.preventDefault();
      next.focus();
      next.click();
    }
  });
}

// Telemetry: bar & angka berjalan saat panel terlihat di layar
const tentangPanel = document.querySelector('.tentang-panel');

if (tentangPanel) {
  const runTelemetry = () => {
    tentangPanel.querySelectorAll('.tel-fill').forEach(f => {
      f.style.width = f.dataset.val + '%';
    });
    tentangPanel.querySelectorAll('.tel-val').forEach(v => {
      const target = parseInt(v.dataset.val, 10);
      if (prefersReducedMotion) {
        v.textContent = target + '%';
        return;
      }
      const t0 = performance.now();
      const dur = 900;
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        v.textContent = Math.round(eased * target) + '%';
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const telemetryObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runTelemetry();
          telemetryObserver.disconnect();
        }
      });
    }, { threshold: 0.3 });
    telemetryObserver.observe(tentangPanel);
  } else {
    runTelemetry();
  }
}

// Mode dev: pola rahasia - klik (c) 2026 tiga kali, lalu klik nama Arkan di footer sekali
const devToggle = document.getElementById('dev-toggle');
const devArkan = document.getElementById('dev-arkan');

if (devToggle && devArkan && daftarPesan) {
  const STAGE_WINDOW = 5000; // jeda maksimal antar langkah (ms) agar pola tidak nanggung
  let stage = 0; // 0 = kosong, 3 = tahun sudah diklik 3x, menunggu Arkan
  let stageAt = 0;

  const setDev = on => {
    devMode = on;
    devToggle.classList.toggle('active', on);
    devArkan.classList.toggle('active', on);
    devToggle.setAttribute('aria-pressed', String(on));
    stage = 0;
    loadMessages();
  };

  devToggle.addEventListener('click', () => {
    // Saat mode dev aktif, klik tahun lagi untuk keluar
    if (devMode) {
      setDev(false);
      return;
    }
    const now = Date.now();
    if (now - stageAt > STAGE_WINDOW) stage = 0;
    stageAt = now;
    stage = Math.min(stage + 1, 3);
  });

  devArkan.addEventListener('click', () => {
    if (devMode) return;
    const now = Date.now();
    if (stage === 3 && now - stageAt <= STAGE_WINDOW) {
      setDev(true);
    } else {
      // Salah urutan atau terlalu lambat: pola direset
      stage = 0;
    }
  });

  daftarPesan.addEventListener('click', e => {
    const btn = e.target.closest('.pesan-delete');
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx, 10);
    const messages = JSON.parse(localStorage.getItem('portofolio_pesan') || '[]');
    if (!Number.isInteger(idx) || !messages[idx]) return;
    messages.splice(idx, 1);
    localStorage.setItem('portofolio_pesan', JSON.stringify(messages));
    loadMessages();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && devMode) setDev(false);
  });
}
