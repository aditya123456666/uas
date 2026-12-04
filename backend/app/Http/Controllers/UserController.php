<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->withCount('orders')->orderByDesc('created_at')->paginate(15);

        return response()->json($users);
    }

    public function show(int $id)
    {
        $user = User::with('orders.items.product')->withCount('orders')->findOrFail($id);
        return response()->json($user);
    }

    public function updateRole(Request $request, int $id)
    {
        $user = User::findOrFail($id);

        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'Anda tidak dapat mengubah role akun Anda sendiri.',
            ], 422);
        }

        $data = $request->validate([
            'role' => 'required|in:admin,buyer',
        ]);

        $user->update(['role' => $data['role']]);

        return response()->json([
            'message' => "Hak akses user {$user->name} diubah menjadi {$data['role']}.",
            'user'    => $user->loadCount('orders'),
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $user = User::findOrFail($id);

        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'Anda tidak dapat menghapus akun Anda sendiri.',
            ], 422);
        }

        $user->delete();

        return response()->json(['message' => 'User berhasil dihapus!']);
    }
}
