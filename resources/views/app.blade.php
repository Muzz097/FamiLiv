<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#102B46">

        <script>
            (function () {
                try {
                    var stored = localStorage.getItem('familiv-theme') || 'system';
                    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    var resolved = stored === 'dark' || (stored === 'system' && prefersDark) ? 'dark' : 'light';
                    var root = document.documentElement;
                    root.classList.toggle('dark', resolved === 'dark');
                    root.setAttribute('data-theme', resolved);
                    root.style.colorScheme = resolved;
                    var meta = document.querySelector('meta[name="theme-color"]');
                    if (meta) {
                        meta.setAttribute('content', resolved === 'dark' ? '#091827' : '#F4F2EB');
                    }
                } catch (e) {}
            })();
        </script>

        <title inertia>{{ config('app.name', 'FamiLiv') }}</title>

        <!-- Fonts: Fraunces (display), Manrope (interface), JetBrains Mono (data) -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link
            href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700&display=swap"
            rel="stylesheet"
        >

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-canvas font-sans text-ink antialiased">
        @inertia
    </body>
</html>
