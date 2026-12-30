import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { MotionConfig } from 'motion/react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';

const appName = import.meta.env.VITE_APP_NAME || 'FamiLiv';

createInertiaApp({
    title: (title) => (title ? `${title} · ${appName}` : appName),
    resolve: (name) => {
        const pages = import.meta.glob<{ default: ResolvedComponent }>(
            './pages/**/*.tsx',
        );
        const page = pages[`./pages/${name}.tsx`];

        if (!page) {
            throw new Error(`Page not found: ${name}`);
        }

        return page().then((module) => module.default);
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <ThemeProvider>
                <MotionConfig reducedMotion="user">
                    <App {...props} />
                </MotionConfig>
            </ThemeProvider>,
        );
    },
    progress: {
        color: '#3478D4',
    },
});
