// Contact modal: any [data-contact-trigger] link opens the form instead of
// navigating to mailto directly; submitting posts to Web3Forms (no backend of
// our own required) and shows a success panel in place of the form, so
// visitors never leave the page or open a mail app
        const contactOverlay = document.getElementById('contactOverlay');
        const contactForm = document.getElementById('contactForm');
        const contactClose = document.getElementById('contactClose');
        const contactTriggers = document.querySelectorAll('[data-contact-trigger]');
        const contactSuccess = document.getElementById('contactSuccess');
        const contactSendAnother = document.getElementById('contactSendAnother');
        const contactSubmitBtn = document.getElementById('contactSubmitBtn');
        const contactErrorMsg = document.getElementById('contactErrorMsg');

        if (contactOverlay && contactForm && contactClose && contactTriggers.length && contactSuccess) {
            const contactEmail = document.getElementById('contactEmail');

            function openContact(e) {
                if (e) e.preventDefault();
                contactOverlay.classList.add('is-visible');
                document.body.style.overflow = 'hidden';
                contactEmail.focus();
            }

            function closeContact() {
                contactOverlay.classList.remove('is-visible');
                document.body.style.overflow = '';
                if (!contactSuccess.classList.contains('hidden')) {
                    contactForm.reset();
                    showForm();
                }
            }

            function showForm() {
                contactForm.classList.remove('hidden');
                contactSuccess.classList.add('hidden');
            }

            contactTriggers.forEach(trigger => trigger.addEventListener('click', openContact));
            contactClose.addEventListener('click', closeContact);
            contactOverlay.addEventListener('click', (e) => {
                if (e.target === contactOverlay) closeContact();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && contactOverlay.classList.contains('is-visible')) closeContact();
            });
            if (contactSendAnother) {
                contactSendAnother.addEventListener('click', () => {
                    contactForm.reset();
                    showForm();
                    contactEmail.focus();
                });
            }

            contactForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                contactErrorMsg.classList.add('hidden');
                contactSubmitBtn.disabled = true;
                contactSubmitBtn.textContent = 'Sending...';

                try {
                    const response = await fetch('https://api.web3forms.com/submit', {
                        method: 'POST',
                        headers: { Accept: 'application/json' },
                        body: new FormData(contactForm)
                    });
                    const result = await response.json();
                    if (result.success) {
                        contactForm.classList.add('hidden');
                        contactSuccess.classList.remove('hidden');
                    } else {
                        contactErrorMsg.classList.remove('hidden');
                    }
                } catch (err) {
                    contactErrorMsg.classList.remove('hidden');
                } finally {
                    contactSubmitBtn.disabled = false;
                    contactSubmitBtn.textContent = 'Send Message';
                }
            });
        }

// Smooth scroll implementation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (!targetId || targetId === '#') return;
                const target = document.querySelector(targetId);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            });
        });

// Cursor-following preview card for Live Demos list
        const demoPreview = document.getElementById('demoPreview');
        const demoPreviewImg = document.getElementById('demoPreviewImg');
        const demoLinks = document.querySelectorAll('.demo-link');
        const OFFSET_X = 40;

        function placePreview(x, y) {
            const w = demoPreview.offsetWidth;
            const h = demoPreview.offsetHeight;
            const offsetY = -(h - 80);
            const maxX = window.innerWidth - w - 16;
            const maxY = window.innerHeight - h - 16;
            const posX = Math.min(Math.max(x + OFFSET_X, 16), maxX);
            const posY = Math.min(Math.max(y + offsetY, 16), maxY);
            demoPreview.style.translate = `${posX}px ${posY}px`;
        }

        demoLinks.forEach(link => {
            link.addEventListener('mouseenter', (e) => {
                demoPreviewImg.src = link.dataset.preview;
                demoPreviewImg.alt = link.querySelector('h3').textContent;
                placePreview(e.clientX, e.clientY);
                demoPreview.classList.add('is-visible');
            });
            link.addEventListener('mousemove', (e) => {
                placePreview(e.clientX, e.clientY);
            });
            link.addEventListener('mouseleave', () => {
                demoPreview.classList.remove('is-visible');
            });
        });

