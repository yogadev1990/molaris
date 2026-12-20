<?php

namespace App\Services;

use App\Models\CartItem;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Str;

class CartService
{
    public const GUEST_COOKIE = 'molaris_guest_id';

    public function getGuestToken(bool $createIfMissing = true): ?string
    {
        $token = request()->cookie(self::GUEST_COOKIE);
        if (! $token && $createIfMissing) {
            $token = (string) Str::uuid();
            Cookie::queue(self::GUEST_COOKIE, $token, 60 * 24 * 30);
        }

        return $token ?: null;
    }

    public function getItems(): array
    {
        $userId = Auth::id();
        $guestToken = $this->getGuestToken(false);

        if (! $userId && ! $guestToken) {
            return [];
        }

        $rows = CartItem::with('product.inventory')
            ->when($userId, fn ($q) => $q->where('user_id', $userId))
            ->when(! $userId && $guestToken, fn ($q) => $q->where('guest_token', $guestToken))
            ->get();

        $legacyUrl = config('app.legacy_cdn_url');

        return $rows->map(function (CartItem $row) use ($legacyUrl) {
            if (! $row->product) {
                return null;
            }
            $card = $row->product->toCardArray($legacyUrl);

            return [
                'id' => $row->product->id,
                'kode_sku' => $card['kode_sku'],
                'nama' => $card['nama'],
                'slug' => $card['slug'],
                'harga' => $card['harga'],
                'image_url' => $card['image_url'],
                'semester' => $card['semester'],
                'preorder' => $card['preorder'],
                'qty' => $row->qty,
            ];
        })->filter()->values()->all();
    }

    public function addItem(int $productId, int $qty = 1): void
    {
        $userId = Auth::id();
        $guestToken = $userId ? null : $this->getGuestToken(true);

        $existing = CartItem::query()
            ->when($userId, fn ($q) => $q->where('user_id', $userId))
            ->when(! $userId && $guestToken, fn ($q) => $q->where('guest_token', $guestToken))
            ->where('product_id', $productId)
            ->first();

        if ($existing) {
            $existing->update(['qty' => $existing->qty + $qty]);
        } else {
            CartItem::create([
                'user_id' => $userId,
                'guest_token' => $guestToken,
                'product_id' => $productId,
                'qty' => $qty,
            ]);
        }
    }

    public function removeItem(int $productId): void
    {
        $userId = Auth::id();
        $guestToken = $this->getGuestToken(false);

        if (! $userId && ! $guestToken) {
            return;
        }

        CartItem::query()
            ->when($userId, fn ($q) => $q->where('user_id', $userId))
            ->when(! $userId && $guestToken, fn ($q) => $q->where('guest_token', $guestToken))
            ->where('product_id', $productId)
            ->delete();
    }

    public function mergeGuestToUser(int $userId): void
    {
        $guestToken = $this->getGuestToken(false);
        if (! $guestToken) {
            return;
        }

        $guestItems = CartItem::where('guest_token', $guestToken)->get();
        foreach ($guestItems as $g) {
            $userItem = CartItem::where('user_id', $userId)
                ->where('product_id', $g->product_id)
                ->first();

            if ($userItem) {
                $userItem->update(['qty' => $userItem->qty + $g->qty]);
                $g->delete();
            } else {
                $g->update([
                    'user_id' => $userId,
                    'guest_token' => null,
                ]);
            }
        }
    }

    public function clear(): void
    {
        $userId = Auth::id();
        $guestToken = $this->getGuestToken(false);

        if ($userId) {
            CartItem::where('user_id', $userId)->delete();
        }
        if ($guestToken) {
            CartItem::where('guest_token', $guestToken)->delete();
        }
    }
}
