<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category');

        if ($request->filled('category')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        if ($request->filled('sweetness')) {
            $query->where('sweetness_level', (int) $request->sweetness);
        }

        if ($request->filled('min_price')) {
            $query->where('price_per_kg', '>=', (float) $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('price_per_kg', '<=', (float) $request->max_price);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $sort = $request->get('sort', 'latest');
        match ($sort) {
            'price_asc'  => $query->orderBy('price_per_kg', 'asc'),
            'price_desc' => $query->orderBy('price_per_kg', 'desc'),
            'sweetest'   => $query->orderBy('sweetness_level', 'desc'),
            default      => $query->orderBy('created_at', 'desc'),
        };

        $perPage = min((int) $request->get('per_page', 12), 100);

        return response()->json($query->paginate($perPage));
    }

    public function show(string $slug)
    {
        $product = Product::with('category')->where('slug', $slug)->firstOrFail();
        return response()->json($product);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'category_id'     => 'required|exists:categories,id',
            'name'            => 'required|string|max:255',
            'description'     => 'nullable|string',
            'sweetness_level' => 'required|integer|between:1,5',
            'price_per_kg'    => 'required|numeric|min:0',
            'stock_kg'        => 'required|numeric|min:0',
            'image'           => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $data['slug'] = Str::slug($data['name']) . '-' . Str::lower(Str::random(4));

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('products', 'public');
        }

        unset($data['image']);
        $product = Product::create($data);

        return response()->json($product->load('category'), 201);
    }

    public function update(Request $request, int $id)
    {
        $product = Product::findOrFail($id);

        $data = $request->validate([
            'category_id'     => 'sometimes|required|exists:categories,id',
            'name'            => 'sometimes|required|string|max:255',
            'description'     => 'nullable|string',
            'sweetness_level' => 'sometimes|required|integer|between:1,5',
            'price_per_kg'    => 'sometimes|required|numeric|min:0',
            'stock_kg'        => 'sometimes|required|numeric|min:0',
            'image'           => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        if (isset($data['name']) && $data['name'] !== $product->name) {
            $data['slug'] = Str::slug($data['name']) . '-' . Str::lower(Str::random(4));
        }

        if ($request->hasFile('image')) {
            if ($product->image_path) {
                Storage::disk('public')->delete($product->image_path);
            }
            $data['image_path'] = $request->file('image')->store('products', 'public');
        }

        unset($data['image']);
        $product->update($data);

        return response()->json($product->load('category'));
    }

    public function destroy(int $id)
    {
        $product = Product::findOrFail($id);

        if ($product->image_path) {
            Storage::disk('public')->delete($product->image_path);
        }

        $product->delete();

        return response()->json(['message' => 'Produk berhasil dihapus!']);
    }
}
