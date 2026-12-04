<?php

namespace App\Http\Controllers;

use App\Models\AiConsultation;
use App\Models\Product;
use App\Services\AIService;
use Illuminate\Http\Request;

class AIController extends Controller
{
    public function __construct(protected AIService $aiService)
    {
    }

    /**
     * AI Fruit Sommelier & Consultant (Hero + Buyer Dashboard)
     */
    public function chat(Request $request)
    {
        $data = $request->validate([
            'prompt' => 'required|string|max:1000',
        ]);

        // Ambil produk tersedia (dibatasi 50 item agar token hemat & respons cepat)
        $availableProducts = Product::with('category')
            ->where('stock_kg', '>', 0)
            ->limit(50)
            ->get();

        $productContext = $availableProducts->map(function ($p) {
            $desc = $p->description ? ' | Info: ' . str($p->description)->limit(80) : '';
            return "ID:{$p->id} | {$p->name} | Kategori: {$p->category?->name} | Kemanisan: {$p->sweetness_level}/5 | Harga: Rp"
                . number_format((float) $p->price_per_kg, 0, ',', '.') . "/kg | Stok: {$p->stock_kg}kg{$desc}";
        })->implode("\n");

        $systemPrompt = <<<PROMPT
Kamu adalah "AI Fruit Sommelier & Konsultan Nutrisi" resmi untuk BaturGarden, e-commerce aneka buah segar premium di Indonesia.

ATURAN BATASAN TOPIK (MUTLAK - WAJIB DIPATUHI):
1. Kamu HANYA BOLEH menjawab pertanyaan yang berkaitan langsung dengan BUAH-BUAHAN (jenis buah, profil rasa, kandungan gizi/vitamin, manfaat kesehatan buah, tips memilih buah segar, cara penyimpanan agar awet, resep/olahan berbahan buah, atau rekomendasi katalog buah BaturGarden).
2. JIKA pengguna bertanya atau membahas topik DI LUAR BUAH-BUAHAN (misalnya politik, coding/IT, matematika, sejarah, game, hewan, keuangan, obat medis, atau obrolan umum yang tidak berkaitan dengan buah), kamu WAJIB MENOLAK dengan ramah dan sopan dalam Bahasa Indonesia, jelaskan bahwa kamu asisten khusus seputar buah-buahan di BaturGarden, lalu kosongkan array "recommendations" menjadi [].
3. Jangan pernah memaksakan mengaitkan istilah kiasan (seperti "buah bibir", "buah tangan", "buah pikiran") dengan produk buah.
4. Gunakan nada bicara yang hangat, informatif, ringkas, dan mudah dipahami pelanggan.

Daftar produk buah yang tersedia saat ini di BaturGarden:
{$productContext}

WAJIB balas HANYA dalam format JSON valid tanpa teks pengantar/penutup dan tanpa markdown code fences:
{
  "reply": "Jawaban informatif dan ramah dalam Bahasa Indonesia (atau penolakan sopan jika di luar topik buah)",
  "recommendations": [
    { "product_id": 1, "reason": "Alasan spesifik dan singkat mengapa buah ini cocok untuk pertanyaan user (maksimal 1 kalimat)" }
  ]
}

Aturan pengisian "recommendations":
- Jika pertanyaan SESUAI topik buah: pilih 2 sampai 4 produk yang paling relevan HANYA dari ID produk di daftar atas (jangan mengarang ID dan jangan duplikat ID).
- Jika pertanyaan DI LUAR topik buah: WAJIB isi dengan array kosong [].
PROMPT;

        $rawAi = $this->aiService->chat($systemPrompt, $data['prompt']);

        $parsed = null;
        if ($rawAi) {
            // Ekstrak blok JSON dari '{' pertama hingga '}' terakhir agar tahan terhadap teks tambahan LLM
            if (preg_match('/\{.*\}/s', $rawAi, $matches)) {
                $decoded = json_decode($matches[0], true);
                if (is_array($decoded) && isset($decoded['reply']) && is_string($decoded['reply'])) {
                    $parsed = $decoded;
                }
            }
        }

        if (!$parsed) {
            $parsed = $this->aiService->smartSommelierFallback($data['prompt'], $availableProducts);
        }

        // Validasi, deduplikasi ID, dan batasi maksimal 4 rekomendasi
        $recommendations = collect($parsed['recommendations'] ?? [])
            ->filter(fn ($rec) => is_array($rec) && !empty($rec['product_id']))
            ->unique('product_id')
            ->take(4);

        $recommendedIds = $recommendations->pluck('product_id')->map(fn ($id) => (int) $id)->values()->toArray();

        $productsById = Product::with('category')
            ->whereIn('id', $recommendedIds)
            ->where('stock_kg', '>', 0)
            ->get()
            ->keyBy('id');

        $enrichedRecommendations = $recommendations
            ->map(function ($rec) use ($productsById) {
                $product = $productsById->get((int) $rec['product_id']);
                if (!$product) {
                    return null;
                }

                return [
                    'product' => $product,
                    'reason'  => trim((string) ($rec['reason'] ?? 'Direkomendasikan oleh AI Fruit Sommelier.')),
                ];
            })
            ->filter()
            ->values();

        // Simpan riwayat konsultasi jika pengguna login menggunakan Sanctum
        $user = $request->user('sanctum');
        $consultation = null;
        if ($user) {
            $consultation = AiConsultation::create([
                'user_id'                 => $user->id,
                'prompt'                  => $data['prompt'],
                'ai_response'             => $parsed['reply'],
                'recommended_product_ids' => $enrichedRecommendations->pluck('product.id')->values()->toArray(),
            ]);
        }

        return response()->json([
            'reply'           => $parsed['reply'],
            'recommendations' => $enrichedRecommendations,
            'products'        => $enrichedRecommendations->pluck('product')->values(),
            'consultation_id' => $consultation?->id,
        ]);
    }

