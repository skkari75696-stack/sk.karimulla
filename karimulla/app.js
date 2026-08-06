/* ==========================================================================
   Netflix Web Application - Main Logic & App State
   ========================================================================== */

class NetflixApp {
  constructor() {
    this.userPhone = localStorage.getItem('netflix_user_phone') || null;
    this.activeProfile = JSON.parse(localStorage.getItem('netflix_current_profile')) || PROFILES_DATA[0];
    this.myList = JSON.parse(localStorage.getItem('netflix_my_list')) || ['hero-1', 'm-2', 'ws-5'];
    this.currentGenre = 'all';

    this.heroMovie = MOVIES_DATA[0];

    this.initNavbar();
    this.initAuthModal();
    this.initGenreChips();
    this.initHeroBanner();
    this.renderAllCarousels();
    this.initSearch();
    this.initDetailModal();
    this.updateUserUI();
  }

  // ==========================================
  // Navbar & Header Controls
  // ==========================================
  initNavbar() {
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar?.classList.add('scrolled');
      } else {
        navbar?.classList.remove('scrolled');
      }
    });

    // Profile Dropdown items
    document.getElementById('navLoginBtn')?.addEventListener('click', () => this.openAuthModal());
    document.getElementById('profileLogoutBtn')?.addEventListener('click', () => this.logout());
    document.getElementById('switchProfileBtn')?.addEventListener('click', () => this.openProfilePicker());
  }

  updateUserUI() {
    const loginBtn = document.getElementById('navLoginBtn');
    const profileContainer = document.getElementById('profileMenuContainer');
    const activeProfileAvatar = document.getElementById('navActiveProfileAvatar');

    if (this.userPhone) {
      if (loginBtn) loginBtn.style.display = 'none';
      if (profileContainer) profileContainer.style.display = 'flex';
      if (activeProfileAvatar) activeProfileAvatar.src = this.activeProfile.avatar;
    } else {
      if (loginBtn) loginBtn.style.display = 'block';
      if (profileContainer) profileContainer.style.display = 'none';
    }
  }

  // ==========================================
  // Mobile Login & OTP Auth System
  // ==========================================
  initAuthModal() {
    this.authModal = document.getElementById('authModal');
    this.phoneSection = document.getElementById('authPhoneSection');
    this.otpSection = document.getElementById('authOtpSection');
    this.phoneInput = document.getElementById('authPhoneInput');
    this.getOtpBtn = document.getElementById('btnGetOtp');
    this.verifyOtpBtn = document.getElementById('btnVerifyOtp');
    this.demoOtpBtn = document.getElementById('btnDemoOtp');
    this.authCloseBtn = document.getElementById('authCloseBtn');

    this.authCloseBtn?.addEventListener('click', () => this.closeAuthModal());
    this.getOtpBtn?.addEventListener('click', () => this.sendOtp());
    this.verifyOtpBtn?.addEventListener('click', () => this.verifyOtp());
    this.demoOtpBtn?.addEventListener('click', () => {
      this.fillDemoOtp();
    });

    // OTP Inputs Auto-Advance
    const otpDigits = document.querySelectorAll('.otp-digit');
    otpDigits.forEach((digit, index) => {
      digit.addEventListener('keyup', (e) => {
        if (e.key >= '0' && e.key <= '9') {
          if (index < otpDigits.length - 1) {
            otpDigits[index + 1].focus();
          }
        } else if (e.key === 'Backspace') {
          if (index > 0) {
            otpDigits[index - 1].focus();
          }
        }
      });
    });
  }

  openAuthModal() {
    this.authModal?.classList.add('active');
    this.phoneSection.style.display = 'block';
    this.otpSection.style.display = 'none';
  }

  closeAuthModal() {
    this.authModal?.classList.remove('active');
  }

  sendOtp() {
    const phoneVal = this.phoneInput?.value.trim();
    if (!phoneVal || phoneVal.length < 7) {
      this.showToast("Please enter a valid mobile number!");
      return;
    }

    const countryCode = document.getElementById('countryCodeSelect')?.value || "+1";
    this.userPhoneTemp = `${countryCode} ${phoneVal}`;

    this.phoneSection.style.display = 'none';
    this.otpSection.style.display = 'block';
    document.getElementById('sentPhoneDisplay').textContent = this.userPhoneTemp;
    this.showToast(`OTP Code sent to ${this.userPhoneTemp}`);
  }

  fillDemoOtp() {
    const otpDigits = document.querySelectorAll('.otp-digit');
    const demoCode = ['1', '2', '3', '4', '5', '6'];
    otpDigits.forEach((input, i) => {
      input.value = demoCode[i];
    });
    this.showToast("Demo OTP Auto-Filled (123456)");
  }

  verifyOtp() {
    const otpDigits = document.querySelectorAll('.otp-digit');
    let enteredOtp = '';
    otpDigits.forEach(input => enteredOtp += input.value);

    if (enteredOtp.length !== 6) {
      this.showToast("Please enter complete 6-digit OTP!");
      return;
    }

    // Login successful
    this.userPhone = this.userPhoneTemp;
    localStorage.setItem('netflix_user_phone', this.userPhone);
    this.updateUserUI();
    this.closeAuthModal();
    this.showToast(`Welcome to Netflix! Logged in as ${this.userPhone}`);
  }

  logout() {
    localStorage.removeItem('netflix_user_phone');
    this.userPhone = null;
    this.updateUserUI();
    this.showToast("Logged out successfully!");
  }

  openProfilePicker() {
    const profilesHtml = PROFILES_DATA.map(p => `
      <div class="profile-card-item" onclick="app.selectProfile('${p.id}')">
        <img src="${p.avatar}" alt="${p.name}" style="width:100px;height:100px;border-radius:8px;border:3px solid ${p.color};cursor:pointer;">
        <p style="margin-top:10px;text-align:center;font-weight:600;">${p.name}</p>
      </div>
    `).join('');

    this.showToast(`Active Profile: ${this.activeProfile.name}`);
  }

  selectProfile(profId) {
    const found = PROFILES_DATA.find(p => p.id === profId);
    if (found) {
      this.activeProfile = found;
      localStorage.setItem('netflix_current_profile', JSON.stringify(found));
      this.updateUserUI();
      this.showToast(`Switched profile to ${found.name}`);
    }
  }

  // ==========================================
  // Hero Banner Handler
  // ==========================================
  initHeroBanner() {
    const hero = this.heroMovie;
    const bannerEl = document.getElementById('heroBanner');
    const titleEl = document.getElementById('heroTitle');
    const descEl = document.getElementById('heroDesc');
    const matchEl = document.getElementById('heroMatch');
    const tagEl = document.getElementById('heroQualityTag');
    const playBtn = document.getElementById('heroPlayBtn');
    const infoBtn = document.getElementById('heroInfoBtn');
    const soundBtn = document.getElementById('heroSoundBtn');
    const videoBg = document.getElementById('heroVideoBg');

    if (bannerEl) bannerEl.style.backgroundImage = `url('${hero.bannerUrl}')`;
    if (titleEl) titleEl.textContent = hero.title;
    if (descEl) descEl.textContent = hero.description;
    if (matchEl) matchEl.textContent = hero.matchScore;
    if (tagEl) tagEl.textContent = hero.quality;

    playBtn?.addEventListener('click', () => {
      window.videoPlayer.openPlayer(this.heroMovie);
    });

    infoBtn?.addEventListener('click', () => {
      this.openDetailModal(this.heroMovie);
    });

    if (videoBg) {
      videoBg.src = hero.trailerUrl;
      // Autoplay preview after 2 seconds muted
      setTimeout(() => {
        videoBg.play().then(() => videoBg.classList.add('playing')).catch(e => console.warn(e));
      }, 1500);
    }

    soundBtn?.addEventListener('click', () => {
      if (videoBg) {
        videoBg.muted = !videoBg.muted;
        soundBtn.innerHTML = videoBg.muted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
      }
    });
  }

  // ==========================================
  // Genre Filter Chips
  // ==========================================
  initGenreChips() {
    const chips = document.querySelectorAll('.genre-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.currentGenre = chip.dataset.genre || 'all';
        this.renderAllCarousels();
      });
    });
  }

  // ==========================================
  // Carousel Rendering Logic
  // ==========================================
  renderAllCarousels() {
    this.renderTop10Carousel();
    this.renderCategoryCarousel('trendingRow', 'Trending Now', MOVIES_DATA.filter(m => m.isTrending));
    this.renderCategoryCarousel('hollywoodRow', 'Hollywood Movies', MOVIES_DATA.filter(m => m.category === 'hollywood'));
    this.renderCategoryCarousel('seriesRow', 'Popular Web Series', MOVIES_DATA.filter(m => m.type === 'web-series'));
    this.renderCategoryCarousel('myListRow', 'My List', MOVIES_DATA.filter(m => this.myList.includes(m.id)));
  }

  renderTop10Carousel() {
    const container = document.getElementById('top10Carousel');
    if (!container) return;

    const top10Items = MOVIES_DATA.filter(m => m.isTop10).sort((a, b) => a.isTop10 - b.isTop10);

    container.innerHTML = top10Items.map(item => `
      <div class="movie-card top10-card" onclick="app.openDetailModalById('${item.id}')">
        <div class="top10-number">${item.isTop10}</div>
        <img class="top10-poster" src="${item.posterUrl}" alt="${item.title}">
        <div class="card-overlay">
          <div class="card-actions">
            <button class="btn-icon-circle primary" onclick="event.stopPropagation(); window.videoPlayer.openPlayer(app.getMovieById('${item.id}'))"><i class="fas fa-play"></i></button>
            <button class="btn-icon-circle" onclick="event.stopPropagation(); app.toggleMyList('${item.id}')"><i class="${this.myList.includes(item.id) ? 'fas fa-check' : 'fas fa-plus'}"></i></button>
          </div>
          <p class="card-title">${item.title}</p>
          <div class="card-meta-info">
            <span class="match-score">${item.matchScore}</span>
            <span class="badge-tag">${item.maturityRating}</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderCategoryCarousel(containerId, title, items) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Filter items based on selected genre chip if not 'all'
    let filtered = items;
    if (this.currentGenre !== 'all') {
      if (this.currentGenre === 'movies') filtered = items.filter(m => m.type === 'movie');
      else if (this.currentGenre === 'series') filtered = items.filter(m => m.type === 'web-series');
      else if (this.currentGenre === 'my-list') filtered = items.filter(m => this.myList.includes(m.id));
      else filtered = items.filter(m => m.genres.some(g => g.toLowerCase().includes(this.currentGenre)));
    }

    if (filtered.length === 0) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'block';

    container.innerHTML = filtered.map(item => `
      <div class="movie-card" style="background-image: url('${item.thumbnailUrl}');" onclick="app.openDetailModalById('${item.id}')">
        <div class="card-overlay">
          <div class="card-actions">
            <button class="btn-icon-circle primary" onclick="event.stopPropagation(); window.videoPlayer.openPlayer(app.getMovieById('${item.id}'))"><i class="fas fa-play"></i></button>
            <button class="btn-icon-circle" onclick="event.stopPropagation(); app.toggleMyList('${item.id}')"><i class="${this.myList.includes(item.id) ? 'fas fa-check' : 'fas fa-plus'}"></i></button>
          </div>
          <p class="card-title">${item.title}</p>
          <div class="card-meta-info">
            <span class="match-score">${item.matchScore}</span>
            <span class="badge-tag">${item.maturityRating}</span>
            <span style="color:#aaa">${item.duration}</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  scrollCarousel(containerId, direction) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const scrollAmount = direction === 'left' ? -500 : 500;
    container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  }

  // ==========================================
  // Watchlist (My List) Handler
  // ==========================================
  toggleMyList(movieId) {
    if (this.myList.includes(movieId)) {
      this.myList = this.myList.filter(id => id !== movieId);
      this.showToast("Removed from My List");
    } else {
      this.myList.push(movieId);
      this.showToast("Added to My List");
    }
    localStorage.setItem('netflix_my_list', JSON.stringify(this.myList));
    this.renderAllCarousels();
  }

  getMovieById(id) {
    return MOVIES_DATA.find(m => m.id === id);
  }

  openDetailModalById(id) {
    const movie = this.getMovieById(id);
    if (movie) this.openDetailModal(movie);
  }

  // ==========================================
  // Movie / Web Series Detail Modal
  // ==========================================
  initDetailModal() {
    this.detailModal = document.getElementById('detailModal');
    this.modalCloseBtn = document.getElementById('detailModalCloseBtn');

    this.modalCloseBtn?.addEventListener('click', () => {
      this.detailModal?.classList.remove('active');
    });

    this.detailModal?.addEventListener('click', (e) => {
      if (e.target === this.detailModal) {
        this.detailModal.classList.remove('active');
      }
    });
  }

  openDetailModal(movie) {
    const modalHero = document.getElementById('modalHero');
    const modalTitle = document.getElementById('modalTitle');
    const modalSynopsis = document.getElementById('modalSynopsis');
    const modalMatch = document.getElementById('modalMatch');
    const modalYear = document.getElementById('modalYear');
    const modalMaturity = document.getElementById('modalMaturity');
    const modalDuration = document.getElementById('modalDuration');
    const modalCast = document.getElementById('modalCast');
    const modalDirector = document.getElementById('modalDirector');
    const modalGenres = document.getElementById('modalGenres');
    const modalPlayBtn = document.getElementById('modalPlayBtn');
    const modalListBtn = document.getElementById('modalListBtn');
    const episodesContainer = document.getElementById('modalEpisodesContainer');

    if (modalHero) modalHero.style.backgroundImage = `url('${movie.bannerUrl}')`;
    if (modalTitle) modalTitle.textContent = movie.title;
    if (modalSynopsis) modalSynopsis.textContent = movie.description;
    if (modalMatch) modalMatch.textContent = movie.matchScore;
    if (modalYear) modalYear.textContent = movie.year;
    if (modalMaturity) modalMaturity.textContent = movie.maturityRating;
    if (modalDuration) modalDuration.textContent = movie.duration;
    if (modalCast) modalCast.textContent = movie.cast.join(', ');
    if (modalDirector) modalDirector.textContent = movie.director;
    if (modalGenres) modalGenres.textContent = movie.genres.join(', ');

    if (modalPlayBtn) {
      modalPlayBtn.onclick = () => {
        this.detailModal.classList.remove('active');
        window.videoPlayer.openPlayer(movie);
      };
    }

    if (modalListBtn) {
      modalListBtn.innerHTML = this.myList.includes(movie.id) ? '<i class="fas fa-check"></i>' : '<i class="fas fa-plus"></i>';
      modalListBtn.onclick = () => {
        this.toggleMyList(movie.id);
        modalListBtn.innerHTML = this.myList.includes(movie.id) ? '<i class="fas fa-check"></i>' : '<i class="fas fa-plus"></i>';
      };
    }

    // Render Episodes if Web Series
    if (episodesContainer) {
      if (movie.type === 'web-series' && movie.episodes && movie.episodes.length > 0) {
        episodesContainer.style.display = 'block';
        episodesContainer.innerHTML = `
          <div class="episodes-header">
            <h3>Episodes</h3>
            <span style="font-size:13px;color:#aaa">${movie.duration}</span>
          </div>
          ${movie.episodes.map((ep, index) => `
            <div class="episode-item" onclick="app.playEpisode('${movie.id}', '${ep.id}')">
              <span class="ep-num">${index + 1}</span>
              <img class="ep-thumb" src="${ep.thumbnail}" alt="${ep.title}">
              <div class="ep-details">
                <div class="ep-title">${ep.title}</div>
                <div class="ep-desc">${ep.overview}</div>
              </div>
            </div>
          `).join('')}
        `;
      } else {
        episodesContainer.style.display = 'none';
      }
    }

    this.detailModal?.classList.add('active');
  }

  playEpisode(movieId, epId) {
    const movie = this.getMovieById(movieId);
    const ep = movie?.episodes?.find(e => e.id === epId);
    if (movie && ep) {
      this.detailModal?.classList.remove('active');
      window.videoPlayer.openPlayer(movie, ep);
    }
  }

  // ==========================================
  // Instant Search Engine
  // ==========================================
  initSearch() {
    const searchBox = document.getElementById('searchBox');
    const searchIcon = document.getElementById('searchIcon');
    const searchInput = document.getElementById('searchInput');

    searchIcon?.addEventListener('click', () => {
      searchBox?.classList.toggle('open');
      if (searchBox?.classList.contains('open')) {
        searchInput?.focus();
      }
    });

    searchInput?.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (query.length > 0) {
        const results = MOVIES_DATA.filter(m => 
          m.title.toLowerCase().includes(query) || 
          m.genres.some(g => g.toLowerCase().includes(query)) ||
          m.cast.some(c => c.toLowerCase().includes(query))
        );
        this.renderCategoryCarousel('trendingRow', `Search Results for "${query}"`, results);
      } else {
        this.renderAllCarousels();
      }
    });
  }

  // ==========================================
  // Toast Helper
  // ==========================================
  showToast(message) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-info-circle" style="color:var(--primary-red)"></i> ${message}`;

    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3500);
  }
}

// Instantiate application
document.addEventListener('DOMContentLoaded', () => {
  window.app = new NetflixApp();
  window.showToast = (msg) => window.app.showToast(msg);
});
