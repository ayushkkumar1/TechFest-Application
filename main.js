import { ThreeScene } from './src/three-scene.js';
import { setupAnimations } from './src/animations.js';
import { audio } from './src/audio.js';
import { TRACKS, EVENTS, TIMELINE } from './src/data.js';

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Initialize the 3D Interactive WebGL Environment
  const threeScene = new ThreeScene('webgl-canvas');
  
  // 2. Initialize ScrollTrigger Animations
  setupAnimations(threeScene);
  
  // 3. Custom Cursor Follower logic
  const cursorOuter = document.getElementById('custom-cursor');
  const cursorDot = document.getElementById('custom-cursor-dot');
  
  let mouseX = 0, mouseY = 0; // target position
  let outerX = 0, outerY = 0; // current interpolated position
  
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Instantly move the small center dot
    if (cursorDot) {
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }
  });
  
  // Interpolated tracking loop for the outer cursor ring (creates smooth follow lag)
  function updateCursor() {
    outerX += (mouseX - outerX) * 0.15;
    outerY += (mouseY - outerY) * 0.15;
    
    if (cursorOuter) {
      cursorOuter.style.left = `${outerX}px`;
      cursorOuter.style.top = `${outerY}px`;
    }
    requestAnimationFrame(updateCursor);
  }
  updateCursor();
  
  // Apply hover classes to custom cursor for interactable DOM elements
  const addCursorHover = () => cursorOuter?.classList.add('hover');
  const removeCursorHover = () => cursorOuter?.classList.remove('hover');
  
  const setupCursorHoverListeners = () => {
    const targets = document.querySelectorAll('a, button, input, select, textarea, .track-card, .event-row, [role="button"]');
    targets.forEach(el => {
      // Avoid duplicate event attachments
      el.removeEventListener('mouseenter', addCursorHover);
      el.removeEventListener('mouseleave', removeCursorHover);
      el.removeEventListener('mouseenter', playHoverSound);
      el.removeEventListener('click', playClickSound);
      
      el.addEventListener('mouseenter', addCursorHover);
      el.addEventListener('mouseleave', removeCursorHover);
      el.addEventListener('mouseenter', playHoverSound);
      el.addEventListener('click', playClickSound);
    });
  };
  
  // Sound triggers
  function playHoverSound() {
    audio.playUIHover();
  }
  
  function playClickSound() {
    audio.playUIClick();
  }
  
  // 4. Populate Track Hover Details in the sidebar widget
  const trackCards = document.querySelectorAll('.track-card');
  const trackInfoPanel = document.getElementById('active-track-info');
  const trackInfoTitle = document.getElementById('track-info-title');
  const trackInfoDesc = document.getElementById('track-info-desc');
  
  trackCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      const trackId = card.getAttribute('data-track');
      const trackData = TRACKS.find(t => t.id === trackId);
      
      if (trackData && trackInfoPanel && trackInfoTitle && trackInfoDesc) {
        trackInfoTitle.textContent = trackData.title;
        trackInfoDesc.textContent = trackData.description;
        trackInfoPanel.style.borderLeftColor = trackData.color;
        // set accent dot color dynamically
        const dot = trackInfoPanel.querySelector('.accent-dot');
        if (dot) {
          dot.style.backgroundColor = trackData.color;
          dot.style.boxShadow = `0 0 8px ${trackData.color}`;
        }
        trackInfoPanel.style.display = 'block';
      }
    });
    
    card.addEventListener('mouseleave', () => {
      if (trackInfoPanel) {
        trackInfoPanel.style.display = 'none';
      }
    });
  });
  
  // 5. Populate active challenges list and detailed interactive display
  const eventsListContainer = document.getElementById('events-list-container');
  const eventDetailInner = document.getElementById('event-detail-content');
  const detailGlowLayer = document.getElementById('detail-glow-layer');
  
  function renderEvents() {
    if (!eventsListContainer) return;
    eventsListContainer.innerHTML = '';
    
    EVENTS.forEach((evt) => {
      const track = TRACKS.find(t => t.id === evt.trackId);
      const row = document.createElement('div');
      row.className = 'event-row';
      row.setAttribute('data-id', evt.id);
      row.style.setProperty('--accent-color', track?.color || '#00f0ff');
      
      row.innerHTML = `
        <div class="event-info-main">
          <span class="event-cat" style="color: ${track?.color}">${track?.title}</span>
          <h3>${evt.title}</h3>
        </div>
        <div class="event-action-panel">
          <span class="event-date">${evt.date}</span>
          <div class="row-accent"></div>
        </div>
      `;
      
      row.addEventListener('click', () => {
        selectEvent(evt.id);
      });
      
      eventsListContainer.appendChild(row);
    });
  }
  
  function selectEvent(eventId) {
    const evt = EVENTS.find(e => e.id === eventId);
    if (!evt) return;
    
    // Set active class on list rows
    document.querySelectorAll('.event-row').forEach(row => {
      if (row.getAttribute('data-id') === eventId) {
        row.classList.add('active');
      } else {
        row.classList.remove('active');
      }
    });
    
    const track = TRACKS.find(t => t.id === evt.trackId);
    const color = track?.color || '#00f0ff';
    
    if (eventDetailInner) {
      eventDetailInner.innerHTML = `
        <div class="detail-content" style="--accent-color: ${color}">
          <div class="detail-cat-badge">${track?.title}</div>
          <h2>${evt.title}</h2>
          <p class="detail-tagline">${evt.tagline}</p>
          <p class="detail-desc">${evt.description}</p>
          
          <div class="detail-stats">
            <div class="detail-stat">
              <span class="stat-lbl">PRIZE_POOL</span>
              <span class="stat-val" style="color: ${color}">${evt.prize}</span>
            </div>
            <div class="detail-stat">
              <span class="stat-lbl">TIMEFRAME</span>
              <span class="stat-val">${evt.date}</span>
            </div>
            <div class="detail-stat">
              <span class="stat-lbl">QUOTA_LIMIT</span>
              <span class="stat-val">${evt.limit}</span>
            </div>
          </div>
          
          <div class="detail-btn-wrap">
            <a href="#register" class="btn btn-primary btn-glow btn-block" style="background-color: ${color}; border-color: ${color}; color: #030307">ALLOCATE_SLOT</a>
          </div>
        </div>
      `;
      
      // Update glow layer color dynamically
      if (detailGlowLayer) {
        detailGlowLayer.style.background = `radial-gradient(circle at 50% 0%, ${color}, transparent 60%)`;
        detailGlowLayer.style.opacity = '0.08';
      }
      
      // Re-setup custom cursor hover bindings for new dynamic elements
      setupCursorHoverListeners();
    }
  }
  
  // Listen for 3D node raycaster hovering event to auto-select events
  window.addEventListener('node-hover', (e) => {
    const eventId = e.detail;
    // Auto-select event details if not already active
    const activeRow = document.querySelector('.event-row.active');
    if (!activeRow || activeRow.getAttribute('data-id') !== eventId) {
      selectEvent(eventId);
    }
  });
  
  renderEvents();
  
  // 6. Populate Chronology (Timeline) List
  const timelineContainer = document.getElementById('timeline-container');
  function renderTimeline() {
    if (!timelineContainer) return;
    timelineContainer.innerHTML = '';
    
    TIMELINE.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'timeline-item';
      el.innerHTML = `
        <div class="timeline-time">${item.time}</div>
        <div class="timeline-node"></div>
        <div class="timeline-content-card">
          <h4>${item.subtitle}</h4>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </div>
      `;
      timelineContainer.appendChild(el);
    });
  }
  renderTimeline();
  
  // 7. System Audio mute toggle
  const audioToggle = document.getElementById('audio-toggle');
  if (audioToggle) {
    audioToggle.addEventListener('click', () => {
      const isMuted = audio.toggleMute();
      const audioText = audioToggle.querySelector('.audio-text');
      
      if (isMuted) {
        audioToggle.classList.add('muted');
        if (audioText) audioText.textContent = 'MUTE_SYSTEM';
      } else {
        audioToggle.classList.remove('muted');
        if (audioText) audioText.textContent = 'AUDIO_ONLINE';
      }
    });
  }
  
  // 8. Dynamic keys registration statistics
  let keyCountVal = 1024;
  const keyCountEl = document.getElementById('key-count');
  
  // 9. Registration form handle submission
  const regForm = document.getElementById('registration-form');
  const formFeedback = document.getElementById('form-feedback');
  
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('reg-name').value;
      const email = document.getElementById('reg-email').value;
      const role = document.getElementById('reg-role').value;
      
      if (formFeedback) {
        formFeedback.className = 'form-feedback';
        formFeedback.textContent = 'CONNECTING TO NEXUS...';
        
        // Simulate quantum sync sync handshake
        setTimeout(() => {
          formFeedback.classList.add('success');
          formFeedback.textContent = `LINK SYNCHRONIZED. WELCOME, ${name.toUpperCase()}!`;
          audio.playUISuccess();
          
          // Reduce the remaining decentralised keys count by 1!
          keyCountVal = Math.max(0, keyCountVal - 1);
          if (keyCountEl) {
            keyCountEl.textContent = `${keyCountVal} / 1024`;
          }
          
          // Clear inputs
          regForm.reset();
        }, 1500);
      }
    });
  }
  
  // 10. Initial trigger for custom cursor bindings
  setupCursorHoverListeners();
  
  // Observe mutations in content to update cursor listener targets dynamically
  const observer = new MutationObserver(() => {
    setupCursorHoverListeners();
  });
  observer.observe(document.body, { childList: true, subtree: true });
});
