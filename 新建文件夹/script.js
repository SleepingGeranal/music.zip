const assetRoot = "./assets/实验2-音乐播放网站所用素材";

const tracks = [
  {
    title: "曲目 01",
    artist: "本地实验素材",
    album: "播放器示例歌单",
    sourceLabel: "music0.mp3",
    description: "第一首曲目使用 record0 和 bg0 素材，适合作为播放器的默认展示页。",
    audio: `${assetRoot}/mp3/music0.mp3`,
    video: `${assetRoot}/mp4/video0.mp4`,
    cover: `${assetRoot}/img/record0.jpg`,
    background: `${assetRoot}/img/bg0.png`,
    accent: "#ffb84d",
  },
  {
    title: "曲目 02",
    artist: "本地实验素材",
    album: "播放器示例歌单",
    sourceLabel: "music1.mp3",
    description: "第二首曲目切换到另一组封面和背景，让页面在播放不同歌曲时有明显氛围变化。",
    audio: `${assetRoot}/mp3/music1.mp3`,
    video: `${assetRoot}/mp4/video1.mp4`,
    cover: `${assetRoot}/img/record1.jpg`,
    background: `${assetRoot}/img/bg1.png`,
    accent: "#74d7c4",
  },
  {
    title: "曲目 03",
    artist: "本地实验素材",
    album: "播放器示例歌单",
    sourceLabel: "music2.mp3",
    description: "第三首曲目使用更冷一点的视觉配色，和当前播放状态一起驱动整体界面氛围。",
    audio: `${assetRoot}/mp3/music2.mp3`,
    video: `${assetRoot}/mp4/video2.mp4`,
    cover: `${assetRoot}/img/record2.jpg`,
    background: `${assetRoot}/img/bg2.png`,
    accent: "#7cc7ff",
  },
  {
    title: "曲目 04",
    artist: "本地实验素材",
    album: "播放器示例歌单",
    sourceLabel: "music3.mp3",
    description: "第四首曲目保留同一套交互，但切换成更暖的封面和背景，形成完整的 4 首歌单。",
    audio: `${assetRoot}/mp3/music3.mp3`,
    video: `${assetRoot}/mp4/video3.mp4`,
    cover: `${assetRoot}/img/record3.jpg`,
    background: `${assetRoot}/img/bg3.png`,
    accent: "#ff8a66",
  },
];

const playModes = [
  {
    key: "loop",
    label: "顺序循环",
    icon: `${assetRoot}/img/mode1.png`,
  },
  {
    key: "single",
    label: "单曲循环",
    icon: `${assetRoot}/img/mode2.png`,
  },
  {
    key: "shuffle",
    label: "随机播放",
    icon: `${assetRoot}/img/mode3.png`,
  },
];

const state = {
  currentIndex: 0,
  modeIndex: 0,
  isPlaying: false,
  isMuted: false,
  isListVisible: window.innerWidth > 920,
  wasPlayingBeforeVideo: false,
};

const elements = {
  appShell: document.querySelector("#appShell"),
  audio: document.querySelector("#audioPlayer"),
  mvPlayer: document.querySelector("#mvPlayer"),
  videoModal: document.querySelector("#videoModal"),
  videoDialogTitle: document.querySelector("#videoDialogTitle"),
  coverStage: document.querySelector("#coverStage"),
  coverImage: document.querySelector("#coverImage"),
  trackNumber: document.querySelector("#trackNumber"),
  trackTitle: document.querySelector("#trackTitle"),
  trackMeta: document.querySelector("#trackMeta"),
  trackDescription: document.querySelector("#trackDescription"),
  playlist: document.querySelector("#playlist"),
  playlistCount: document.querySelector("#playlistCount"),
  playButton: document.querySelector("#playButton"),
  playIcon: document.querySelector("#playIcon"),
  prevButton: document.querySelector("#prevButton"),
  nextButton: document.querySelector("#nextButton"),
  modeButton: document.querySelector("#modeButton"),
  modeIcon: document.querySelector("#modeIcon"),
  modeLabel: document.querySelector("#modeLabel"),
  currentTime: document.querySelector("#currentTime"),
  duration: document.querySelector("#duration"),
  progressBar: document.querySelector("#progressBar"),
  volumeBar: document.querySelector("#volumeBar"),
  muteButton: document.querySelector("#muteButton"),
  volumeIcon: document.querySelector("#volumeIcon"),
  playStateLabel: document.querySelector("#playStateLabel"),
  toggleListButton: document.querySelector("#toggleListButton"),
  playlistPanel: document.querySelector("#playlistPanel"),
  openMvButton: document.querySelector("#openMvButton"),
  closeVideoButton: document.querySelector("#closeVideoButton"),
};

function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "00:00";
  }

  const value = Math.floor(totalSeconds);
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const seconds = value % 60;

  if (hours > 0) {
    return [hours, minutes, seconds].map((item) => String(item).padStart(2, "0")).join(":");
  }

  return [minutes, seconds].map((item) => String(item).padStart(2, "0")).join(":");
}

