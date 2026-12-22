<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminUserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('cari', ''));
        $role = trim((string) $request->query('role', ''));

        $query = User::query()
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('no_wa', 'like', "%{$search}%");
                });
            })
            ->when($role !== '', fn ($q) => $q->where('role', $role))
            ->orderByDesc('id');

        $users = $query->paginate(25)->withQueryString();
        $users->through(fn (User $u) => [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'no_wa' => $u->no_wa,
            'role' => $u->role,
            'created_at' => $u->created_at?->format('Y-m-d H:i') ?? '-',
        ]);

        return Inertia::render('Admin/Users', [
            'users' => $users,
            'filters' => [
                'cari' => $search,
                'role' => $role,
            ],
            'stats' => [
                'total' => User::count(),
                'admins' => User::where('role', 'admin')->count(),
                'customers' => User::where('role', 'customer')->count(),
            ],
        ]);
    }

    public function updateRole(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'role' => ['required', 'in:admin,customer'],
        ]);

        $user = User::findOrFail($id);

        if ($user->id === $request->user()?->id && $data['role'] !== 'admin') {
            return back()->withErrors(['role' => 'Tidak dapat mencabut role admin akun Anda sendiri.']);
        }

        $user->update(['role' => $data['role']]);

        return back();
    }
}
