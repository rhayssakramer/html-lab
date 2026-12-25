// Script para Aula 7 - Áudio e Vídeo

document.addEventListener('DOMContentLoaded', () => {
    const hero = document.getElementById('btn-hero');
    if (hero) {
        hero.addEventListener('click', () => {
            document.getElementById('toc-section').scrollIntoView({ behavior: 'smooth' });
        });
    }

    window.addEventListener('scroll', () => {
        document.querySelector('.scroll-to-top')?.classList.toggle('visible', window.scrollY > 300);
    });

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            const href = link.getAttribute('href');
            const target = href && href !== '#' ? document.querySelector(href) : null;
            if (target) {
                event.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    setupCopyButtons();
    setupGeneratedAudio();
    setupCanvasVideo();
    setupCompatibility();
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupCopyButtons() {
    document.querySelectorAll('pre > code.code-block').forEach(code => {
        const pre = code.parentElement;
        pre.style.position = 'relative';
        const button = document.createElement('button');
        button.className = 'copy-code-btn';
        button.type = 'button';
        button.title = 'Copiar código';
        button.innerHTML = '<img src="../img/clone.png" alt="Copiar">';
        button.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(code.innerText);
                button.style.opacity = '0.5';
                setTimeout(() => { button.style.opacity = '1'; }, 1500);
            } catch {
                alert('Erro ao copiar o código.');
            }
        });
        pre.append(button);
    });
}

