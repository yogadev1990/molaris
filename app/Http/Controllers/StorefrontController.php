<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductInventory;
use App\Models\Setting;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    private function sharedProps(): array
    {
        $cart = app(CartService::class)->getItems();
        $cartCount = array_sum(array_column($cart, 'qty'));

        return [
            'store' => Setting::storeInfo(),
            'cartCount' => (int) $cartCount,
            'cartItems' => $cart,
        ];
    }

    /**
     * Return distinct non-generic brand names populated in product inventory.
     *
     * @return \Illuminate\Support\Collection<int, string>
     */
    private function distinctRealBrands()
    {
        try {
            $ignored = ['-', 'oem', 'standar praktikum', 'standar praktikum / oem', 'tanpa merek', 'non-brand'];

            return ProductInventory::query()
                ->select('merek')
                ->whereNotNull('merek')
                ->where('merek', '!=', '')
                ->distinct()
                ->orderBy('merek')
                ->pluck('merek')
                ->map(fn ($b) => trim((string) $b))
                ->filter(fn ($b) => $b !== '' && ! in_array(strtolower($b), $ignored, true))
                ->values();
        } catch (\Throwable) {
            return collect();
        }
    }

    public function home(): Response
    {
        $featured = Product::with('inventory')
            ->where('status', 1)
            ->orderByDesc('id')
            ->limit(12)
            ->get()
            ->map(fn (Product $p) => $p->toCardArray(config('app.legacy_cdn_url')));

        $totalProducts = Product::where('status', 1)->count();
        $semesters = ProductInventory::query()
            ->select('semester')
            ->where('semester', '!=', '')
            ->distinct()
            ->orderBy('semester')
            ->pluck('semester')
            ->values();

        $brands = $this->distinctRealBrands();

        return Inertia::render('Home', [
            ...$this->sharedProps(),
            'featured' => $featured,
            'totalProducts' => $totalProducts,
            'semesters' => $semesters,
            'brands' => $brands->count() >= 5 ? $brands : [],
        ]);
    }

    public function shop(Request $request): Response
    {
        $search = trim((string) $request->query('cari', ''));
        $semester = trim((string) $request->query('semester', ''));
        $procurement = trim((string) $request->query('pengadaan', ''));
        $priority = trim((string) $request->query('prioritas', ''));
        $brand = trim((string) $request->query('merek', ''));

        $query = Product::with('inventory')->where('status', 1);

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('kode', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%")
                    ->orWhereHas('inventory', fn ($inv) => $inv->where('tags', 'like', "%{$search}%")->orWhere('merek', 'like', "%{$search}%"));
            });
        }

        if ($semester !== '') {
            $query->whereHas('inventory', fn ($inv) => $inv->where('semester', $semester));
        }

        if ($procurement !== '') {
            $query->whereHas('inventory', fn ($inv) => $inv->where('sistem_pengadaan', $procurement));
        }

        if ($priority !== '') {
            $query->whereHas('inventory', fn ($inv) => $inv->where('prioritas_kebutuhan', $priority));
        }

        if ($brand !== '') {
            $query->whereHas('inventory', fn ($inv) => $inv->where('merek', $brand));
        }

        $paginated = $query->orderByDesc('id')->paginate(16)->withQueryString();
        $paginated->through(fn (Product $p) => $p->toCardArray(config('app.legacy_cdn_url')));

        return Inertia::render('Shop', [
            ...$this->sharedProps(),
            'products' => $paginated,
            'brands' => $this->distinctRealBrands(),
            'filters' => [
                'cari' => $search,
                'semester' => $semester,
                'pengadaan' => $procurement,
                'prioritas' => $priority,
                'merek' => $brand,
            ],
        ]);
    }

    public function preorder(Request $request): Response
    {
        $request->merge(['pengadaan' => 'po_jit']);
        return $this->shop($request);
    }

    public function faq(): Response
    {
        return Inertia::render('Faq', [
            ...$this->sharedProps(),
        ]);
    }

    public function bundles(): Response
    {
        $products = Product::with('inventory')
            ->where('status', 1)
            ->orderBy('kode')
            ->get();

        $legacyUrl = config('app.legacy_cdn_url');
        $bundles = [];

        for ($sem = 1; $sem <= 7; $sem++) {
            $label = "SEMESTER {$sem}";
            $semProducts = $products->filter(
                fn (Product $p) => strtoupper(trim((string) ($p->inventory?->semester ?? ''))) === $label
            );

            $wajib = [];
            $opsional = [];

            foreach ($semProducts as $p) {
                $card = $p->toCardArray($legacyUrl);
                $prio = strtolower(trim((string) ($p->inventory?->prioritas_kebutuhan ?? '')));
                if (in_array($prio, ['tidak', 'opsional'], true)) {
                    $opsional[] = $card;
                } else {
                    $wajib[] = $card;
                }
            }

            if ($wajib === [] && $opsional === []) {
                continue;
            }

            $wajibTotal = array_sum(array_column($wajib, 'harga'));
            $opsionalTotal = array_sum(array_column($opsional, 'harga'));

            $bundles[] = [
                'semester' => $label,
                'semester_num' => $sem,
                'wajib_items' => array_values($wajib),
                'opsional_items' => array_values($opsional),
                'wajib_count' => count($wajib),
                'opsional_count' => count($opsional),
                'wajib_total' => (int) $wajibTotal,
                'opsional_total' => (int) $opsionalTotal,
                'all_total' => (int) ($wajibTotal + $opsionalTotal),
            ];
        }

        return Inertia::render('Bundles', [
            ...$this->sharedProps(),
            'bundles' => $bundles,
        ]);
    }

    public function addBundleToCart(Request $request, CartService $cartService): RedirectResponse
    {
        $data = $request->validate([
            'semester' => ['required', 'string', 'max:50'],
            'product_ids' => ['required', 'array', 'min:1'],
            'product_ids.*' => ['integer'],
        ]);

        $products = Product::where('status', 1)
            ->whereIn('id', $data['product_ids'])
            ->get();

        foreach ($products as $product) {
            $cartService->addItem($product->id, 1);
        }

        $count = $products->count();

        return back()->with('cart_added', "Paket {$data['semester']} ({$count} alat)");
    }

    public function show(string $slug): Response
    {
        $product = Product::with('inventory')
            ->where('url', $slug)
            ->orWhere('kode', $slug)
            ->firstOrFail();

        $related = Product::with('inventory')
            ->where('status', 1)
            ->where('id', '!=', $product->id)
            ->when($product->inventory?->semester, function ($q, $sem) {
                $q->whereHas('inventory', fn ($inv) => $inv->where('semester', $sem));
            })
            ->limit(4)
            ->get()
            ->map(fn (Product $p) => $p->toCardArray(config('app.legacy_cdn_url')));

        return Inertia::render('ProductDetail', [
            ...$this->sharedProps(),
            'product' => $product->toCardArray(config('app.legacy_cdn_url')),
            'related' => $related,
        ]);
    }

    public function addToCart(Request $request, CartService $cartService): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer'],
            'qty' => ['integer', 'min:1', 'max:99'],
        ]);

        $product = Product::findOrFail($data['product_id']);
        $cartService->addItem($product->id, $data['qty'] ?? 1);

        return back()->with('cart_added', $product->nama);
    }

    public function removeFromCart(int $productId, CartService $cartService): RedirectResponse
    {
        $cartService->removeItem($productId);

        return back();
    }
}