function getCurrentMode() {
  return playModes[state.modeIndex];
}

function applyTheme(track) {
  document.documentElement.style.setProperty("--hero-image", `url("${encodeURI(track.background)}")`);
  document.documentElement.style.setProperty("--accent", track.accent);

  const accentStrong = track.accent === "#74d7c4" ? "#4aaea0" : track.accent === "#7cc7ff" ? "#4e8dff" : track.accent === "#ff8a66" ? "#ff5b5b" : "#ff7a18";
  document.documentElement.style.setProperty("--accent-strong", accentStrong);
}

function updateTrackDetails() {
  const track = tracks[state.currentIndex];
  elements.trackNumber.textContent = String(state.currentIndex + 1).padStart(2, "0");
  elements.trackTitle.textContent = track.title;
  elements.trackMeta.textContent = `${track.artist} · ${track.sourceLabel}`;
  elements.trackDescription.textContent = track.description;
  elements.videoDialogTitle.textContent = `${track.title} MV`;
  elements.coverImage.src = track.cover;
  elements.coverImage.alt = `${track.title} 的封面`;
  elements.playlistCount.textContent = `${tracks.length} 首`;
  applyTheme(track);
  updatePlaylist();
}

function updatePlayState() {
  const playIcon = state.isPlaying ? `${assetRoot}/img/暂停.png` : `${assetRoot}/img/继续播放.png`;
  elements.playIcon.src = playIcon;
  elements.playStateLabel.textContent = state.isPlaying ? "正在播放" : "等待播放";
  elements.coverStage.classList.toggle("is-playing", state.isPlaying);
}

function updateVolumeState() {
  elements.volumeIcon.src = state.isMuted || elements.audio.volume === 0
    ? `${assetRoot}/img/静音.png`
    : `${assetRoot}/img/音量.png`;
}

function updateModeDisplay() {
  const mode = getCurrentMode();
  elements.modeIcon.src = mode.icon;
  elements.modeLabel.textContent = mode.label;
}

function updateProgress() {
  const duration = elements.audio.duration || 0;
  const current = elements.audio.currentTime || 0;
  elements.currentTime.textContent = formatTime(current);
  elements.duration.textContent = formatTime(duration);
  elements.progressBar.max = duration || 100;
  elements.progressBar.value = current;
}

function updatePlaylist() {
  const buttons = elements.playlist.querySelectorAll(".track-item");
  buttons.forEach((button, index) => {
    const isActive = index === state.currentIndex;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-current", isActive ? "true" : "false");
  });
}

function renderPlaylist() {
  elements.playlist.innerHTML = "";

  tracks.forEach((track, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "track-item";
    button.dataset.index = String(index);
    button.innerHTML = `
      <img class="track-thumb" src="${track.cover}" alt="${track.title} 封面">
      <div>
        <p class="track-item-title">${track.title}</p>
        <p class="playlist-subtitle">${track.album}</p>
        <p class="track-source">${track.sourceLabel}</p>
      </div>
    `;

    button.addEventListener("click", () => {
      loadTrack(index, { autoplay: true, resetTime: true });
      if (window.innerWidth <= 920) {
        setListVisibility(false);
      }
    });

    elements.playlist.appendChild(button);
  });

  updatePlaylist();
}

function loadTrack(index, options = {}) {
  const { autoplay = false, resetTime = true } = options;
  const track = tracks[index];

  state.currentIndex = index;
  state.isPlaying = autoplay;
  elements.audio.src = track.audio;
  elements.mvPlayer.src = track.video;
  elements.audio.load();
  elements.mvPlayer.load();

  if (resetTime) {
    elements.audio.currentTime = 0;
  }

  updateTrackDetails();
  updatePlayState();
  updateProgress();

  if (autoplay) {
    elements.audio.play().catch(() => {
      state.isPlaying = false;
      updatePlayState();
    });
  } else {
    elements.audio.pause();
  }
}

function togglePlay() {
  if (elements.audio.paused) {
    elements.audio.play().then(() => {
      state.isPlaying = true;
      updatePlayState();
    }).catch(() => {
      state.isPlaying = false;
      updatePlayState();
    });
    return;
  }

  elements.audio.pause();
  state.isPlaying = false;
  updatePlayState();
}

function getRandomIndex(excludeIndex) {
  if (tracks.length === 1) {
    return excludeIndex;
  }

  let index = excludeIndex;
  while (index === excludeIndex) {
    index = Math.floor(Math.random() * tracks.length);
  }
  return index;
}

function playNext({ manual = false } = {}) {
  const mode = getCurrentMode().key;
  let nextIndex = state.currentIndex;

  if (mode === "single" && !manual) {
    nextIndex = state.currentIndex;
  } else if (mode === "shuffle") {
    nextIndex = getRandomIndex(state.currentIndex);
  } else {
    nextIndex = (state.currentIndex + 1) % tracks.length;
  }

  loadTrack(nextIndex, { autoplay: true, resetTime: true });
}

