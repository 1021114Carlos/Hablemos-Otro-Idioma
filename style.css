
/* ========================================
   HABLEMOS OTRO IDIOMA LLC
   UPDATED ANIMATION SYSTEM
======================================== */


/* ========================================
   PROGRAM FADE-IN ANIMATION
======================================== */

@keyframes programFade {

    from {
        opacity: 0;
        transform: translateY(28px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

#hoi10 #program-heading.motion-pending,
#hoi10 .course.motion-pending {

    opacity: 0;
}

#hoi10 #program-heading.motion-running,
#hoi10 .course.motion-running {

    animation: programFade 1s ease-out backwards;

    animation-delay: var(--motion-delay, 0ms);
}


/* ========================================
   RUBIK'S CUBE CALENDAR ANIMATION
======================================== */

@keyframes cubeSlide {

    0% {

        opacity: 0;

        transform:
            translateX(-65px)
            rotateY(-75deg)
            scale(.85);
    }

    70% {

        opacity: 1;

        transform:
            translateX(3px)
            rotateY(8deg)
            scale(1);
    }

    100% {

        opacity: 1;

        transform:
            translateX(0)
            rotateY(0)
            scale(1);
    }
}

#book .week-grid {

    perspective: 1100px;
}

#book .week-grid > * {

    transform-origin: left center;

    backface-visibility: hidden;
}

#book .week-grid.motion-pending > * {

    opacity: 0;
}

#book .week-grid.motion-running > * {

    animation:
        cubeSlide
        1.1s
        cubic-bezier(.22, .61, .36, 1)
        backwards;

    animation-delay: var(--motion-delay, 0ms);
}


/* ========================================
   ACCESSIBILITY — REDUCED MOTION
======================================== */

@media (prefers-reduced-motion: reduce) {

    #hoi10 #program-heading,
    #hoi10 .course,
    #book .week-grid > * {

        animation: none !important;

        opacity: 1 !important;

        transform: none !important;
    }
}

/* ========================================
   END OF ANIMATION SYSTEM
======================================== */
