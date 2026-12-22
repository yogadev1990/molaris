<?php

namespace App\Http\Middleware;

use App\Models\Product;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'store' => fn () => Setting::storeInfo(),
            'hasReadyStock' => function () {
                try {
                    return Product::where('status', 1)
                        ->whereHas('inventory', fn ($inv) => $inv->where('sistem_pengadaan', 'ready_stock'))
                        ->exists();
                } catch (\Throwable) {
                    return false;
                }
            },
            'flash' => [
                'cart_added' => fn () => $request->session()->get('cart_added'),
                'import_summary' => fn () => $request->session()->get('import_summary'),
            ],
        ];
    }
}
