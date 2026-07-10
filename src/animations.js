import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function setupAnimations(threeScene) {
  
  // 1. Initial Page Entrance Animation
  const entranceTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  
  entranceTl.from('.navbar', { y: -100, opacity: 0, duration: 1.2 })
            .from('.sidebar-widget.left', { x: -50, opacity: 0, duration: 1 }, '-=0.8')
            .from('.sidebar-widget.right', { x: 50, opacity: 0, duration: 1 }, '-=1.0')
            .from('.hero-content .cyber-badge', { y: 20, opacity: 0, duration: 0.6 }, '-=0.6')
            .from('.hero-title', { y: 40, opacity: 0, duration: 0.8 }, '-=0.5')
            .from('.hero-tagline', { y: 20, opacity: 0, duration: 0.6 }, '-=0.6')
            .from('.hero-actions', { y: 20, opacity: 0, duration: 0.6 }, '-=0.5')
            .from('.hero-scroll-prompt', { y: 10, opacity: 0, duration: 0.8 }, '-=0.3');

  // 2. Scroll-Linked 3D Scene Morphing & Camera Zoom
  
  // Transition from Hero (0) -> Tracks (1)
  gsap.to(threeScene.morphWeights, {
    toTracks: 1,
    scrollTrigger: {
      trigger: '#tracks',
      start: 'top bottom', // starts when Tracks top enters bottom of viewport
      end: 'top top',    // completes when Tracks top reaches top of viewport
      scrub: 1            // smooth scrubbing
    }
  });
  
  // Zoom camera out a bit as we view the 4 tracks clusters
  gsap.to(threeScene, {
    cameraZ: 95,
    scrollTrigger: {
      trigger: '#tracks',
      start: 'top bottom',
      end: 'top top',
      scrub: 1
    }
  });

  // Transition from Tracks (1) -> Events (2)
  gsap.to(threeScene.morphWeights, {
    toTorus: 1,
    scrollTrigger: {
      trigger: '#events',
      start: 'top bottom',
      end: 'top top',
      scrub: 1
    }
  });
  
  // Zoom camera in closer for interactive event portal nodes
  gsap.to(threeScene, {
    cameraZ: 60,
    scrollTrigger: {
      trigger: '#events',
      start: 'top bottom',
      end: 'top top',
      scrub: 1
    }
  });

  // Transition from Events (2) -> Timeline (3)
  gsap.to(threeScene.morphWeights, {
    toHelix: 1,
    scrollTrigger: {
      trigger: '#timeline',
      start: 'top bottom',
      end: 'top top',
      scrub: 1
    }
  });
  
  // Reset camera distance for vertical double helix
  gsap.to(threeScene, {
    cameraZ: 85,
    scrollTrigger: {
      trigger: '#timeline',
      start: 'top bottom',
      end: 'top top',
      scrub: 1
    }
  });

  // Transition from Timeline (3) -> Register (4)
  gsap.to(threeScene.morphWeights, {
    toWave: 1,
    scrollTrigger: {
      trigger: '#register',
      start: 'top bottom',
      end: 'top top',
      scrub: 1
    }
  });
  
  // Zoom out slightly to see the wide cyber wave at the bottom
  gsap.to(threeScene, {
    cameraZ: 90,
    scrollTrigger: {
      trigger: '#register',
      start: 'top bottom',
      end: 'top top',
      scrub: 1
    }
  });

  // 3. UI Reveals (HTML elements fade & slide on scroll)
  
  // Tracks Grid Reveal
  gsap.from('.track-card', {
    y: 60,
    opacity: 0,
    stagger: 0.15,
    duration: 0.8,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#tracks',
      start: 'top 75%'
    }
  });

  // Events View Reveal
  gsap.from('.event-row', {
    x: -40,
    opacity: 0,
    stagger: 0.1,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#events',
      start: 'top 70%'
    }
  });
  
  gsap.from('.event-detail-display', {
    x: 40,
    opacity: 0,
    duration: 0.8,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#events',
      start: 'top 70%'
    }
  });

  // Timeline Items Reveal & Activation
  const timelineItems = document.querySelectorAll('.timeline-item');
  timelineItems.forEach((item) => {
    gsap.from(item.querySelector('.timeline-content-card'), {
      x: 50,
      opacity: 0,
      duration: 0.6,
      scrollTrigger: {
        trigger: item,
        start: 'top 80%',
        onEnter: () => item.classList.add('active'),
        onLeaveBack: () => item.classList.remove('active')
      }
    });
  });

  // Timeline progress line fill
  gsap.to('.timeline-progress', {
    height: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: '.timeline-wrapper',
      start: 'top 20%',
      end: 'bottom 50%',
      scrub: true
    }
  });

  // Registration Section Reveal
  gsap.from('.register-info', {
    x: -50,
    opacity: 0,
    duration: 0.8,
    scrollTrigger: {
      trigger: '#register',
      start: 'top 70%'
    }
  });
  
  gsap.from('.register-form-container', {
    x: 50,
    opacity: 0,
    duration: 0.8,
    scrollTrigger: {
      trigger: '#register',
      start: 'top 70%'
    }
  });

  // 4. Global Navigation & Scroll Indicator linkage
  
  // Right sidebar scroll progress bar fill
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    
    const fillEl = document.querySelector('.scroll-fill');
    if (fillEl) {
      fillEl.style.height = `${progress}%`;
    }
    
    // Auto active nav links based on viewport scroll
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let currentSec = 'hero';
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollTop >= top - 250) {
        currentSec = sec.getAttribute('id');
      }
    });
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('data-sec') === currentSec) {
        link.classList.add('active');
      }
    });
  });
}
