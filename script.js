document.addEventListener('DOMContentLoaded', () => {
    // --- Seleção dos Elementos do DOM ---
    const musicPlayer = document.querySelector('.music-player');
    const audio = document.getElementById('audio-source');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const shuffleBtn = document.getElementById('shuffle-btn');
    const repeatBtn = document.getElementById('repeat-btn');
    const progressBar = document.getElementById('progress-bar');
    const progressContainer = document.querySelector('.progress-container');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const titleEl = document.getElementById('song-title');
    const artistEl = document.getElementById('song-artist');
    const coverEl = document.getElementById('song-cover');
    const volumeSlider = document.getElementById('volume-slider');
    const playlistListEl = document.getElementById('playlist-list');

    // --- NOVO: Elementos para melhorias de conteúdo ---
    const albumEl = document.getElementById('song-album');
    const backgroundEl = document.getElementById('background-blur');
    const genreFiltersEl = document.getElementById('genre-filters');

    // --- Gerenciamento de Estado ---
    const state = {
        playlist: [
            { 
                title: 'Jazz Lounge', 
                artist: 'Lounge Music', 
                album: 'City Nights', 
                year: 2023, 
                genre: 'Jazz',
                src: '/audio/jazz-lounge-elevator-music-332339.mp3', 
                cover: '/images/jazz.jpeg'
            },
            { 
                title: 'Bossa Nova Summer', 
                artist: 'Instrumental Brazil', 
                album: 'Copacabana Dreams', 
                year: 2022, 
                genre: 'Bossa Nova',
                src: '/audio/bossa-nova-summer-instrumental-brazil-7969.mp3', 
                cover: 'images/pop.jpg'
            },
            { 
                title: 'Dance Until Dark', 
                artist: 'Electronic Beat', 
                album: 'Nightfall', 
                year: 2024, 
                genre: 'Eletrônica',
                src: '/audio/dance-until-dark-329026.mp3', 
                cover: 'images/rock.jpg'
            }
        ],
        currentSongIndex: 0, isPlaying: false, isShuffled: false,
        repeatMode: 0, errorCount: 0,
        activeFilter: 'Todos', // NOVO: Filtro de gênero ativo
    };

    // --- Funções ---

    function loadSong(song) {
        titleEl.textContent = song.title;
        artistEl.textContent = song.artist;
        albumEl.textContent = `${song.album} (${song.year})`; // Atualiza metadados
        audio.src = song.src;
        coverEl.src = song.cover;
        backgroundEl.style.backgroundImage = `url(${song.cover})`; // Atualiza fundo dinâmico
        updatePlaylistHighlighting();
    }
    
    // --- NOVO: Lógica de Filtros e Renderização da Playlist ---
    function renderFilters() {
        const genres = ['Todos', ...new Set(state.playlist.map(song => song.genre))];
        genreFiltersEl.innerHTML = '';
        genres.forEach(genre => {
            const button = document.createElement('button');
            button.textContent = genre;
            button.className = state.activeFilter === genre ? 'active' : '';
            button.addEventListener('click', () => {
                state.activeFilter = genre;
                renderFilters();
                renderPlaylist();
            });
            genreFiltersEl.appendChild(button);
        });
    }

    function renderPlaylist() {
        playlistListEl.innerHTML = '';
        const filteredPlaylist = state.playlist.filter(song => 
            state.activeFilter === 'Todos' || song.genre === state.activeFilter
        );

        filteredPlaylist.forEach(song => {
            const originalIndex = state.playlist.indexOf(song);
            const listItem = document.createElement('li');
            listItem.className = 'playlist-item';
            // Usamos o índice original para tocar a música correta
            listItem.dataset.index = originalIndex;
            listItem.textContent = `${song.title} - ${song.artist}`;
            
            listItem.addEventListener('click', (e) => {
                state.currentSongIndex = parseInt(e.currentTarget.dataset.index);
                loadSong(state.playlist[state.currentSongIndex]);
                playSong();
            });
            playlistListEl.appendChild(listItem);
        });
        updatePlaylistHighlighting();
    }
    
    function updatePlaylistHighlighting() {
        const items = document.querySelectorAll('.playlist-item');
        items.forEach(item => {
            const index = parseInt(item.dataset.index);
            item.classList.toggle('active', index === state.currentSongIndex);
        });
    }

    // --- Funções de Controle do Player (play, pause, next, etc.) ---
    function playSong() {
        state.isPlaying = true;
        musicPlayer.classList.add('playing');
        playPauseBtn.querySelector('i.fas').classList.replace('fa-play', 'fa-pause');
        audio.play().then(() => { state.errorCount = 0; })
            .catch(error => { console.error("Erro ao tocar:", error); handleAudioError(); });
    }

    function pauseSong() {
        state.isPlaying = false;
        musicPlayer.classList.remove('playing');
        playPauseBtn.querySelector('i.fas').classList.replace('fa-pause', 'fa-play');
        audio.pause();
    }

    function prevSong() {
        state.currentSongIndex = (state.currentSongIndex - 1 + state.playlist.length) % state.playlist.length;
        loadSong(state.playlist[state.currentSongIndex]);
        playSong();
    }

    function nextSong() {
        if (state.isShuffled) {
            let newIndex;
            do { newIndex = Math.floor(Math.random() * state.playlist.length); }
            while (newIndex === state.currentSongIndex && state.playlist.length > 1);
            state.currentSongIndex = newIndex;
        } else {
            state.currentSongIndex = (state.currentSongIndex + 1) % state.playlist.length;
        }
        loadSong(state.playlist[state.currentSongIndex]);
        playSong();
    }
    
    // --- Funções Utilitárias (progresso, tempo, volume, etc.) ---
    function updateProgress() {
        const { duration, currentTime } = audio;
        if (duration) {
            progressBar.style.width = `${(currentTime / duration) * 100}%`;
            durationEl.textContent = formatTime(duration);
            currentTimeEl.textContent = formatTime(currentTime);
        }
    }

    function setProgress(e) {
        const width = this.clientWidth;
        const clickX = e.offsetX;
        if (audio.duration) { audio.currentTime = (clickX / width) * audio.duration; }
    }
    
    function formatTime(s) {
        const m = Math.floor(s / 60);
        const secs = Math.floor(s % 60);
        return `${m}:${secs < 10 ? '0' : ''}${secs}`;
    }

    function setVolume() { audio.volume = volumeSlider.value; }
    function toggleShuffle() { state.isShuffled = !state.isShuffled; shuffleBtn.classList.toggle('active', state.isShuffled); }

    function toggleRepeat() {
        state.repeatMode = (state.repeatMode + 1) % 3;
        const icon = repeatBtn.querySelector('i.fas');
        icon.classList.toggle('active', state.repeatMode !== 0);
        icon.classList.toggle('fa-redo-alt', state.repeatMode === 2);
        icon.classList.toggle('fa-redo', state.repeatMode !== 2);
    }

    function handleSongEnd() {
        if (state.repeatMode === 2) { audio.currentTime = 0; playSong(); }
        else { nextSong(); }
    }
    
    function handleAudioError() {
        console.error("Falha ao carregar:", audio.src);
        state.errorCount++;
        if (state.errorCount >= state.playlist.length) {
            alert("Erro: Não foi possível carregar os arquivos de áudio.");
            pauseSong();
        } else { nextSong(); }
    }

    // --- Event Listeners ---
    playPauseBtn.addEventListener('click', () => (state.isPlaying ? pauseSong() : playSong()));
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);
    shuffleBtn.addEventListener('click', toggleShuffle);
    repeatBtn.addEventListener('click', toggleRepeat);
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', updateProgress);
    audio.addEventListener('ended', handleSongEnd);
    audio.addEventListener('error', handleAudioError);
    progressContainer.addEventListener('click', setProgress);
    volumeSlider.addEventListener('input', setVolume);
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') return;
        if (e.code === 'Space') { e.preventDefault(); playPauseBtn.click(); }
        else if (e.code === 'ArrowRight') nextSong();
        else if (e.code === 'ArrowLeft') prevSong();
    });

    // --- Inicialização ---
    function init() {
        renderFilters();
        renderPlaylist();
        loadSong(state.playlist[state.currentSongIndex]);
        setVolume();
    }

    init();
});