/**
 * 音乐在线播放器 - 主逻辑
 */

// ===== 歌曲数据 =====
var playlist = [
    { title: '晴天', artist: '周杰伦', cover: 'img/record0.jpg', src: 'mp3/music0.mp3', mv: 'mp4/video0.mp4' },
    { title: '夜曲', artist: '周杰伦', cover: 'img/record1.jpg', src: 'mp3/music1.mp3', mv: 'mp4/video1.mp4' },
    { title: '稻香', artist: '周杰伦', cover: 'img/record2.jpg', src: 'mp3/music2.mp3', mv: 'mp4/video2.mp4' },
    { title: '七里香', artist: '周杰伦', cover: 'img/record3.jpg', src: 'mp3/music3.mp3', mv: 'mp4/video3.mp4' }
];

// ===== 播放模式 =====
var PLAY_MODE = { SEQUENTIAL: 0, LOOP: 1, SHUFFLE: 2 };
var modeIcons = ['img/mode1.png', 'img/mode2.png', 'img/mode3.png'];
var modeNames = ['顺序播放', '单曲循环', '随机播放'];
var bgImages = ['img/bg0.png', 'img/bg1.png', 'img/bg2.png', 'img/bg3.png'];

// ===== 状态 =====
var currentIndex = 0;
var playMode = PLAY_MODE.SEQUENTIAL;
var isMuted = false;
var lastVolume = 0.7;

// ===== DOM元素 =====
var audio = document.getElementById('audio');
var playBtn = document.getElementById('playBtn');
var playIcon = document.getElementById('playIcon');
var prevBtn = document.getElementById('prevBtn');
var nextBtn = document.getElementById('nextBtn');
var modeBtn = document.getElementById('modeBtn');
var modeIcon = document.getElementById('modeIcon');
var listBtn = document.getElementById('listBtn');
var muteBtn = document.getElementById('muteBtn');
var volumeIcon = document.getElementById('volumeIcon');
var progressBar = document.getElementById('progressBar');
var progressFill = document.getElementById('progressFill');
var progressThumb = document.getElementById('progressThumb');
var volumeBar = document.getElementById('volumeBar');
var volumeFill = document.getElementById('volumeFill');
var volumeThumb = document.getElementById('volumeThumb');
var currentTimeEl = document.getElementById('currentTime');
var totalTimeEl = document.getElementById('totalTime');
var songTitle = document.getElementById('songTitle');
var songArtist = document.getElementById('songArtist');
var coverImg = document.getElementById('coverImg');
var disc = document.getElementById('disc');
var bgImage = document.getElementById('bgImage');
var playlistPanel = document.getElementById('playlistPanel');
var playlistEl = document.getElementById('playlist');
var playlistClose = document.getElementById('playlistClose');
var playlistCount = document.getElementById('playlistCount');
var mvModal = document.getElementById('mvModal');
var mvVideo = document.getElementById('mvVideo');
var mvClose = document.getElementById('mvClose');
var mvBtn = document.getElementById('mvBtn');
var toast = document.getElementById('toast');

// ===== 初始化 =====
function init() {
    audio.volume = lastVolume;
    updateVolumeUI();
    loadSong(currentIndex);
    renderPlaylist();
    bindEvents();
}

// ===== 加载歌曲 =====
function loadSong(index) {
    var song = playlist[index];
    audio.src = song.src;
    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    coverImg.src = song.cover;
    bgImage.style.backgroundImage = 'url(' + bgImages[index] + ')';
    document.title = song.title + ' - ' + song.artist;
    updatePlaylistActive();
    resetProgress();
}

// ===== 播放/暂停 =====
function togglePlay() {
    if (audio.paused) {
        audio.play();
        setPlayingState(true);
    } else {
        audio.pause();
        setPlayingState(false);
    }
}

function setPlayingState(playing) {
    if (playing) {
        playIcon.src = 'img/暂停.png';
        disc.classList.add('playing');
    } else {
        playIcon.src = 'img/继续播放.png';
        disc.classList.remove('playing');
    }
}

// ===== 上一首/下一首 =====
function prevSong() {
    currentIndex = getPrevIndex();
    loadSong(currentIndex);
    audio.play();
    setPlayingState(true);
}

function nextSong() {
    currentIndex = getNextIndex();
    loadSong(currentIndex);
    audio.play();
    setPlayingState(true);
}

function getPrevIndex() {
    if (playMode === PLAY_MODE.SHUFFLE) {
        return Math.floor(Math.random() * playlist.length);
    }
    return (currentIndex - 1 + playlist.length) % playlist.length;
}

function getNextIndex() {
    if (playMode === PLAY_MODE.SHUFFLE) {
        var next;
        do {
            next = Math.floor(Math.random() * playlist.length);
        } while (next === currentIndex && playlist.length > 1);
        return next;
    }
    return (currentIndex + 1) % playlist.length;
}

// ===== 播放模式切换 =====
function toggleMode() {
    playMode = (playMode + 1) % 3;
    modeIcon.src = modeIcons[playMode];
    showToast(modeNames[playMode]);
}

// ===== 进度条 =====
function updateProgress() {
    var percent = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    progressFill.style.width = percent + '%';
    progressThumb.style.left = percent + '%';
    currentTimeEl.textContent = transTime(audio.currentTime);
}

function setProgress(e) {
    var rect = progressBar.getBoundingClientRect();
    var percent = (e.clientX - rect.left) / rect.width;
    percent = Math.max(0, Math.min(1, percent));
    if (audio.duration) {
        audio.currentTime = percent * audio.duration;
    }
}

function resetProgress() {
    progressFill.style.width = '0';
    progressThumb.style.left = '0';
    currentTimeEl.textContent = '00:00';
    totalTimeEl.textContent = '00:00';
}

