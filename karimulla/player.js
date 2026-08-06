/* ==========================================================================
   Netflix Custom Video Player Controller
   ========================================================================== */

class VideoPlayerController {
  constructor() {
    this.playerModal = document.getElementById('playerModal');
    this.videoElement = document.getElementById('mainVideoPlayer');
    this.playPauseBtn = document.getElementById('playerPlayPauseBtn');
    this.timelineContainer = document.getElementById('playerTimeline');
    this.timelineProgress = document.getElementById('playerProgress');
    this.timeDisplay = document.getElementById('playerTimeDisplay');
    this.volumeBtn = document.getElementById('playerVolumeBtn');
    this.volumeSlider = document.getElementById('playerVolumeSlider');
    this.playerTitle = document.getElementById('playerTitleText');
    this.skipIntroBtn = document.getElementById('playerSkipIntroBtn');
    this.closeBtn = document.getElementById('playerCloseBtn');
    this.fullscreenBtn = document.getElementById('playerFullscreenBtn');

    this.currentMovie = null;
    this.currentEpisode = null;
    this.controlsTimeout = null;

    this.initEventListeners();
  }

  initEventListeners() {
    if (!this.videoElement) return;

    // Toggle Play/Pause
    this.playPauseBtn?.addEventListener('click', () => this.togglePlay());
    this.videoElement.addEventListener('click', () => this.togglePlay());

    // Update Progress & Time
    this.videoElement.addEventListener('timeupdate', () => this.updateTimeProgress());
    this.videoElement.addEventListener('ended', () => this.handleVideoEnded());

    // Timeline Scrubbing
    this.timelineContainer?.addEventListener('click', (e) => this.seekTimeline(e));

    // Volume Control
    this.volumeBtn?.addEventListener('click', () => this.toggleMute());
    this.volumeSlider?.addEventListener('input', (e) => this.setVolume(e.target.value));

    // Skip Intro
    this.skipIntroBtn?.addEventListener('click', () => this.skipIntro());

    // Close Player
    this.closeBtn?.addEventListener('click', () => this.closePlayer());

    // Fullscreen Toggle
    this.fullscreenBtn?.addEventListener('click', () => this.toggleFullscreen());

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (!this.playerModal?.classList.contains('active')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.togglePlay();
      } else if (e.code === 'ArrowRight') {
        this.videoElement.currentTime += 10;
      } else if (e.code === 'ArrowLeft') {
        this.videoElement.currentTime -= 10;
      } else if (e.code === 'KeyF') {
        this.toggleFullscreen();
      } else if (e.code === 'Escape') {
        this.closePlayer();
      }
    });
  }

  openPlayer(movieData, episodeData = null) {
    this.currentMovie = movieData;
    this.currentEpisode = episodeData;

    const streamUrl = episodeData ? movieData.videoUrl : movieData.videoUrl;
    const title = episodeData ? `${movieData.title} - ${episodeData.title}` : movieData.title;

    this.playerTitle.textContent = title;
    this.videoElement.src = streamUrl;
    this.playerModal.classList.add('active');

    // Restore saved progress if available
    const savedTime = localStorage.getItem(`progress_${movieData.id}`);
    if (savedTime) {
      this.videoElement.currentTime = parseFloat(savedTime);
    }

    this.videoElement.play().then(() => {
      this.updatePlayPauseIcon(true);
    }).catch(err => {
      console.warn("Autoplay prevented:", err);
    });

    if (window.showToast) {
      window.showToast(`Playing ${title}`);
    }
  }

  closePlayer() {
    if (this.currentMovie && this.videoElement) {
      // Save playback position
      localStorage.setItem(`progress_${this.currentMovie.id}`, this.videoElement.currentTime);
    }

    this.videoElement.pause();
    this.videoElement.src = "";
    this.playerModal.classList.remove('active');
  }

  togglePlay() {
    if (this.videoElement.paused) {
      this.videoElement.play();
      this.updatePlayPauseIcon(true);
    } else {
      this.videoElement.pause();
      this.updatePlayPauseIcon(false);
    }
  }

  updatePlayPauseIcon(isPlaying) {
    if (!this.playPauseBtn) return;
    this.playPauseBtn.innerHTML = isPlaying 
      ? '<i class="fas fa-pause"></i>' 
      : '<i class="fas fa-play"></i>';
  }

  updateTimeProgress() {
    if (!this.videoElement || !this.videoElement.duration) return;

    const current = this.videoElement.currentTime;
    const duration = this.videoElement.duration;
    const percent = (current / duration) * 100;

    if (this.timelineProgress) {
      this.timelineProgress.style.width = `${percent}%`;
    }

    if (this.timeDisplay) {
      this.timeDisplay.textContent = `${this.formatTime(current)} / ${this.formatTime(duration)}`;
    }

    // Show/Hide Skip Intro button dynamically (between 5s and 45s)
    if (this.skipIntroBtn) {
      if (current >= 5 && current <= 45) {
        this.skipIntroBtn.style.display = 'block';
      } else {
        this.skipIntroBtn.style.display = 'none';
      }
    }
  }

  seekTimeline(e) {
    const rect = this.timelineContainer.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    this.videoElement.currentTime = pos * this.videoElement.duration;
  }

  skipIntro() {
    this.videoElement.currentTime += 30;
    if (window.showToast) {
      window.showToast("Skipped intro +30s");
    }
  }

  toggleMute() {
    this.videoElement.muted = !this.videoElement.muted;
    this.volumeBtn.innerHTML = this.videoElement.muted 
      ? '<i class="fas fa-volume-mute"></i>' 
      : '<i class="fas fa-volume-up"></i>';
  }

  setVolume(val) {
    this.videoElement.volume = val;
    this.videoElement.muted = (val == 0);
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      this.playerModal.requestFullscreen().catch(err => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen();
    }
  }

  handleVideoEnded() {
    this.updatePlayPauseIcon(false);
    if (window.showToast) {
      window.showToast("Playback completed");
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }
}

// Global initialization
window.videoPlayer = new VideoPlayerController();
