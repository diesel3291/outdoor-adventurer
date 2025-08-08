// Enhanced GSAP Scroll-Scrub Video Demo with Fancy Animations
// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize GSAP and ScrollTrigger
  initializeAnimations();
  initializeVideoScrubbing();
});

function initializeAnimations() {
  // Hero section entrance animation
  const heroTitle = document.querySelector('.hero-title');
  const heroSubtitle = document.querySelector('.hero-subtitle');
  
  // Animate hero elements on page load
  gsap.timeline()
    .to(heroTitle, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: "power3.out"
    })
    .to(heroSubtitle, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out"
    }, "-=0.6");

  // Video container entrance animation
  const videoContainer = document.querySelector('.video-container');
  
  ScrollTrigger.create({
    trigger: '#video-panel',
    start: 'top 80%',
    end: 'bottom 20%',
    animation: gsap.to(videoContainer, {
      opacity: 1,
      scale: 1,
      duration: 1.5,
      ease: "power2.out"
    }),
    toggleActions: "play none none reverse"
  });

  // Section title animations
  const sectionTitle = document.querySelector('.section-title');
  if (sectionTitle) {
    ScrollTrigger.create({
      trigger: '.outro-panel',
      start: 'top 80%',
      animation: gsap.to(sectionTitle, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out"
      }),
      toggleActions: "play none none reverse"
    });
  }

  // Parallax effect for video panel background
  gsap.to('#video-panel', {
    backgroundPosition: '50% 100%',
    ease: "none",
    scrollTrigger: {
      trigger: '#video-panel',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });

  // Floating animation for the hint text
  gsap.to('.hint', {
    y: -10,
    duration: 2,
    repeat: -1,
    yoyo: true,
    ease: "power2.inOut"
  });
}

function initializeVideoScrubbing() {
  const video = document.querySelector('#scrub-video');
  const progressBar = document.querySelector('.progress-bar');
  const videoPanel = document.querySelector('#video-panel');
  
  if (!video || !progressBar || !videoPanel) {
    console.error('Required video elements not found');
    return;
  }

  // Ensure video is loaded
  video.addEventListener('loadedmetadata', () => {
    setupVideoScrubbing(video, progressBar, videoPanel);
  });

  // If video is already loaded
  if (video.readyState >= 2) {
    setupVideoScrubbing(video, progressBar, videoPanel);
  }
}

function setupVideoScrubbing(video, progressBar, videoPanel) {
  let videoDuration = video.duration;
  
  // Create a pinned ScrollTrigger that starts when video reaches top of screen
  const videoTimeline = gsap.timeline({
    scrollTrigger: {
      id: 'videoScrub',
      trigger: videoPanel,
      start: 'top top', // Start when video panel top hits screen top
      end: `+=${window.innerHeight * 2}`, // Allow 2 screen heights for video scrubbing
      pin: true, // Pin the video panel in place
      scrub: 1, // Smooth scrubbing
      anticipatePin: 1,
      onUpdate: (self) => {
        // Update video time based on scroll progress
        const progress = self.progress;
        const newTime = progress * videoDuration;
        
        if (Math.abs(video.currentTime - newTime) > 0.1) {
          video.currentTime = newTime;
        }
        
        // Update progress bar
        gsap.set(progressBar, {
          scaleX: progress
        });
        
        // Add dynamic glow effect based on progress
        const intensity = Math.sin(progress * Math.PI);
        const videoFrame = document.querySelector('.video-frame');
        if (videoFrame) gsap.set(videoFrame, { '--frameGlow': 0.5 + (intensity * 0.5) });
      },
      onEnter: () => {
        // Add entrance effect when video gets pinned
        gsap.to('.video-container', {
          rotationY: 0,
          scale: 1.05,
          duration: 0.8,
          ease: "power2.out"
        });
        
        // Update hint text
        gsap.to('.hint', {
          innerHTML: '⭠ Scroll to control the adventure ⭢',
          scale: 1.1,
          color: '#4ecdc4',
          duration: 0.5
        });
      },
      onLeave: () => {
        // Reset when leaving the pinned section
        gsap.to('.video-container', {
          scale: 1,
          duration: 0.5,
          ease: "power2.out"
        });
        
        // Reset hint text
        gsap.to('.hint', {
          innerHTML: 'Adventure complete! Continue scrolling...',
          scale: 1,
          color: 'rgba(255,255,255,0.8)',
          duration: 0.5
        });
      }
    }
  });

  // Enhanced wheel control for pinned video scrubbing (allow scroll at ends)
  videoPanel.addEventListener(
    'wheel',
    (e) => {
      const st = ScrollTrigger.getById('videoScrub');
      if (!st || !st.isActive) return; // not pinned → let browser handle

      const delta = e.deltaY;
      const atStart = video.currentTime <= 0.05 || st.progress <= 0.001;
      const atEnd = video.currentTime >= videoDuration - 0.05 || st.progress >= 0.999;

      // At boundaries, let default scroll proceed so the page can continue
      if ((atStart && delta < 0) || (atEnd && delta > 0)) return;

      // Otherwise, intercept and scrub
      const sensitivity = 0.008;
      const newTime = Math.max(0, Math.min(videoDuration, video.currentTime + delta * sensitivity));

      gsap.to(video, {
        currentTime: newTime,
        duration: 0.05,
        ease: 'none',
        onUpdate: () => {
          const progress = video.currentTime / videoDuration;
          gsap.set(progressBar, { scaleX: progress });
        },
      });

      // subtle feedback
      gsap.to('.video-container', { scale: 1.01, duration: 0.05, yoyo: true, repeat: 1 });

      e.preventDefault();
    },
    { passive: false }
  );

  // Add smooth video loading animation
  video.addEventListener('canplaythrough', () => {
    gsap.to('.video-frame', {
      opacity: 1,
      duration: 1,
      ease: "power2.out"
    });
  });

  // Error handling
  video.addEventListener('error', (e) => {
    console.error('Video loading error:', e);
    gsap.to('.hint', {
      innerHTML: 'Video loading failed',
      color: '#ff6b6b',
      duration: 0.5
    });
  });
}

// Add resize handler for responsive behavior
window.addEventListener('resize', () => {
  ScrollTrigger.refresh();
});

// Performance optimization: use RAF for smooth animations
gsap.ticker.fps(60);

// Add custom cursor effect when hovering over video
document.addEventListener('DOMContentLoaded', () => {
  const videoContainer = document.querySelector('.video-container');
  
  if (videoContainer) {
    videoContainer.addEventListener('mouseenter', () => {
      gsap.to(videoContainer, {
        scale: 1.02,
        duration: 0.3,
        ease: "power2.out"
      });
    });
    
    videoContainer.addEventListener('mouseleave', () => {
      gsap.to(videoContainer, {
        scale: 1,
        duration: 0.3,
        ease: "power2.out"
      });
    });
  }
});

// Debug mode (set to true for development)
const DEBUG_MODE = false;

if (DEBUG_MODE) {
  ScrollTrigger.create({
    trigger: '#video-panel',
    start: 'top bottom',
    end: 'bottom top',
    markers: true,
    onUpdate: (self) => {
      console.log('Video scrub progress:', self.progress);
    }
  });
}