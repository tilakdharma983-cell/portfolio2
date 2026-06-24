document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. MOBILE MENU TOGGLE
    // ==========================================================================
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-btn');

    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            mobileNav.classList.toggle('active');
            
            // Prevent body scroll when menu is open
            if (mobileNav.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });

        // Close menu when a link is clicked
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                mobileNav.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    // ==========================================================================
    // 2. HEADER SCROLL STATE
    // ==========================================================================
    const header = document.querySelector('.header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check

    // ==========================================================================
    // 3. INTERSECTION OBSERVER FOR SCROLL REVEALS
    // ==========================================================================
    const revealElements = document.querySelectorAll('.scroll-reveal');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Unobserve once revealed to keep layout performant
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null, // viewport
        threshold: 0.15, // trigger when 15% of the element is visible
        rootMargin: '0px 0px -50px 0px' // offset bottom trigger slightly
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // ==========================================================================
    // 4. LAZY LOADING & PERFORMANCE OPTIMIZATION FOR VIDEOS
    // ==========================================================================
    const previewVideos = document.querySelectorAll('.project-media video[data-src]');

    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            if (entry.isIntersecting) {
                // Load video source if not set
                if (!video.src) {
                    video.src = video.dataset.src;
                    video.load();
                }
                
                // Play the video and catch potential browser auto-play blocks
                video.play().catch(err => {
                    console.log("Video playback auto-play was prevented:", err);
                });
            } else {
                // Pause when scrolled out of view to save resource
                if (video.src) {
                    video.pause();
                }
            }
        });
    }, {
        root: null, // viewport
        threshold: 0.05, // trigger when 5% visible
        rootMargin: '200px 0px' // buffer to load video before it enters viewport
    });

    previewVideos.forEach(video => {
        videoObserver.observe(video);
        
        // Add loaded state to trigger fade-in animation
        video.addEventListener('loadeddata', () => {
            video.classList.add('loaded');
        });
        
        video.addEventListener('playing', () => {
            video.classList.add('loaded');
        });
    });


    // ==========================================================================
    // 5. CINEMATIC VIDEO PLAYER MODAL
    // ==========================================================================
    const videoModal = document.getElementById('video-modal');
    const modalIframe = document.getElementById('modal-iframe');
    const modalVideo = document.getElementById('modal-video');
    const closeModalBtn = document.querySelector('.modal-close-btn');
    const videoTriggers = document.querySelectorAll('.showreel-player, .project-card');

    const openVideoModal = (videoUrl, isHorizontal = false) => {
        if (!videoUrl) return;
        
        const isLocalVideo = videoUrl.endsWith('.mp4') || videoUrl.endsWith('.mov') || videoUrl.endsWith('.webm') || videoUrl.includes('assets/');
        
        if (isHorizontal) {
            videoModal.classList.add('modal-horizontal');
        } else {
            videoModal.classList.remove('modal-horizontal');
        }

        if (isLocalVideo) {
            modalIframe.style.display = 'none';
            modalVideo.style.display = 'block';
            modalVideo.setAttribute('src', videoUrl);
            modalVideo.play();
        } else {
            modalVideo.style.display = 'none';
            modalIframe.style.display = 'block';
            modalIframe.setAttribute('src', videoUrl);
        }
        
        // Activate modal
        videoModal.classList.add('active');
        videoModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
    };

    const closeVideoModal = () => {
        // Deactivate modal
        videoModal.classList.remove('active');
        videoModal.classList.remove('modal-horizontal');
        videoModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Unlock scrolling
        
        // Clear src to stop playing in background
        setTimeout(() => {
            modalIframe.setAttribute('src', '');
            modalVideo.pause();
            modalVideo.setAttribute('src', '');
        }, 300); // Wait for transition out
    };

    // Attach click events to all video triggers
    videoTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const videoUrl = trigger.getAttribute('data-video-url');
            const isHorizontal = trigger.classList.contains('horizontal') || trigger.getAttribute('data-category') === 'horizontal';
            openVideoModal(videoUrl, isHorizontal);
        });
    });

    // Close modal triggers
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeVideoModal);
    }

    if (videoModal) {
        // Close modal on click outside content
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) {
                closeVideoModal();
            }
        });

        // Close modal on Escape key press
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && videoModal.classList.contains('active')) {
                closeVideoModal();
            }
        });
    }

    // ==========================================================================
    // 6. CONTACT FORM SUBMISSION MOCK
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            
            // Disable button & show sending state
            submitBtn.disabled = true;
            submitBtn.textContent = 'SENDING...';
            
            // Mock server latency
            setTimeout(() => {
                submitBtn.textContent = 'SENT SUCCESSFULLY';
                submitBtn.style.backgroundColor = 'var(--accent)';
                submitBtn.style.color = 'var(--bg-color)';
                
                // Reset form fields
                contactForm.reset();
                
                // Reset button state after 3 seconds
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    submitBtn.style.backgroundColor = '';
                    submitBtn.style.color = '';
                }, 3000);
            }, 1500);
        });
    }
});
