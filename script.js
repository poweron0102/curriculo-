document.addEventListener('DOMContentLoaded', () => {
    const galleries = document.querySelectorAll('.project-gallery');
    const staticGalleries = document.querySelectorAll('.static-gallery');
    const videoButtons = document.querySelectorAll('.open-video-modal');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeLightbox = document.getElementById('close-lightbox');
    const prevLightboxBtn = document.getElementById('prev-lightbox');
    const nextLightboxBtn = document.getElementById('next-lightbox');

    if (!lightbox || !lightboxImg) return;

    let currentLightboxItems = [];
    let currentLightboxIndex = 0;
    let lightboxVideo = null;

    function buildGalleryItems(gallery) {
        const images = Array.from(gallery.querySelectorAll('.gallery-image'));
        const items = images.map(img => ({
            type: 'image',
            src: img.src,
            alt: img.alt || 'Imagem ampliada do projeto'
        }));
        if (gallery.dataset.video) {
            items.push({
                type: 'video',
                src: gallery.dataset.video
            });
        }
        return items;
    }

    galleries.forEach(gallery => {
        const images = gallery.querySelectorAll('.gallery-image');
        if (images.length === 0) return;

        let currentImageIndex = 0;
        let intervalId = null;
        let isPaused = false;

        images.forEach((img, index) => {
            img.classList.toggle('opacity-0', index !== 0);
        });

        if (images.length > 1) {
            const startCarousel = () => {
                if (intervalId) clearInterval(intervalId);
                intervalId = setInterval(() => {
                    if (isPaused) return;
                    images[currentImageIndex].classList.add('opacity-0');
                    currentImageIndex = (currentImageIndex + 1) % images.length;
                    images[currentImageIndex].classList.remove('opacity-0');
                }, 3500);
            };

            gallery.addEventListener('mouseenter', () => isPaused = true);
            gallery.addEventListener('mouseleave', () => isPaused = false);
            startCarousel();
        }

        gallery.addEventListener('click', () => {
            openLightbox(buildGalleryItems(gallery), currentImageIndex);
        });
    });

    staticGalleries.forEach(gallery => {
        const images = Array.from(gallery.querySelectorAll('.static-gallery-image'));
        const items = images.map(img => ({
            type: 'image',
            src: img.src,
            alt: img.alt || 'Imagem ampliada do projeto'
        }));
        images.forEach((img, index) => {
            img.addEventListener('click', () => openLightbox(items, index));
        });
    });

    videoButtons.forEach(button => {
        button.addEventListener('click', () => {
            const card = button.closest('.card-gradient');
            const gallery = card ? card.querySelector('.project-gallery') : null;
            if (gallery) {
                const items = buildGalleryItems(gallery);
                const videoIndex = items.findIndex(item => item.type === 'video');
                if (videoIndex !== -1) {
                    openLightbox(items, videoIndex);
                    return;
                }
            }
            if (button.dataset.videoSrc) {
                openLightbox([{
                    type: 'video',
                    src: button.dataset.videoSrc
                }], 0);
            }
        });
    });

    function stopLightboxVideo() {
        if (!lightboxVideo) return;
        lightboxVideo.remove();
        lightboxVideo = null;
    }

    function showLightboxVideo(src) {
        stopLightboxVideo();
        lightboxVideo = document.createElement('iframe');
        lightboxVideo.src = `${src}?autoplay=1`;
        lightboxVideo.title = 'Trailer do projeto';
        lightboxVideo.referrerPolicy = 'strict-origin-when-cross-origin';
        lightboxVideo.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        lightboxVideo.allowFullscreen = true;
        lightboxVideo.className = 'aspect-video rounded-lg shadow-2xl bg-black';
        lightboxVideo.style.width = 'min(100%, 150vh)';
        lightboxImg.after(lightboxVideo);
    }

    function updateLightboxMedia() {
        if (currentLightboxItems.length === 0) return;

        const item = currentLightboxItems[currentLightboxIndex];
        if (item.type === 'video') {
            lightboxImg.classList.add('hidden');
            showLightboxVideo(item.src);
        } else {
            stopLightboxVideo();
            lightboxImg.src = item.src;
            lightboxImg.alt = item.alt || 'Imagem ampliada do projeto';
            lightboxImg.classList.remove('hidden');
        }

        const showButtons = currentLightboxItems.length > 1;
        if (prevLightboxBtn) prevLightboxBtn.classList.toggle('hidden', !showButtons);
        if (nextLightboxBtn) nextLightboxBtn.classList.toggle('hidden', !showButtons);
    }

    function openLightbox(items, index) {
        currentLightboxItems = items;
        currentLightboxIndex = index;
        updateLightboxMedia();
        lightbox.classList.remove('hidden');
    }

    const close = () => {
        stopLightboxVideo();
        lightbox.classList.add('hidden');
        currentLightboxItems = [];
    };

    const showPrev = () => {
        if (currentLightboxItems.length <= 1) return;
        currentLightboxIndex = (currentLightboxIndex - 1 + currentLightboxItems.length) % currentLightboxItems.length;
        updateLightboxMedia();
    };

    const showNext = () => {
        if (currentLightboxItems.length <= 1) return;
        currentLightboxIndex = (currentLightboxIndex + 1) % currentLightboxItems.length;
        updateLightboxMedia();
    };

    if (closeLightbox) closeLightbox.addEventListener('click', close);
    if (prevLightboxBtn) prevLightboxBtn.addEventListener('click', showPrev);
    if (nextLightboxBtn) nextLightboxBtn.addEventListener('click', showNext);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target === lightbox.querySelector('.relative')) {
            close();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('hidden')) return;
        if (e.key === 'Escape') {
            close();
        } else if (e.key === 'ArrowLeft') {
            showPrev();
        } else if (e.key === 'ArrowRight') {
            showNext();
        }
    });
});