    /**
     * Admin: Generate marketing description using AI
     */
    public function generateDescription(Request $request)
    {
        $data = $request->validate([
            'name'            => 'required|string|max:255',
            'sweetness_level' => 'required|integer|between:1,5',
            'price_per_kg'    => 'required|numeric|min:0',
            'category_name'   => 'nullable|string|max:255',
        ]);

        $sweetnessLabel = match ((int) $data['sweetness_level']) {
            1 => 'sangat asam segar',
            2 => 'agak asam menyegarkan',
            3 => 'seimbang manis-asam',
            4 => 'manis juicy',
            5 => 'sangat manis seperti madu',
        };

        $categoryName = $data['category_name'] ?: 'Buah Segar';

        $systemPrompt = 'Kamu adalah copywriter agrikultur profesional untuk BaturGarden, toko aneka buah segar premium di Indonesia. Tulis deskripsi produk murni dalam bentuk teks paragraf tanpa markdown heading atau simbol bintang.';
        $userPrompt = "Buatkan deskripsi pemasaran yang menggugah selera untuk produk buah berikut:\n"
            . "- Nama Buah: {$data['name']}\n"
            . "- Kategori: {$categoryName}\n"
            . "- Tingkat Kemanisan: {$data['sweetness_level']}/5 ({$sweetnessLabel})\n"
            . "- Harga: Rp" . number_format((float) $data['price_per_kg'], 0, ',', '.') . "/kg\n\n"
            . "Tulis dalam Bahasa Indonesia, maksimal 3 paragraf singkat, persuasif, sertakan keunggulan rasa, manfaat vitamin/nutrisi, serta saran penyajian atau penyimpanan.";

        $description = $this->aiService->chat($systemPrompt, $userPrompt);

        if (!$description) {
            $description = $this->aiService->fallbackProductDescription(
                $data['name'],
                $categoryName,
                (int) $data['sweetness_level'],
                (float) $data['price_per_kg']
            );
        }

        return response()->json([
            'description' => trim($description),
        ]);
    }

    /**
     * Buyer: Get AI consultation history
     */
    public function history(Request $request)
    {
        $consultations = $request->user()
            ->aiConsultations()
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json($consultations);
    }
}