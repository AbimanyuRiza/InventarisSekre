<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminAuthController extends Controller
{
    private const ADMIN_EMAIL = 'admin@invensekre.em.uns.ac.id';

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'password' => ['required', 'string'],
        ]);

        $configuredPassword = (string) config('services.inventory.admin_password', '');
        $adminUser = User::where('email', self::ADMIN_EMAIL)->first();

        // When INVENTORY_ADMIN_PASSWORD is set in env, enforce it strictly so stale DB hashes cannot stay valid
        if ($configuredPassword !== '') {
            $isValid = hash_equals($configuredPassword, $validated['password']);
        } else {
            $isValid = $adminUser !== null && Hash::check($validated['password'], $adminUser->password);
        }

        if (! $isValid) {
            return response()->json([
                'message' => 'Password admin salah.',
            ], 401);
        }

        if (! $adminUser) {
            $adminUser = User::create([
                'name' => 'Admin Inventaris E-MAILKOMP',
                'email' => self::ADMIN_EMAIL,
                'password' => Hash::make($validated['password']),
            ]);
        }

        $token = $adminUser->createToken('inventory_admin')->plainTextToken;

        return response()->json([
            'message' => 'Admin Control aktif',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $adminUser->id,
                'name' => $adminUser->name,
                'email' => $adminUser->email,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()?->currentAccessToken();
        if ($token) {
            $token->delete();
        }

        return response()->json(['message' => 'Mode admin dinonaktifkan']);
    }
}
