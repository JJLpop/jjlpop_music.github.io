// 播放器类
class MusicPlayer {
    constructor() {
        // DOM元素
        this.audio = document.getElementById('audio');
        this.playBtn = document.getElementById('play-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.progress = document.getElementById('progress');
        this.currentTitle = document.getElementById('current-title');
        this.currentTimeEl = document.getElementById('current-time');
        this.durationEl = document.getElementById('duration');
        this.playlist = document.getElementById('playlist');
        this.fileInput = document.getElementById('file-input');
        this.volume = document.getElementById('volume');
        this.songsTableBody = document.getElementById('songs-table-body');
        this.playlistCount = document.getElementById('playlist-count');
        this.navItems = document.querySelectorAll('.nav-item');
        this.contentHeader = document.querySelector('.content-header h2');
        this.playlistToggleBtn = document.querySelector('.playlist-toggle-btn');
        this.playlistPanel = document.querySelector('.qq-playlist-panel');
        this.modeBtn = document.querySelector('.mode-btn');
        this.albumCoverImg = document.getElementById('album-cover-img');
        this.artistNameEl = document.querySelector('.artist-name');
        
        // 播放列表数据
        this.songs = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.volumeValue = 80;
        this.currentTab = 'all'; // 'all' 或 'liked'
        this.isPlaylistVisible = true;
        this.playMode = 'sequence'; // 'sequence' 顺序播放, 'loop' 循环播放, 'repeat' 单曲循环
        
        // 初始化事件监听
        this.init();
    }
    
    init() {
        // 播放/暂停按钮点击事件
        this.playBtn.addEventListener('click', () => this.togglePlay());
        
        // 上一曲/下一曲按钮点击事件
        this.prevBtn.addEventListener('click', () => this.prevSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        
        // 音频事件监听
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleSongEnded());
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        
        // 进度条点击事件
        this.progress.addEventListener('input', () => this.setProgress());
        
        // 本地文件选择事件
        this.fileInput.addEventListener('change', (e) => this.loadLocalFiles(e));
        
        // 音量控制事件
        this.volume.addEventListener('input', () => this.setVolume());
        
        // 导航点击事件
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => this.switchTab(e));
        });
        
        // 播放列表切换按钮事件
        this.playlistToggleBtn.addEventListener('click', () => this.togglePlaylist());
        
        // 播放模式切换按钮事件
        this.modeBtn.addEventListener('click', () => this.togglePlayMode());
        
        // 键盘空格键控制播放/暂停
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'Spacebar') {
                e.preventDefault(); // 防止页面滚动
                this.togglePlay();
            }
        });
        
        // 初始化音量
        this.setVolume();
        
        // 初始化播放模式图标
        this.updateModeIcon();
    }
    
    // 处理歌曲结束事件
    handleSongEnded() {
        // 根据不同播放模式处理歌曲结束
        switch (this.playMode) {
            case 'sequence':
                // 顺序播放模式
                if (this.currentIndex === this.songs.length - 1) {
                    // 最后一首歌曲结束，停止播放
                    this.pause();
                    this.currentIndex = 0;
                    this.loadSong(this.songs[this.currentIndex]);
                } else {
                    // 不是最后一首，播放下一首
                    this.nextSong();
                }
                break;
            case 'loop':
                // 循环播放模式，播放下一首（会自动循环）
                this.nextSong();
                break;
            case 'repeat':
                // 单曲循环模式，音频会自动重播，不需要额外处理
                break;
        }
    }
    
    // 切换播放列表显示/隐藏
    togglePlaylist() {
        this.isPlaylistVisible = !this.isPlaylistVisible;
        
        if (this.isPlaylistVisible) {
            this.playlistPanel.style.display = 'flex';
        } else {
            this.playlistPanel.style.display = 'none';
        }
    }
    
    // 切换播放模式
    togglePlayMode() {
        // 切换播放模式顺序：顺序播放 -> 循环播放 -> 单曲循环
        const modes = ['sequence', 'loop', 'repeat'];
        const currentIndex = modes.indexOf(this.playMode);
        const nextIndex = (currentIndex + 1) % modes.length;
        this.playMode = modes[nextIndex];
        
        // 更新模式图标
        this.updateModeIcon();
        
        // 更新音频循环属性（针对单曲循环）
        this.updateAudioLoop();
    }
    
    // 更新播放模式图标
    updateModeIcon() {
        const modeIcon = this.modeBtn.querySelector('i');
        
        switch (this.playMode) {
            case 'sequence':
                modeIcon.className = 'fas fa-list-ol';
                this.modeBtn.title = '顺序播放';
                break;
            case 'loop':
                modeIcon.className = 'fas fa-sync-alt';
                this.modeBtn.title = '循环播放';
                break;
            case 'repeat':
                modeIcon.className = 'fas fa-repeat';
                this.modeBtn.title = '单曲循环';
                break;
        }
    }
    
    // 更新音频循环属性
    updateAudioLoop() {
        this.audio.loop = this.playMode === 'repeat';
    }
    
    // 播放/暂停切换
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    // 播放
    play() {
        if (this.songs.length === 0) {
            alert('请先添加音乐到播放列表');
            return;
        }
        
        this.audio.play();
        this.isPlaying = true;
        this.playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        this.updateActiveSong();
    }
    
    // 暂停
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
    
    // 上一曲
    prevSong() {
        if (this.songs.length === 0) return;
        
        // 处理上一曲逻辑
        if (this.currentIndex === 0) {
            // 如果是第一首歌曲
            if (this.playMode === 'loop') {
                // 循环播放模式：回到最后一首
                this.currentIndex = this.songs.length - 1;
            } else {
                // 顺序播放或单曲循环：保持在第一首
                this.currentIndex = 0;
            }
        } else {
            // 不是第一首歌曲，正常切换到上一首
            this.currentIndex--;
        }
        
        this.loadSong(this.songs[this.currentIndex]);
        this.play();
    }
    
    // 下一曲
    nextSong() {
        if (this.songs.length === 0) return;
        
        // 单曲循环模式下，音频会自动重播，不需要手动切换
        if (this.playMode === 'repeat') {
            return;
        }
        
        // 处理下一曲逻辑
        if (this.currentIndex === this.songs.length - 1) {
            // 如果是最后一首歌曲
            if (this.playMode === 'loop') {
                // 循环播放模式：回到第一首
                this.currentIndex = 0;
                this.loadSong(this.songs[this.currentIndex]);
                this.play();
            } else {
                // 顺序播放模式：停止播放
                this.pause();
                this.currentIndex = 0;
                this.loadSong(this.songs[this.currentIndex]);
            }
        } else {
            // 不是最后一首歌曲，正常切换到下一首
            this.currentIndex++;
            this.loadSong(this.songs[this.currentIndex]);
            this.play();
        }
    }
    
    // 加载歌曲
    loadSong(song) {
        this.audio.src = song.url;
        this.currentTitle.textContent = song.title;
        this.artistNameEl.textContent = song.artist;
        
        // 显示专辑封面（目前使用默认封面，后续可以扩展为从音频文件读取封面或使用自定义封面）
        this.updateAlbumCover(song);
    }
    
    // 更新专辑封面
    updateAlbumCover(song) {
        // 生成基于歌曲标题的哈希值，用于选择不同的默认封面
        const hash = this.hashCode(song.title);
        const coverIndex = Math.abs(hash) % 6;
        
        // 使用不同颜色的背景作为默认封面
        const coverColors = [
            '#1db954', // 绿色
            '#1976d2', // 蓝色
            '#e91e63', // 粉色
            '#ff9800', // 橙色
            '#9c27b0', // 紫色
            '#f44336'  // 红色
        ];
        
        // 设置封面背景颜色
        const coverBg = document.querySelector('.cover-bg');
        coverBg.style.backgroundColor = coverColors[coverIndex];
        
        // 注意：HTML5 Audio API无法直接读取音频文件的封面信息
        // 如果需要实现真实的封面读取，需要使用File API和第三方库解析音频文件
        // 这里使用基于歌曲标题的颜色作为封面
    }
    
    // 生成字符串的哈希值
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash;
    }
    
    // 更新进度条
    updateProgress() {
        const { duration, currentTime } = this.audio;
        const progressPercent = (currentTime / duration) * 100 || 0;
        this.progress.value = progressPercent;
        
        // 更新当前时间显示
        this.currentTimeEl.textContent = this.formatTime(currentTime);
    }
    
    // 设置进度（跳转到指定时间）
    setProgress() {
        const duration = this.audio.duration;
        const seekTime = (this.progress.value / 100) * duration;
        this.audio.currentTime = seekTime;
    }
    
    // 更新总时长
    updateDuration() {
        this.durationEl.textContent = this.formatTime(this.audio.duration);
    }
    
    // 格式化时间（秒 -> mm:ss）
    formatTime(time) {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // 设置音量
    setVolume() {
        this.volumeValue = this.volume.value;
        this.audio.volume = this.volumeValue / 100;
    }
    
    // 切换标签页
    switchTab(e) {
        e.preventDefault();
        
        // 更新导航样式
        this.navItems.forEach(item => item.classList.remove('active'));
        e.target.closest('.nav-item').classList.add('active');
        
        // 切换标签
        const navText = e.target.closest('.nav-item').querySelector('span').textContent;
        if (navText === '我的音乐') {
            this.currentTab = 'all';
            this.contentHeader.textContent = '本地音乐';
        } else if (navText === '我喜欢的音乐') {
            this.currentTab = 'liked';
            this.contentHeader.textContent = '我喜欢的音乐';
        }
        
        // 重新渲染播放列表
        this.renderAllPlaylists();
    }
    
    // 获取音频文件的实际时长
    getAudioDuration(url) {
        return new Promise((resolve) => {
            const tempAudio = new Audio();
            tempAudio.preload = 'metadata';
            tempAudio.src = url;
            
            tempAudio.onloadedmetadata = () => {
                resolve(tempAudio.duration);
                tempAudio.src = ''; // 释放资源
            };
            
            tempAudio.onerror = () => {
                resolve(0);
                tempAudio.src = ''; // 释放资源
            };
        });
    }
    
    // 从文件名中解析歌手和歌曲名
    parseSongInfo(fileName) {
        const baseName = fileName.replace(/\.[^/.]+$/, ''); // 移除文件扩展名
        
        // 尝试从文件名中提取歌手和歌曲名（格式：歌手 - 歌曲名）
        const match = baseName.match(/(.+)\s+-\s+(.+)/);
        if (match && match.length === 3) {
            return {
                artist: match[1].trim(),
                title: match[2].trim()
            };
        }
        
        // 如果没有匹配到，返回默认值
        return {
            artist: '未知歌手',
            title: baseName
        };
    }
    
    // 加载本地音乐文件
    async loadLocalFiles(event) {
        const files = Array.from(event.target.files);
        
        for (const file of files) {
            if (file.type.startsWith('audio/')) {
                const url = URL.createObjectURL(file);
                const duration = await this.getAudioDuration(url);
                const songInfo = this.parseSongInfo(file.name);
                
                const song = {
                    title: songInfo.title,
                    artist: songInfo.artist,
                    album: '本地音乐',
                    url: url,
                    file: file,
                    duration: duration,
                    liked: false
                };
                this.songs.push(song);
            }
        }
        
        this.renderAllPlaylists();
        
        // 如果是第一次添加歌曲，自动播放第一首
        if (this.songs.length === files.length) {
            this.currentIndex = 0;
            this.loadSong(this.songs[this.currentIndex]);
            this.play();
        }
    }
    
    // 渲染所有播放列表（表格和右侧列表）
    renderAllPlaylists() {
        this.renderSongsTable();
        this.renderRightPlaylist();
        this.updatePlaylistCount();
    }
    
    // 获取当前标签页的歌曲列表
    getCurrentSongs() {
        if (this.currentTab === 'liked') {
            return this.songs.filter(song => song.liked);
        }
        return this.songs;
    }
    
    // 切换喜欢状态
    toggleLike(index) {
        const currentSongs = this.getCurrentSongs();
        const originalIndex = this.songs.findIndex(song => song === currentSongs[index]);
        
        if (originalIndex !== -1) {
            this.songs[originalIndex].liked = !this.songs[originalIndex].liked;
            this.renderAllPlaylists();
        }
    }
    
    // 渲染歌曲表格
    renderSongsTable() {
        this.songsTableBody.innerHTML = '';
        
        const currentSongs = this.getCurrentSongs();
        
        currentSongs.forEach((song, index) => {
            const tr = document.createElement('tr');
            const likeIcon = song.liked ? 'fas fa-heart' : 'far fa-heart';
            const likeColor = song.liked ? 'color: #e74c3c;' : '';
            
            tr.innerHTML = `
                <td class="col-index">${index + 1}</td>
                <td class="col-title">${song.title}</td>
                <td class="col-artist">${song.artist}</td>
                <td class="col-album">${song.album}</td>
                <td class="col-duration">${song.duration ? this.formatTime(song.duration) : '00:00'}</td>
                <td class="col-operation">
                    <button class="play-btn-small" data-index="${index}"><i class="fas fa-play"></i></button>
                    <button class="like-btn" data-index="${index}" style="${likeColor}"><i class="${likeIcon}"></i></button>
                    <button class="delete-btn" data-index="${index}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            
            // 添加行点击事件（播放选中歌曲）
            tr.addEventListener('click', (e) => {
                if (!e.target.closest('.delete-btn') && !e.target.closest('.like-btn')) {
                    const originalIndex = this.songs.findIndex(s => s === currentSongs[index]);
                    this.currentIndex = originalIndex;
                    this.loadSong(song);
                    this.play();
                }
            });
            
            // 播放按钮事件
            const playBtnSmall = tr.querySelector('.play-btn-small');
            playBtnSmall.addEventListener('click', (e) => {
                e.stopPropagation();
                const originalIndex = this.songs.findIndex(s => s === currentSongs[index]);
                this.currentIndex = originalIndex;
                this.loadSong(song);
                this.play();
            });
            
            // 喜欢按钮事件
            const likeBtn = tr.querySelector('.like-btn');
            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleLike(index);
            });
            
            // 删除按钮事件
            const deleteBtn = tr.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const originalIndex = this.songs.findIndex(s => s === currentSongs[index]);
                this.removeSong(originalIndex);
            });
            
            this.songsTableBody.appendChild(tr);
        });
        
        this.updateActiveSong();
    }
    
    // 渲染右侧播放列表
    renderRightPlaylist() {
        this.playlist.innerHTML = '';
        
        const currentSongs = this.getCurrentSongs();
        
        currentSongs.forEach((song, index) => {
            const li = document.createElement('li');
            const likeIcon = song.liked ? 'fas fa-heart' : 'far fa-heart';
            const likeColor = song.liked ? 'color: #e74c3c;' : '';
            
            li.innerHTML = `
                <span class="song-name">${song.title}</span>
                <div class="song-actions-small">
                    <button class="like-btn" data-index="${index}" style="${likeColor}"><i class="${likeIcon}"></i></button>
                    <button class="delete-btn" data-index="${index}">×</button>
                </div>
            `;
            
            // 添加点击事件（播放选中歌曲）
            li.addEventListener('click', (e) => {
                if (!e.target.closest('.delete-btn') && !e.target.closest('.like-btn')) {
                    const originalIndex = this.songs.findIndex(s => s === currentSongs[index]);
                    this.currentIndex = originalIndex;
                    this.loadSong(song);
                    this.play();
                }
            });
            
            // 喜欢按钮事件
            const likeBtn = li.querySelector('.like-btn');
            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleLike(index);
            });
            
            // 删除按钮事件
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const originalIndex = this.songs.findIndex(s => s === currentSongs[index]);
                this.removeSong(originalIndex);
            });
            
            this.playlist.appendChild(li);
        });
        
        this.updateActiveSong();
    }
    
    // 更新播放列表计数
    updatePlaylistCount() {
        const currentSongs = this.getCurrentSongs();
        this.playlistCount.textContent = currentSongs.length;
    }
    
    // 更新当前播放歌曲的样式
    updateActiveSong() {
        // 移除表格中所有active类
        document.querySelectorAll('.songs-table tbody tr').forEach(tr => {
            tr.classList.remove('active');
        });
        
        // 移除右侧列表中所有active类
        document.querySelectorAll('.qq-playlist li').forEach(li => {
            li.classList.remove('active');
        });
        
        // 为当前播放歌曲添加active类
        if (this.songs.length > 0) {
            // 表格
            const currentTr = this.songsTableBody.children[this.currentIndex];
            if (currentTr) {
                currentTr.classList.add('active');
            }
            
            // 右侧列表
            const currentLi = this.playlist.children[this.currentIndex];
            if (currentLi) {
                currentLi.classList.add('active');
            }
        }
    }
    
    // 移除歌曲
    removeSong(index) {
        // 如果移除的是当前播放的歌曲
        if (index === this.currentIndex) {
            // 如果不是最后一首，播放下一首
            if (index < this.songs.length - 1) {
                this.nextSong();
            } 
            // 如果是最后一首且不是唯一一首
            else if (this.songs.length > 1) {
                this.currentIndex = index - 1;
                this.loadSong(this.songs[this.currentIndex]);
                this.play();
            }
            // 如果是唯一一首
            else {
                this.audio.pause();
                this.audio.src = '';
                this.currentTitle.textContent = '未选择音乐';
                this.currentTimeEl.textContent = '00:00';
                this.durationEl.textContent = '00:00';
                this.progress.value = 0;
                this.isPlaying = false;
                this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
            }
        }
        // 如果移除的是当前播放歌曲之前的歌曲，调整索引
        else if (index < this.currentIndex) {
            this.currentIndex--;
        }
        
        // 移除歌曲并更新播放列表
        this.songs.splice(index, 1);
        this.renderAllPlaylists();
    }
    
    // 添加示例歌曲（可选）
    addSampleSongs() {
        // 这里可以添加一些示例歌曲的URL
        // 注意：实际使用时需要替换为有效的音频URL
        const sampleSongs = [
            {
                title: '示例歌曲1',
                artist: '示例歌手1',
                album: '示例专辑1',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
            },
            {
                title: '示例歌曲2',
                artist: '示例歌手2',
                album: '示例专辑2',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
            },
            {
                title: '示例歌曲3',
                artist: '示例歌手3',
                album: '示例专辑3',
                url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
            }
        ];
        
        this.songs = [...this.songs, ...sampleSongs];
        this.renderAllPlaylists();
    }
}

// 初始化播放器
document.addEventListener('DOMContentLoaded', () => {
    const player = new MusicPlayer();
    
    // 添加示例歌曲（可选，取消注释即可使用）
    // player.addSampleSongs();
});