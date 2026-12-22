<!DOCTYPE html>
<html lang="id" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        @php
            $store = $page['props']['store'] ?? [];
            $metaTitle = $store['meta_title'] ?? config('app.name', 'Molaris');
            $metaDescription = $store['meta_description'] ?? ($store['slogan'] ?? '');
            $metaKeywords = $store['meta_keywords'] ?? '';
            $metaRobots = $store['meta_robots'] ?? 'index, follow';
            $metaThemeColor = $store['meta_theme_color'] ?? '#060913';
            $twitterCard = $store['twitter_card'] ?? 'summary_large_image';
            $metaImage = $store['meta_image_url'] ?? ($store['logo_url'] ?? null);
        @endphp
        <title inertia>{{ $metaTitle }}</title>
        @if($metaDescription !== '')
            <meta name="description" content="{{ $metaDescription }}">
        @endif
        @if($metaKeywords !== '')
            <meta name="keywords" content="{{ $metaKeywords }}">
        @endif
        <meta name="robots" content="{{ $metaRobots }}">
        <meta name="theme-color" content="{{ $metaThemeColor }}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ $store['nama'] ?? config('app.name', 'Molaris') }}">
        <meta property="og:title" content="{{ $metaTitle }}">
        @if($metaDescription !== '')
            <meta property="og:description" content="{{ $metaDescription }}">
        @endif
        <meta property="og:url" content="{{ url()->current() }}">
        @if(!empty($metaImage))
            <meta property="og:image" content="{{ $metaImage }}">
        @endif
        <meta name="twitter:card" content="{{ $twitterCard }}">
        <meta name="twitter:title" content="{{ $metaTitle }}">
        @if($metaDescription !== '')
            <meta name="twitter:description" content="{{ $metaDescription }}">
        @endif
        @if(!empty($metaImage))
            <meta name="twitter:image" content="{{ $metaImage }}">
        @endif
        @if(!empty($store['favicon_url']))
            <link rel="icon" type="image/png" href="{{ $store['favicon_url'] }}">
        @endif
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="min-h-screen bg-[#060913] text-slate-100 antialiased molaris-starfield">
        @inertia
    </body>
</html>
