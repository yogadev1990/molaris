<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AdminRecapController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StorefrontController;
use App\Http\Controllers\XenditWebhookController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [StorefrontController::class, 'home'])->name('home');
Route::get('/shop', [StorefrontController::class, 'shop'])->name('shop');
Route::get('/preorder', [StorefrontController::class, 'preorder'])->name('preorder');
Route::get('/paket-semester', [StorefrontController::class, 'bundles'])->name('bundles');
Route::get('/cara-po', [StorefrontController::class, 'faq'])->name('faq');
Route::get('/produk/{slug}', [StorefrontController::class, 'show'])->name('product.show');
Route::post('/cart/add', [StorefrontController::class, 'addToCart'])->name('cart.add');
Route::post('/cart/add-bundle', [StorefrontController::class, 'addBundleToCart'])->name('cart.add-bundle');
Route::delete('/cart/{productId}', [StorefrontController::class, 'removeFromCart'])->name('cart.remove');

Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');

Route::middleware('auth')->group(function () {
    Route::get('/orders', [CheckoutController::class, 'myOrders'])->name('orders.index');
});

Route::get('/track', [CheckoutController::class, 'track'])->name('order.track');
Route::get('/order/{invoice}', [CheckoutController::class, 'showOrder'])->name('order.show');
Route::post('/webhooks/xendit', XenditWebhookController::class)->name('webhooks.xendit');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/orders', [AdminController::class, 'orders'])->name('orders');
    Route::patch('/orders/{id}/status', [AdminController::class, 'updateOrderStatus'])->name('orders.status');
    Route::get('/recap', [AdminRecapController::class, 'index'])->name('recap');
    Route::get('/recap/export-supplier', [AdminRecapController::class, 'exportSupplier'])->name('recap.export-supplier');
    Route::get('/recap/export-distribution', [AdminRecapController::class, 'exportDistribution'])->name('recap.export-distribution');
    Route::get('/recap/pdf-distributor', [AdminRecapController::class, 'pdfDistributor'])->name('recap.pdf-distributor');
    Route::get('/recap/pdf-packing', [AdminRecapController::class, 'pdfPacking'])->name('recap.pdf-packing');
    Route::post('/recap/batches', [AdminRecapController::class, 'storeBatch'])->name('recap.batches.store');
    Route::get('/batches', [AdminRecapController::class, 'batches'])->name('batches');
    Route::patch('/batches/{id}/status', [AdminRecapController::class, 'updateBatchStatus'])->name('batches.status');
    Route::post('/recap/bulk-status', [AdminRecapController::class, 'bulkUpdateStatus'])->name('recap.bulk-status');
    Route::get('/products', [AdminController::class, 'products'])->name('products');
    Route::get('/products/search-images', [AdminController::class, 'searchProductImages'])->name('products.search-images');
    Route::get('/products/proxy-image', [AdminController::class, 'proxyProductImage'])->name('products.proxy-image');
    Route::get('/products/export-csv', [AdminController::class, 'exportProductsCsv'])->name('products.export-csv');
    Route::post('/products/import-csv', [AdminController::class, 'importProductsCsv'])->name('products.import-csv');
    Route::post('/products', [AdminController::class, 'storeProduct'])->name('products.store');
    Route::get('/products/{id}/edit', [AdminController::class, 'editProduct'])->name('products.edit');
    Route::patch('/products/{id}', [AdminController::class, 'updateProduct'])->name('products.update');
    Route::get('/users', [AdminUserController::class, 'index'])->name('users');
    Route::patch('/users/{id}/role', [AdminUserController::class, 'updateRole'])->name('users.role');
    Route::get('/settings', [AdminController::class, 'settings'])->name('settings');
    Route::patch('/settings', [AdminController::class, 'updateSettings'])->name('settings.update');
    Route::get('/seo', [AdminController::class, 'seoSettings'])->name('seo');
    Route::patch('/seo', [AdminController::class, 'updateSeoSettings'])->name('seo.update');
});

require __DIR__.'/auth.php';