function playPrevious() {
  if (elements.audio.currentTime > 5) {
    elements.audio.currentTime = 0;
    updateProgress();
    return;
  }

  const mode = getCurrentMode().key;
  const prevIndex = mode === "shuffle"
    ? getRandomIndex(state.currentIndex)
    : (state.currentIndex - 1 + tracks.length) % tracks.length;

  loadTrack(prevIndex, { autoplay: true, resetTime: true });
}

function cycleMode() {
  state.modeIndex = (state.modeIndex + 1) % playModes.length;
  updateModeDisplay();
}

function setListVisibility(visible) {
  state.isListVisible = visible;
  elements.appShell.classList.toggle("list-hidden", !visible && window.innerWidth > 920);
  elements.playlistPanel.classList.toggle("mobile-open", visible && window.innerWidth <= 920);
}

function openVideo() {
  state.wasPlayingBeforeVideo = !elements.audio.paused;
  if (state.wasPlayingBeforeVideo) {
    elements.audio.pause();
    state.isPlaying = false;
    updatePlayState();
  }

  const track = tracks[state.currentIndex];
  elements.mvPlayer.src = track.video;
  elements.mvPlayer.load();
  elements.videoModal.hidden = false;
  elements.mvPlayer.currentTime = 0;
  elements.mvPlayer.play().catch(() => undefined);
}

function closeVideo() {
  elements.mvPlayer.pause();
  elements.videoModal.hidden = true;

  if (state.wasPlayingBeforeVideo) {
    elements.audio.play().then(() => {
      state.isPlaying = true;
      updatePlayState();
    }).catch(() => undefined);
  }

  state.wasPlayingBeforeVideo = false;
}

function handleResize() {
  const wide = window.innerWidth > 920;
  if (wide) {
    elements.playlistPanel.classList.remove("mobile-open");
    elements.appShell.classList.toggle("list-hidden", !state.isListVisible);
  } else {
    elements.appShell.classList.add("list-hidden");
    elements.playlistPanel.classList.toggle("mobile-open", state.isListVisible);
  }
}

elements.playButton.addEventListener("click", togglePlay);
elements.prevButton.addEventListener("click", playPrevious);
elements.nextButton.addEventListener("click", () => playNext({ manual: true }));
elements.modeButton.addEventListener("click", cycleMode);
elements.progressBar.addEventListener("input", (event) => {
  elements.currentTime.textContent = formatTime(Number(event.target.value));
});
elements.progressBar.addEventListener("change", (event) => {
  elements.audio.currentTime = Number(event.target.value);
  updateProgress();
});
elements.volumeBar.addEventListener("input", (event) => {
  const nextVolume = Number(event.target.value) / 100;
  elements.audio.volume = nextVolume;
  state.isMuted = nextVolume === 0;
  elements.audio.muted = state.isMuted;
  updateVolumeState();
});
elements.muteButton.addEventListener("click", () => {
  state.isMuted = !state.isMuted;
  elements.audio.muted = state.isMuted;
  updateVolumeState();
});
elements.toggleListButton.addEventListener("click", () => {
  setListVisibility(!state.isListVisible);
});
elements.openMvButton.addEventListener("click", openVideo);
elements.closeVideoButton.addEventListener("click", closeVideo);
document.querySelectorAll("[data-close-video]").forEach((node) => node.addEventListener("click", closeVideo));

elements.audio.addEventListener("timeupdate", updateProgress);
elements.audio.addEventListener("loadedmetadata", updateProgress);
elements.audio.addEventListener("play", () => {
  state.isPlaying = true;
  updatePlayState();
});
elements.audio.addEventListener("pause", () => {
  if (!elements.videoModal.hidden && state.wasPlayingBeforeVideo) {
    return;
  }
  state.isPlaying = false;
  updatePlayState();
});
elements.audio.addEventListener("ended", () => playNext());
elements.mvPlayer.addEventListener("ended", closeVideo);

document.addEventListener("keydown", (event) => {
  if (event.key === " " && event.target.tagName !== "INPUT") {
    event.preventDefault();
    togglePlay();
  }

  if (event.key === "ArrowRight") {
    elements.audio.currentTime = Math.min((elements.audio.currentTime || 0) + 5, elements.audio.duration || 0);
    updateProgress();
  }

  if (event.key === "ArrowLeft") {
    elements.audio.currentTime = Math.max((elements.audio.currentTime || 0) - 5, 0);
    updateProgress();
  }

  if (event.key === "Escape" && !elements.videoModal.hidden) {
    closeVideo();
  }
});

window.addEventListener("resize", handleResize);

elements.audio.volume = 0.75;
elements.audio.muted = false;
renderPlaylist();
updateModeDisplay();
updateVolumeState();
loadTrack(0, { autoplay: false, resetTime: true });
handleResize();
