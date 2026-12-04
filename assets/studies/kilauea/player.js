(() => {
  const edit = window.FILM_EDIT;
  const byId = id => document.getElementById(id);
  const root = byId('screening');
  const frame = byId('frame');
  const still = byId('still');
  const portraitImage = byId('still-picture').querySelector('source');
  const playButton = byId('play');
  const range = byId('seek');
  const shotButton = byId('shots');
  const creditsButton = byId('credits');
  const audioButton = byId('sound');
  const clock = byId('clock');
  const notice = byId('notice');
  const narrow = matchMedia('(max-width:699px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let video = byId('film');
  let position = 0;
  let shotIndex = -1;
  let usingStills = reduced.matches;
  let wantsPlayback = !usingStills;
  let ended = false;
  let failed = false;
  let pendingSeek = null;
  let playAttempt = 0;
  let animation = 0;

  if (window.parent !== window) {
    document.documentElement.dataset.embedded = '';
    let previousHeight = 0;
    const announceHeight = (force = false) => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      if (!force && height === previousHeight) return;
      previousHeight = height;
      window.parent.postMessage({type:'lavi-film-layout',height}, '*');
    };
    new ResizeObserver(() => announceHeight()).observe(root);
    window.addEventListener('load', () => announceHeight(true));
    window.addEventListener('message', event => {
      if (event.source === window.parent && event.data?.type === 'lavi-film-measure') announceHeight(true);
    });
    announceHeight();
  }

  if (!edit || !edit.shots || !edit.shots.length) {
    notice.textContent = 'Film files are unavailable.';
    notice.hidden = false;
    document.querySelector('.dock').hidden = true;
    return;
  }

  const shots = edit.shots;
  const duration = edit.duration;
  const clamp = t => Math.max(0, Math.min(duration, Number(t) || 0));
  const stamp = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const shotAt = t => {
    let index = shots.length - 1;
    while (index > 0 && t + 0.0001 < shots[index].start) index--;
    return index;
  };

  function setPosition(t) {
    position = clamp(t);
    range.value = String(position);
    range.style.setProperty('--fill', position / duration * 100 + '%');
    clock.textContent = stamp(position) + ' / ' + stamp(duration);
    range.setAttribute('aria-valuetext', stamp(position) + ' of ' + stamp(duration));
    const next = shotAt(position);
    if (next === shotIndex) return;
    shotIndex = next;
    const shot = shots[next];
    frame.dataset.shot = shot.id;
    still.src = shot.wideStill;
    portraitImage.srcset = shot.portraitStill;
    still.alt = shot.alt;
    byId('shot-description').textContent = shot.alt;
    Array.from(byId('contact').children).forEach((item,index) => {
      if (index === next) item.setAttribute('aria-current','true');
      else item.removeAttribute('aria-current');
    });
  }

  function setTransport() {
    const playing = wantsPlayback && !failed && !ended;
    const label = failed ? 'Retry' : ended ? 'Replay' : playing ? 'Pause' : 'Play';
    playButton.dataset.state = playing ? 'playing' : ended ? 'ended' : 'paused';
    playButton.querySelector('.transport-word').textContent = label;
    playButton.setAttribute('aria-label', label + ' film');
    audioButton.textContent = video.muted ? 'Sound off' : 'Sound on';
    audioButton.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Turn sound off');
    audioButton.setAttribute('aria-pressed', String(!video.muted));
  }

  function showFrameWhenReady() {
    if (!usingStills && !failed && pendingSeek === null && !video.seeking && video.readyState >= 2) {
      frame.setAttribute('data-moving','');
    }
  }

  function renderClock() {
    cancelAnimationFrame(animation);
    if (!video.paused && !video.ended && !usingStills && pendingSeek === null) {
      setPosition(video.currentTime);
      animation = requestAnimationFrame(renderClock);
    }
  }

  function hold() {
    ++playAttempt;
    wantsPlayback = false;
    video.pause();
    cancelAnimationFrame(animation);
    setTransport();
  }

  function startPlayback(retryInterrupted = true) {
    const requestedVideo = video;
    const attempt = ++playAttempt;
    wantsPlayback = true;
    setTransport();
    requestedVideo.play().catch(error => {
      if (video !== requestedVideo || playAttempt !== attempt || !wantsPlayback) return;
      if (error.name === 'AbortError' && retryInterrupted) {
        const resume = () => {
          if (video === requestedVideo && playAttempt === attempt && wantsPlayback) startPlayback(false);
        };
        if (requestedVideo.readyState >= 2) requestAnimationFrame(resume);
        else requestedVideo.addEventListener('loadeddata', resume, {once:true});
        return;
      }
      wantsPlayback = false;
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
        failed = true;
        frame.removeAttribute('data-moving');
        notice.textContent = 'Playback is unavailable. You can still view the shots.';
        notice.hidden = false;
      }
      setTransport();
    });
  }

  function loadCut(shouldPlay) {
    const previous = video;
    const next = previous.cloneNode(false);
    next.removeAttribute('src');
    next.removeAttribute('poster');
    next.muted = previous.muted;
    next.defaultMuted = true;
    next.playsInline = true;
    next.preload = 'auto';
    previous.pause();
    video = next;
    previous.replaceWith(next);
    // Releasing the old decoder matters on memory-limited phones during rotation.
    previous.removeAttribute('src');
    previous.load();
    failed = false;
    notice.hidden = true;
    wantsPlayback = shouldPlay;
    pendingSeek = position;
    frame.removeAttribute('data-moving');
    const on = (name, callback) => next.addEventListener(name, () => {
      if (video === next) callback();
    });
    function applyPending() {
      if (pendingSeek === null || !next.readyState) return;
      const t = Math.min(pendingSeek, Number.isFinite(next.duration) ? next.duration : duration);
      pendingSeek = null;
      if (Math.abs(next.currentTime - t) > .008) next.currentTime = t;
    }
    on('loadedmetadata', applyPending);
    on('loadeddata', () => { applyPending(); showFrameWhenReady(); });
    on('seeked', () => { showFrameWhenReady(); renderClock(); });
    on('playing', () => { showFrameWhenReady(); renderClock(); });
    on('pause', () => {
      if (!next.paused || next.ended || !wantsPlayback || next.readyState === 0) return;
      wantsPlayback = false;
      cancelAnimationFrame(animation);
      setTransport();
    });
    on('timeupdate', () => {
      if (pendingSeek === null && !usingStills && !next.seeking) setPosition(next.currentTime);
    });
    on('ended', () => {
      ended = true;
      wantsPlayback = false;
      setPosition(duration);
      setTransport();
    });
    on('error', () => {
      failed = true;
      wantsPlayback = false;
      pendingSeek = null;
      frame.removeAttribute('data-moving');
      notice.textContent = 'Playback is unavailable. You can still view the shots.';
      notice.hidden = false;
      setTransport();
    });
    next.src = narrow.matches ? 'media/portrait.mp4' : 'media/wide.mp4';
    next.load();
    if (shouldPlay) startPlayback();
    else setTransport();
  }

  function seek(t) {
    const target = clamp(t);
    ended = target >= duration;
    setPosition(target);
    if (!usingStills && !failed) {
      if (video.readyState >= 1) {
        pendingSeek = null;
        video.currentTime = Math.min(target, video.duration);
      } else {
        pendingSeek = target;
      }
    }
    setTransport();
  }

  shots.forEach(shot => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shot';
    button.dataset.id = shot.id;
    const thumbnail = new Image();
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    thumbnail.src = shot.wideStill;
    button.append(thumbnail, document.createTextNode(shot.label));
    button.addEventListener('click', () => {
      hold();
      seek(shot.start + .01);
    });
    byId('contact').append(button);
  });

  playButton.addEventListener('click', () => {
    if (wantsPlayback) { hold(); return; }
    if (ended) seek(0);
    if (usingStills || failed || !video.hasAttribute('src')) {
      usingStills = false;
      loadCut(true);
    } else {
      startPlayback();
    }
  });
  range.max = String(duration);
  range.addEventListener('input', () => {
    hold();
    seek(range.value);
  });
  audioButton.hidden = !edit.hasAudio;
  audioButton.addEventListener('click', () => {
    video.muted = !video.muted;
    setTransport();
  });

  const disclosures = [[shotButton,byId('shot-panel')],[creditsButton,byId('credit-panel')]];
  function disclose(which) {
    for (const [button,panel] of disclosures) {
      panel.hidden = button !== which;
      button.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) {
        // Allow an embedding gallery to apply its new height before revealing the strip.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (!panel.hidden) panel.scrollIntoView({block:'nearest',behavior:'instant'});
        }));
      }
    }
  }
  for (const [button,panel] of disclosures) {
    button.addEventListener('click', () => { disclose(panel.hidden ? button : null); });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const open = disclosures.find(([,panel]) => !panel.hidden);
      if (open) {
        disclose(null);
        open[0].focus({preventScroll:true});
      }
    }
  });

  narrow.addEventListener('change', () => {
    if (usingStills) return;
    if (video.readyState && !video.seeking && pendingSeek === null) setPosition(video.currentTime);
    loadCut(wantsPlayback && !ended);
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      hold();
      usingStills = true;
      frame.removeAttribute('data-moving');
    }
  });

  setPosition(0);
  setTransport();
  if (!usingStills) loadCut(true);
})();
