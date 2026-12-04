<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function myOrders(Request $request)
    {
        $orders = $request->user()
            ->orders()
            ->with('items.product')
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json($orders);
    }

    public function show(int $id, Request $request)
    {
        $order = Order::with(['items.product', 'user'])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json($order);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'shipping_address'     => 'required|string|max:1000',
            'payment_method'       => 'required|in:bank_transfer,cash_on_delivery,ewallet',
            'items'                => 'required|array|min:1',
            'items.*.product_id'   => 'required|exists:products,id',
            'items.*.quantity_kg'  => 'required|numeric|min:0.5',
        ]);

        $order = DB::transaction(function () use ($data, $request) {
            $order = Order::create([
                'user_id'          => $request->user()->id,
                'invoice_number'   => 'INV-BG-' . now()->format('ymd') . '-' . strtoupper(Str::random(6)),
                'total_price'      => 0,
                'status'           => 'pending',
                'shipping_address' => $data['shipping_address'],
                'payment_method'   => $data['payment_method'],
            ]);

            $totalPrice = 0;

            foreach ($data['items'] as $item) {
                $product = Product::lockForUpdate()->findOrFail($item['product_id']);

                if ($product->stock_kg < $item['quantity_kg']) {
                    throw ValidationException::withMessages([
                        'items' => ["Stok {$product->name} tidak mencukupi. Tersedia: {$product->stock_kg} kg."],
                    ]);
                }

                $subtotal = round((float) $product->price_per_kg * (float) $item['quantity_kg'], 2);

                OrderItem::create([
                    'order_id'    => $order->id,
                    'product_id'  => $product->id,
                    'quantity_kg' => $item['quantity_kg'],
                    'subtotal'    => $subtotal,
                ]);

                $product->decrement('stock_kg', $item['quantity_kg']);
                $totalPrice += $subtotal;
            }

            $order->update(['total_price' => $totalPrice]);
            return $order;
        });

        return response()->json([
            'message' => 'Pesanan berhasil dibuat!',
            'order'   => $order->load('items.product'),
        ], 201);
    }

    // Admin: list all orders
    public function index(Request $request)
    {
        $query = Order::with(['user', 'items.product']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $orders = $query->orderByDesc('created_at')->paginate(15);

        return response()->json($orders);
    }

    // Admin: update order status
    public function updateStatus(Request $request, int $id)
    {
        $order = Order::findOrFail($id);

        $data = $request->validate([
            'status' => 'required|in:pending,processing,shipped,completed',
        ]);

        $order->update(['status' => $data['status']]);

        return response()->json([
            'message' => "Status pesanan diperbarui menjadi {$data['status']}!",
            'order'   => $order->load(['user', 'items.product']),
        ]);
    }

    // Admin: analytics overview
    public function stats()
    {
        $totalRevenue      = (float) Order::whereIn('status', ['processing', 'shipped', 'completed'])->sum('total_price');
        $completedRevenue  = (float) Order::where('status', 'completed')->sum('total_price');
        $totalOrders       = Order::count();
        $pendingOrders     = Order::where('status', 'pending')->count();
        $lowStockProducts  = Product::where('stock_kg', '<', 15)->count();
        $lowStockList      = Product::with('category')->where('stock_kg', '<', 15)->orderBy('stock_kg')->get();
        $totalBuyers       = User::where('role', 'buyer')->count();
        $totalProducts     = Product::count();

        $monthlySales = Order::selectRaw('MONTH(created_at) as month, SUM(total_price) as revenue, COUNT(*) as count')
            ->groupByRaw('MONTH(created_at)')
            ->orderByRaw('MONTH(created_at)')
            ->get();

        $recentOrders = Order::with(['user', 'items.product'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return response()->json([
            'total_revenue'      => $totalRevenue,
            'completed_revenue'  => $completedRevenue,
            'total_orders'       => $totalOrders,
            'pending_orders'     => $pendingOrders,
            'low_stock_products' => $lowStockProducts,
            'low_stock_list'     => $lowStockList,
            'total_buyers'       => $totalBuyers,
            'total_products'     => $totalProducts,
            'monthly_sales'      => $monthlySales,
            'recent_orders'      => $recentOrders,
        ]);
    }
}
