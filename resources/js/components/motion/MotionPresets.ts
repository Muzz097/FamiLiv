import type { Transition, Variants } from 'motion/react';

/**
 * FamiLiv Motion Language
 * Purposeful, restrained, consistent durations and easing curves.
 * All motion automatically respects `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.
 */
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
    hover: 0.14, // 120–160ms
    button: 0.17, // 150–200ms
    dropdown: 0.2, // 180–220ms
    dialog: 0.25, // 220–280ms
    page: 0.24, // 200–300ms
} as const;

export const dropdownTransition: Transition = {
    duration: MOTION_DURATION.dropdown,
    ease: MOTION_EASE,
};

export const pageTransition: Transition = {
    duration: MOTION_DURATION.page,
    ease: MOTION_EASE,
};

export const sidebarTransition: Transition = {
    duration: MOTION_DURATION.page,
    ease: MOTION_EASE,
};

export const dialogTransition: Transition = {
    duration: MOTION_DURATION.dialog,
    ease: MOTION_EASE,
};

export const dropdownVariants: Variants = {
    initial: { opacity: 0, y: -6, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1, transition: dropdownTransition },
    exit: {
        opacity: 0,
        y: -4,
        scale: 0.98,
        transition: { duration: 0.14, ease: MOTION_EASE },
    },
};

export const pageEnterVariants: Variants = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: pageTransition },
};

export const houseRevealVariants: Variants = {
    initial: { opacity: 0, scale: 0.96, y: 8 },
    animate: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: 0.3, ease: MOTION_EASE },
    },
    exit: {
        opacity: 0,
        scale: 0.98,
        transition: { duration: 0.16, ease: MOTION_EASE },
    },
};

export const buttonTapFeedback = {
    whileTap: { scale: 0.985 },
    transition: { duration: MOTION_DURATION.button, ease: MOTION_EASE },
};
