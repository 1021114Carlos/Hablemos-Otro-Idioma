
/* ========================================
   WEBSITE ANIMATION ENGINE
======================================== */

const revealedPrograms = new Set();

let revealedCalendar = '';

let observer;

const motion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

function initializeVisualAnimations() {

    observer?.disconnect();

    const programs = [
        ...r.querySelectorAll(
            '#program-heading, #program-section .course'
        )
    ];

    const grid = r.querySelector('#book .week-grid');

    if (!grid) {
        revealedCalendar = '';
    }

    if (
        motion.matches ||
        !('IntersectionObserver' in window)
    ) {
        return;
    }

    observer = new IntersectionObserver(entries => {

        for (const entry of entries) {

            if (
                !entry.isIntersecting ||
                !entry.target.isConnected
            ) {
                continue;
            }

            const el = entry.target;

            el.classList.remove('motion-pending');

            el.classList.add('motion-running');

            if (el.dataset.motionKey === 'calendar') {

                revealedCalendar =
                    el.dataset.motionSignature;

            } else {

                revealedPrograms.add(
                    el.dataset.motionKey
                );
            }

            observer.unobserve(el);
        }

    }, {
        threshold: 0,
        rootMargin: '0px 0px -40px 0px'
    });

    /* PROGRAM HEADING AND CARDS */

    programs.forEach((el, i) => {

        const id = 'program-' + i;

        if (revealedPrograms.has(id)) {
            return;
        }

        el.dataset.motionKey = id;

        el.style.setProperty(
            '--motion-delay',
            `${i * 120}ms`
        );

        el.classList.add('motion-pending');

        observer.observe(el);
    });

    /* RUBIK'S CUBE CALENDAR */

    if (grid) {

        const signature = [
            week,
            zone,
            L,
            moving
        ].join('|');

        if (signature !== revealedCalendar) {

            grid.dataset.motionKey = 'calendar';

            grid.dataset.motionSignature = signature;

            [...grid.children].forEach((tile, i) => {

                tile.style.setProperty(
                    '--motion-delay',
                    `${(i % 7) * 110 + Math.floor(i / 7) * 65}ms`
                );

            });

            grid.classList.add('motion-pending');

            observer.observe(grid);
        }
    }
}

/* ========================================
   ACCESSIBILITY
======================================== */

motion.addEventListener?.('change', () => {

    if (motion.matches) {

        observer?.disconnect();

        r.querySelectorAll(
            '.motion-pending, .motion-running'
        ).forEach(el => {

            el.classList.remove(
                'motion-pending',
                'motion-running'
            );

        });

    } else {

        initializeVisualAnimations();
    }
});

/* ========================================
   INITIALIZE WEBSITE
======================================== */

start('all', 'group', false);

/* ========================================
   END OF SCRIPT
======================================== */