// ===== 音量控制 =====
function setVolume(e) {
    var rect = volumeBar.getBoundingClientRect();
    var percent = (e.clientX - rect.left) / rect.width;
    percent = Math.max(0, Math.min(1, percent));
    audio.volume = percent;
    lastVolume = percent;
    updateVolumeUI();
    isMuted = false;
    updateVolumeIcon();
}

function toggleMute() {
    if (isMuted) {
        audio.volume = lastVolume || 0.7;
        isMuted = false;
    } else {
        lastVolume = audio.volume;
        audio.volume = 0;
        isMuted = true;
    }
    updateVolumeUI();
    updateVolumeIcon();
}

function updateVolumeUI() {
    var percent = audio.volume * 100;
    volumeFill.style.width = percent + '%';
    volumeThumb.style.left = percent + '%';
}

function updateVolumeIcon() {
    volumeIcon.src = isMuted || audio.volume === 0 ? 'img/静音.png' : 'img/音量.png';
}

// ===== 播放列表 =====
function renderPlaylist() {
    playlistEl.innerHTML = '';
    playlist.forEach(function (song, i) {
        var li = document.createElement('li');
        li.setAttribute('data-index', i);
        li.innerHTML =
            '<span class="pl-index">' + (i + 1) + '</span>' +
            '<img class="pl-thumb" src="' + song.cover + '" alt="">' +
            '<div class="pl-info">' +
                '<div class="pl-title">' + song.title + '</div>' +
                '<div class="pl-artist">' + song.artist + '</div>' +
            '</div>' +
            '<span class="pl-playing-icon">♪</span>';
        li.addEventListener('click', function () {
            var idx = parseInt(this.getAttribute('data-index'));
            if (idx !== currentIndex) {
                currentIndex = idx;
                loadSong(currentIndex);
                audio.play();
                setPlayingState(true);
            } else {
                togglePlay();
            }
        });
        playlistEl.appendChild(li);
    });
    playlistCount.textContent = '共' + playlist.length + '首';
    updatePlaylistActive();
}

function updatePlaylistActive() {
    var items = playlistEl.querySelectorAll('li');
    items.forEach(function (li, i) {
        if (i === currentIndex) {
            li.classList.add('active');
        } else {
            li.classList.remove('active');
        }
    });
}

function togglePlaylist() {
    playlistPanel.classList.toggle('show');
}

// ===== MV =====
function openMV() {
    var song = playlist[currentIndex];
    mvVideo.querySelector('source').src = song.mv;
    mvVideo.load();
    mvModal.classList.add('show');
    audio.pause();
    setPlayingState(false);
    mvVideo.play();
}

function closeMV() {
    mvVideo.pause();
    mvModal.classList.remove('show');
}

// ===== Toast =====
var toastTimer;
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove('show');
    }, 1500);
}

// ===== 事件绑定 =====
function bindEvents() {
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);
    modeBtn.addEventListener('click', toggleMode);
    listBtn.addEventListener('click', togglePlaylist);
    playlistClose.addEventListener('click', togglePlaylist);
    muteBtn.addEventListener('click', toggleMute);
    mvBtn.addEventListener('click', openMV);
    mvClose.addEventListener('click', closeMV);

    // 进度条拖拽
    var isDraggingProgress = false;
    progressBar.addEventListener('mousedown', function (e) {
        isDraggingProgress = true;
        setProgress(e);
    });
    document.addEventListener('mousemove', function (e) {
        if (isDraggingProgress) setProgress(e);
    });
    document.addEventListener('mouseup', function () {
        isDraggingProgress = false;
    });

    // 音量条拖拽
    var isDraggingVolume = false;
    volumeBar.addEventListener('mousedown', function (e) {
        isDraggingVolume = true;
        setVolume(e);
    });
    document.addEventListener('mousemove', function (e) {
        if (isDraggingVolume) setVolume(e);
    });
    document.addEventListener('mouseup', function () {
        isDraggingVolume = false;
    });

    // 音频事件
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', function () {
        totalTimeEl.textContent = transTime(audio.duration);
    });
    audio.addEventListener('ended', function () {
        if (playMode === PLAY_MODE.LOOP) {
            audio.currentTime = 0;
            audio.play();
        } else {
            nextSong();
        }
    });
    audio.addEventListener('play', function () {
        setPlayingState(true);
    });
    audio.addEventListener('pause', function () {
        setPlayingState(false);
    });

    // MV弹窗关闭(点击遮罩)
    mvModal.querySelector('.mv-overlay').addEventListener('click', closeMV);

    // MV播放结束
    mvVideo.addEventListener('ended', function () {
        closeMV();
    });

    // ESC关闭
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (mvModal.classList.contains('show')) {
                closeMV();
            } else if (playlistPanel.classList.contains('show')) {
                togglePlaylist();
            }
        }
        if (e.key === ' ' || e.code === 'Space') {
            e.preventDefault();
            togglePlay();
        }
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            audio.currentTime = Math.max(0, audio.currentTime - 5);
        }
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
        }
    });
}

// ===== 时间格式化(来自素材代码) =====
function transTime(value) {
    var time = '';
    var h = parseInt(value / 3600);
    value %= 3600;
    var m = parseInt(value / 60);
    var s = parseInt(value % 60);
    if (h > 0) {
        time = formatTime(h + ':' + m + ':' + s);
    } else {
        time = formatTime(m + ':' + s);
    }
    return time;
}

function formatTime(value) {
    var time = '';
    var s = value.split(':');
    var i = 0;
    for (; i < s.length - 1; i++) {
        time += s[i].length == 1 ? '0' + s[i] : s[i];
        time += ':';
    }
    time += s[i].length == 1 ? '0' + s[i] : s[i];
    return time;
}

// ===== 启动 =====
init();
