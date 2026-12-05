const tracks = [
  { title: 'After Hours', artist: 'Stillwave Studio', file: 'after-hours.wav', duration: 36, color: 'violet' },
  { title: 'Paper Lanterns', artist: 'Stillwave Studio', file: 'paper-lanterns.wav', duration: 32, color: 'amber' },
  { title: 'Blue Current', artist: 'Stillwave Studio', file: 'blue-current.wav', duration: 40, color: 'teal' }
];

const audio = document.querySelector('#audio');
const title = document.querySelector('#title');
const artist = document.querySelector('#artist');
const art = document.querySelector('#art');
const state = document.querySelector('#state');
const play = document.querySelector('#play');
const seek = document.querySelector('#seek');
const elapsed = document.querySelector('#elapsed');
const duration = document.querySelector('#duration');
const volume = document.querySelector('#volume');
const volumeValue = document.querySelector('#volume-value');
const mute = document.querySelector('#mute');
const autoplay = document.querySelector('#autoplay');
const playlist = document.querySelector('#playlist');
const message = document.querySelector('#message');
let current = 0;
let playRequest = 0;

function formatTime(seconds) {
  const whole = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

const trackButtons = tracks.map((track, index) => {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'track';
  button.innerHTML = `<span class="swatch ${track.color}" aria-hidden="true"></span>
    <span><span class="track-name">${track.title}</span><span class="track-artist">${track.artist}</span></span>
    <span class="track-length">${formatTime(track.duration)}</span>`;
  button.addEventListener('click', () => {
    if (index !== current) loadTrack(index, true);
    else if (audio.paused || audio.ended) startPlayback();
  });
  item.append(button);
  playlist.append(item);
  return button;
});
document.querySelector('#count').textContent = `${tracks.length} tracks · Original instrumentals`;

function updatePlayback() {
  const playing = !audio.paused && !audio.ended;
  play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  play.firstElementChild.textContent = playing ? '❚❚' : '▶';
  art.classList.toggle('playing', playing);
  state.textContent = playing ? 'Playing' : audio.ended ? 'Finished' : audio.currentTime > 0 ? 'Paused' : 'Ready';
}

async function startPlayback() {
  const request = ++playRequest;
  message.textContent = '';
  try {
    if (audio.ended) audio.currentTime = 0;
    await audio.play();
  } catch (error) {
    if (request === playRequest && error.name !== 'AbortError') {
      message.textContent = 'Playback could not start. Press Play to retry.';
    }
  }
}

function loadTrack(index, shouldPlay = false) {
  ++playRequest;
  current = (index + tracks.length) % tracks.length;
  const track = tracks[current];
  audio.src = `audio/${track.file}`;
  title.textContent = track.title;
  artist.textContent = track.artist;
  art.className = `art ${track.color}`;
  message.textContent = '';
  seek.disabled = true;
  seek.value = '0';
  elapsed.textContent = '0:00';
  duration.textContent = formatTime(track.duration);
  trackButtons.forEach((button, position) => {
    if (position === current) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
  updatePlayback();
  if (shouldPlay) startPlayback();
}

function updatePosition() {
  seek.value = audio.currentTime;
  elapsed.textContent = formatTime(audio.currentTime);
  seek.setAttribute('aria-valuetext', `${elapsed.textContent} of ${duration.textContent}`);
}

audio.addEventListener('loadedmetadata', () => {
  if (!Number.isFinite(audio.duration)) return;
  seek.max = audio.duration;
  duration.textContent = formatTime(audio.duration);
  seek.disabled = false;
  updatePosition();
});
audio.addEventListener('timeupdate', updatePosition);
audio.addEventListener('play', updatePlayback);
audio.addEventListener('pause', updatePlayback);
audio.addEventListener('ended', () => {
  updatePlayback();
  if (autoplay.checked && current < tracks.length - 1) loadTrack(current + 1, true);
});
audio.addEventListener('error', () => {
  seek.disabled = true;
  updatePlayback();
  message.textContent = 'This track could not be loaded. Check that the audio folder was extracted.';
});

play.addEventListener('click', () => {
  if (audio.paused || audio.ended) startPlayback();
  else {
    ++playRequest;
    audio.pause();
  }
});
document.querySelector('#previous').addEventListener('click', () => loadTrack(current - 1, !audio.paused && !audio.ended));
document.querySelector('#next').addEventListener('click', () => loadTrack(current + 1, !audio.paused && !audio.ended));
seek.addEventListener('input', () => {
  if (!seek.disabled) audio.currentTime = Number(seek.value);
  updatePosition();
});

function updateVolume() {
  volume.value = audio.volume;
  volumeValue.textContent = audio.muted ? '0%' : `${Math.round(audio.volume * 100)}%`;
  mute.setAttribute('aria-pressed', String(audio.muted));
  mute.textContent = audio.muted ? 'Unmute' : 'Mute';
}
audio.volume = Number(volume.value);
updateVolume();
audio.addEventListener('volumechange', updateVolume);
volume.addEventListener('input', () => {
  audio.volume = Number(volume.value);
  audio.muted = false;
  updateVolume();
});
mute.addEventListener('click', () => {
  audio.muted = !audio.muted;
  updateVolume();
});

loadTrack(0);