// Process timeline carousel: prev/next buttons and a draggable scrubber page through the cards
        const processTrack = document.getElementById('processTrack');
        const processPrev = document.getElementById('processPrev');
        const processNext = document.getElementById('processNext');
        const processScrubber = document.getElementById('processScrubber');
        const processScrubberTrack = document.getElementById('processScrubberTrack');
        const processScrubberFill = document.getElementById('processScrubberFill');
        const processScrubberThumb = document.getElementById('processScrubberThumb');
        if (processTrack && processPrev && processNext && processScrubber && processScrubberTrack && processScrubberFill && processScrubberThumb) {
            const cards = Array.from(processTrack.children);
            let index = 0;
            let visibleCount = 1;

            function step() {
                const gap = parseFloat(getComputedStyle(processTrack).columnGap || getComputedStyle(processTrack).gap) || 0;
                return cards[0].getBoundingClientRect().width + gap;
            }

            function maxIndex() {
                return Math.max(0, cards.length - visibleCount);
            }

            function positionScrubber(ratio) {
                const trackWidth = processScrubberTrack.clientWidth;
                const pos = ratio * trackWidth;
                processScrubberThumb.style.left = `${pos}px`;
                processScrubberFill.style.width = `${pos}px`;
            }

            function update() {
                processTrack.style.transform = `translateX(-${index * step()}px)`;
                processPrev.disabled = index <= 0;
                processNext.disabled = index >= maxIndex();
                const max = maxIndex();
                positionScrubber(max === 0 ? 0 : index / max);
            }

            function goTo(i) {
                index = Math.max(0, Math.min(i, maxIndex()));
                update();
            }

            function measure() {
                const viewportWidth = processTrack.parentElement.clientWidth;
                visibleCount = Math.max(1, Math.floor(viewportWidth / step()));
                index = Math.min(index, maxIndex());
                update();
            }

            processPrev.addEventListener('click', () => goTo(index - 1));
            processNext.addEventListener('click', () => goTo(index + 1));
            window.addEventListener('resize', measure);
            measure();

            // Scrubber: pull the circular handle left/right to scroll all the cards.
            // The thumb follows the pointer continuously; releasing snaps to the
            // nearest card position. Clicking anywhere on the track jumps straight there.
            let isScrubbing = false;

            function ratioFromEvent(e) {
                const rect = processScrubberTrack.getBoundingClientRect();
                return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            }

            function scrubTo(ratio) {
                const max = maxIndex();
                processTrack.style.transform = `translateX(-${ratio * max * step()}px)`;
                positionScrubber(ratio);
            }

            processScrubberThumb.addEventListener('pointerdown', (e) => {
                isScrubbing = true;
                processScrubber.classList.add('is-dragging');
                processTrack.style.transition = 'none';
                processScrubberThumb.setPointerCapture(e.pointerId);
                e.stopPropagation();
            });

            processScrubberThumb.addEventListener('pointermove', (e) => {
                if (!isScrubbing) return;
                scrubTo(ratioFromEvent(e));
            });

            function endScrub(e) {
                if (!isScrubbing) return;
                isScrubbing = false;
                processScrubber.classList.remove('is-dragging');
                processTrack.style.transition = '';
                const max = maxIndex();
                index = max === 0 ? 0 : Math.round(ratioFromEvent(e) * max);
                update();
            }

            processScrubberThumb.addEventListener('pointerup', endScrub);
            processScrubberThumb.addEventListener('pointercancel', endScrub);
            processScrubberThumb.addEventListener('lostpointercapture', endScrub);

            processScrubberTrack.addEventListener('pointerdown', (e) => {
                if (e.target === processScrubberThumb) return;
                const max = maxIndex();
                index = max === 0 ? 0 : Math.round(ratioFromEvent(e) * max);
                update();
            });

            // Drag-to-scroll: press and hold a card, then move the mouse to slide the row.
            // Transform writes are batched on rAF and the card width is cached per-drag so
            // pointermove never forces a synchronous layout read — that's what keeps the
            // motion smooth instead of stuttering. Velocity is tracked for quick-flick paging
            // and the ends of the row rubber-band instead of hitting a hard stop.
            let isDragging = false;
            let dragStartX = 0;
            let dragStartOffset = 0;
            let dragDelta = 0;
            let dragStepWidth = 0;
            let dragRafId = null;
            let lastMoveX = 0;
            let lastMoveTime = 0;
            let velocity = 0;

            function applyDragTransform() {
                dragRafId = null;
                let offset = -dragStartOffset + dragDelta;
                const minOffset = -maxIndex() * dragStepWidth;
                const maxOffset = 0;
                if (offset > maxOffset) {
                    offset = maxOffset + (offset - maxOffset) * 0.35;
                } else if (offset < minOffset) {
                    offset = minOffset + (offset - minOffset) * 0.35;
                }
                processTrack.style.transform = `translateX(${offset}px)`;
            }

            processTrack.addEventListener('pointerdown', (e) => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                isDragging = true;
                dragDelta = 0;
                velocity = 0;
                dragStartX = e.clientX;
                lastMoveX = e.clientX;
                lastMoveTime = e.timeStamp;
                dragStepWidth = step();
                dragStartOffset = index * dragStepWidth;
                processTrack.classList.add('is-dragging');
                processTrack.style.transition = 'none';
                processTrack.setPointerCapture(e.pointerId);
            });

            processTrack.addEventListener('pointermove', (e) => {
                if (!isDragging) return;
                const dt = e.timeStamp - lastMoveTime;
                if (dt > 0) velocity = (e.clientX - lastMoveX) / dt;
                lastMoveX = e.clientX;
                lastMoveTime = e.timeStamp;
                dragDelta = e.clientX - dragStartX;
                if (dragRafId === null) dragRafId = requestAnimationFrame(applyDragTransform);
            });

            function endDrag() {
                if (!isDragging) return;
                isDragging = false;
                if (dragRafId !== null) {
                    cancelAnimationFrame(dragRafId);
                    dragRafId = null;
                }
                processTrack.classList.remove('is-dragging');
                processTrack.style.transition = '';
                // Steps travelled scale with how far the drag went, so flinging the
                // row a long way advances several cards in one fluent motion instead
                // of always landing on just the next one.
                let deltaSteps = Math.round(dragDelta / dragStepWidth);
                if (deltaSteps === 0 && Math.abs(velocity) > 0.5) {
                    deltaSteps = velocity < 0 ? 1 : -1;
                }
                goTo(index - deltaSteps);
                dragDelta = 0;
                velocity = 0;
            }

            processTrack.addEventListener('pointerup', endDrag);
            processTrack.addEventListener('pointercancel', endDrag);
            processTrack.addEventListener('lostpointercapture', endDrag);
        }

// Roadmap timeline items: fade + rise in once scrolled into view
        const roadmapItems = document.querySelectorAll('.gz-roadmap-item');
        if (roadmapItems.length && 'IntersectionObserver' in window) {
            const roadmapObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        roadmapObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });
            roadmapItems.forEach(item => roadmapObserver.observe(item));
        } else {
            roadmapItems.forEach(item => item.classList.add('is-visible'));
        }