function createWavMelody() {
    const sampleRate = 44100;
    const duration = 3;
    const sampleCount = sampleRate * duration;
    const bytes = 44 + sampleCount * 2;
    const buffer = new ArrayBuffer(bytes);
    const view = new DataView(buffer);
    const notes = [261.63, 329.63, 392, 523.25, 392, 329.63];

    writeAscii(view, 0, 'RIFF');
    view.setUint32(4, bytes - 8, true);
    writeAscii(view, 8, 'WAVE');
    writeAscii(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(view, 36, 'data');
    view.setUint32(40, sampleCount * 2, true);

    for (let i = 0; i < sampleCount; i += 1) {
        const time = i / sampleRate;
        const noteIndex = Math.floor(time / 0.5) % notes.length;
        const local = (time % 0.5) / 0.5;
        const envelope = Math.min(local * 12, 1) * Math.max(0, 1 - local);
        const sample = Math.sin(2 * Math.PI * notes[noteIndex] * time) * 0.28 * envelope;
        view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true);
    }

    return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

function writeAscii(view, offset, text) {
    for (let i = 0; i < text.length; i += 1) {
        view.setUint8(offset + i, text.charCodeAt(i));
    }
}

function setupGeneratedAudio() {
    const simple = document.getElementById('tone-audio');
    const audio = document.getElementById('lab-audio');
    if (!audio) return;

    const url = createWavMelody();
    audio.src = url;
    if (simple) {
        simple.src = url;
        simple.addEventListener('loadedmetadata', () => {
            document.getElementById('audio-status').textContent =
                `WAV pronto: ${formatTime(simple.duration)}.`;
        });
    }

    const play = document.getElementById('audio-play');
    const pause = document.getElementById('audio-pause');
    const restart = document.getElementById('audio-restart');
    const rate = document.getElementById('audio-rate');
    const volume = document.getElementById('audio-volume');
    const volumeOut = document.getElementById('audio-volume-out');
    const state = document.getElementById('audio-state');
    const progress = document.getElementById('audio-progress');

    audio.volume = Number(volume.value) / 100;

    const safePlay = async () => {
        try {
            await audio.play();
        } catch {
            state.textContent = 'bloqueado pelo navegador';
        }
    };

    play.addEventListener('click', safePlay);
    pause.addEventListener('click', () => audio.pause());
    restart.addEventListener('click', async () => {
        audio.currentTime = 0;
        await safePlay();
    });
    rate.addEventListener('change', () => { audio.playbackRate = Number(rate.value); });
    volume.addEventListener('input', () => {
        audio.volume = Number(volume.value) / 100;
        volumeOut.textContent = volume.value;
    });

    const update = () => {
        document.getElementById('audio-time').textContent = formatTime(audio.currentTime);
        document.getElementById('audio-duration').textContent =
            Number.isFinite(audio.duration) ? formatTime(audio.duration) : '--:--';
        progress.value = Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.currentTime / audio.duration
            : 0;
    };

    audio.addEventListener('loadedmetadata', update);
    audio.addEventListener('timeupdate', update);
    audio.addEventListener('playing', () => { state.textContent = 'tocando'; });
    audio.addEventListener('pause', () => { state.textContent = audio.ended ? 'terminou' : 'pausado'; });
    audio.addEventListener('ended', () => { state.textContent = 'terminou'; });
    audio.addEventListener('waiting', () => { state.textContent = 'esperando dados'; });
    audio.addEventListener('error', () => { state.textContent = 'erro'; });
}

function setupCanvasVideo() {
    const examples = [
        ['demo-video', 'demo-canvas', 'video-status'],
        ['lab-video', 'lab-canvas', 'video-events']
    ];

    examples.forEach(([videoId, canvasId, statusId]) => {
        const video = document.getElementById(videoId);
        const canvas = document.getElementById(canvasId);
        const status = document.getElementById(statusId);
        if (!video || !canvas || !status) return;

        if (typeof canvas.captureStream !== 'function') {
            status.textContent = 'captureStream não é suportado neste navegador.';
            return;
        }

        const context = canvas.getContext('2d');
        let frame = 0;

        const draw = () => {
            frame += 1;
            const { width, height } = canvas;
            const time = frame / 60;

            context.fillStyle = '#f5f0e8';
            context.fillRect(0, 0, width, height);
            context.strokeStyle = '#1a1a1a';
            context.lineWidth = 6;
            context.strokeRect(18, 18, width - 36, height - 36);

            context.fillStyle = '#ff6b35';
            context.font = '700 54px Sora, sans-serif';
            context.fillText('HTML5 MÍDIA', 68, 92);

            context.fillStyle = '#4a90a4';
            context.font = '28px Sora, sans-serif';
            context.fillText('Canvas → captureStream → <video>', 68, 136);

            for (let i = 0; i < 9; i += 1) {
                const x = 70 + i * 58;
                const wave = Math.sin(time * 2.5 + i * 0.8);
                const barHeight = 45 + (wave + 1) * 48;
                context.fillStyle = i % 2 ? '#ff6b35' : '#4a90a4';
                context.fillRect(x, 305 - barHeight, 34, barHeight);
            }

            requestAnimationFrame(draw);
        };

        draw();
        video.srcObject = canvas.captureStream(30);
        status.textContent = 'Stream local pronto. Clique em play.';

        if (videoId === 'lab-video') {
            setupVideoControls(video, status);
        } else {
            video.addEventListener('play', () => { status.textContent = 'Reproduzindo o stream local.'; });
            video.addEventListener('pause', () => { status.textContent = 'Stream pausado.'; });
        }
    });
}

function setupVideoControls(video, log) {
    document.getElementById('video-play').addEventListener('click', async () => {
        try {
            await video.play();
        } catch {
            logEvent(log, 'O navegador bloqueou a reprodução');
        }
    });
    document.getElementById('video-pause').addEventListener('click', () => video.pause());
    document.getElementById('video-toggle-mute').addEventListener('click', event => {
        video.muted = !video.muted;
        event.currentTarget.textContent = video.muted ? '🔊 Tirar mudo' : '🔇 Mutar';
    });
    document.getElementById('video-fullscreen').addEventListener('click', async () => {
        if (!video.requestFullscreen) return;
        try {
            await video.requestFullscreen();
        } catch {
            logEvent(log, 'Tela cheia não foi permitida');
        }
    });

    ['play', 'playing', 'pause', 'waiting', 'ended', 'volumechange', 'ratechange', 'error']
        .forEach(type => video.addEventListener(type, () => {
            logEvent(log, `${new Date().toLocaleTimeString('pt-BR')} · ${type}`);
        }));
}

function setupCompatibility() {
    const grid = document.getElementById('support-grid');
    if (!grid) return;

    const audio = document.createElement('audio');
    const video = document.createElement('video');
    const checks = [
        ['Áudio MP3', audio, 'audio/mpeg'],
        ['Áudio Opus (WebM)', audio, 'audio/webm; codecs="opus"'],
        ['Áudio Ogg/Vorbis', audio, 'audio/ogg; codecs="vorbis"'],
        ['Vídeo MP4/H.264', video, 'video/mp4; codecs="avc1.42E01E"'],
        ['Vídeo WebM/VP9', video, 'video/webm; codecs="vp9"'],
        ['Vídeo WebM/AV1', video, 'video/webm; codecs="av01.0.05M.08"']
    ];

    checks.forEach(([name, element, type]) => {
        const answer = element.canPlayType(type);
        const card = document.createElement('div');
        card.className = `support-item ${answer ? 'supported' : 'unsupported'}`;
        card.innerHTML = `<strong>${answer ? '✅' : '❌'} ${name}</strong><span>${answer || 'não suportado'}</span>`;
        grid.append(card);
    });
}

function logEvent(element, text) {
    element.textContent = text;
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '--:--';
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${rest}`;
}