<?php

namespace App\Services;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIService
{
    protected string $provider;
    protected string $apiKey;
    protected string $model;

    public function __construct()
    {
        $configuredProvider = config('services.ai.provider');
        $configuredKey      = config('services.ai.api_key');
        $configuredModel    = config('services.ai.model');

        $this->provider = strtolower((string) (!empty($configuredProvider) ? $configuredProvider : env('AI_PROVIDER', 'gemini')));
        $this->apiKey   = trim((string) (!empty($configuredKey) ? $configuredKey : env('AI_API_KEY', '')));
        $this->model    = trim((string) (!empty($configuredModel) ? $configuredModel : env('AI_MODEL', 'gemini-2.5-flash')));
    }

    public function hasApiKey(): bool
    {
        return $this->apiKey !== '' && !str_starts_with(strtolower($this->apiKey), 'your-');
    }

    /**
     * General chat completion (Gemini, OpenAI, or Anthropic) with graceful fallback.
     */
    public function chat(string $systemPrompt, string $userPrompt): ?string
    {
        if (!$this->hasApiKey()) {
            Log::warning('AI Service skipped external call: AI_API_KEY is empty.');
            return null;
        }

        try {
            if ($this->provider === 'gemini') {
                $model = ($this->model === '' || $this->model === 'gpt-4o-mini')
                    ? 'gemini-2.5-flash'
                    : $this->model;

                $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

                $response = Http::withHeaders([
                    'x-goog-api-key' => $this->apiKey,
                    'Content-Type'   => 'application/json',
                ])->timeout(30)->post($url, [
                    'systemInstruction' => [
                        'parts' => [['text' => $systemPrompt]],
                    ],
                    'contents' => [
                        ['role' => 'user', 'parts' => [['text' => $userPrompt]]],
                    ],
                    'generationConfig' => [
                        'temperature'     => 0.7,
                        'maxOutputTokens' => 1000,
                    ],
                ]);

                if ($response->successful()) {
                    $text = $response->json('candidates.0.content.parts.0.text');
                    return is_string($text) ? $text : null;
                }

                Log::error('Gemini API Error [' . $response->status() . ']: ' . $response->body());
                return null;
            }

            if ($this->provider === 'anthropic') {
                $model = in_array($this->model, ['gpt-4o-mini', ''], true) ? 'claude-sonnet-4-6' : $this->model;

                $response = Http::withHeaders([
                    'x-api-key'         => $this->apiKey,
                    'anthropic-version' => '2023-06-01',
                ])->timeout(40)->post('https://api.anthropic.com/v1/messages', [
                    'model'      => $model,
                    'max_tokens' => 1000,
                    'system'     => $systemPrompt,
                    'messages'   => [['role' => 'user', 'content' => $userPrompt]],
                ]);

                if ($response->successful()) {
                    $text = $response->json('content.0.text');
                    return is_string($text) ? $text : null;
                }

                Log::error('Anthropic API Error [' . $response->status() . ']: ' . $response->body());
                return null;
            }

            // Default: OpenAI compatible endpoint
            $model = $this->model !== '' ? $this->model : 'gpt-4o-mini';

            $response = Http::withHeaders([
                'Authorization' => "Bearer {$this->apiKey}",
                'Content-Type'  => 'application/json',
            ])->timeout(30)->post('https://api.openai.com/v1/chat/completions', [
                'model'       => $model,
                'messages'    => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPrompt],
                ],
                'temperature' => 0.7,
                'max_tokens'  => 1000,
            ]);

            if ($response->successful()) {
                $text = $response->json('choices.0.message.content');
                return is_string($text) ? $text : null;
            }

            Log::error('OpenAI API Error [' . $response->status() . ']: ' . $response->body());
            return null;
        } catch (\Throwable $e) {
            Log::error('AI Service Exception: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Smart DB-aware fallback for Fruit Sommelier & Consultant when no external API key is configured
     * or when an external request fails.
     */
    public function smartSommelierFallback(string $prompt, Collection $availableProducts): array
    {
        $q = mb_strtolower(trim($prompt));

        if ($availableProducts->isEmpty()) {
            return [
                'reply'           => 'Mohon maaf, stok buah segar di BaturGarden sedang kosong saat ini. Silakan cek kembali beberapa saat lagi.',
                'recommendations' => [],
            ];
        }

        // 1. Cek kecocokan langsung dengan nama atau kategori produk di database (misal: "pisang", "mangga")
        $directMatches = $availableProducts->filter(function ($p) use ($q) {
            $name     = mb_strtolower((string) $p->name);
            $category = mb_strtolower((string) ($p->category?->name ?? ''));

            if ($name !== '' && str_contains($q, $name)) {
                return true;
            }

            if ($category !== '' && str_contains($q, $category)) {
                return true;
            }

            foreach (preg_split('/\s+/', $name) as $word) {
                if (mb_strlen($word) >= 4 && str_contains($q, $word)) {
                    return true;
                }
            }

            return false;
        });

        if ($directMatches->isNotEmpty()) {
            $picks = $directMatches->take(3);

            return [
                'reply' => 'Berikut pilihan buah yang sesuai dengan permintaan Anda dan tersedia segar di BaturGarden saat ini:',
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => "Sesuai pencarian Anda — kemanisan {$p->sweetness_level}/5 dengan stok segar {$p->stock_kg} kg.",
                ])->values()->all(),
            ];
        }

        $pickByName = function (array $keywords, int $limit = 3, ?Collection $default = null) use ($availableProducts) {
            $picks = $availableProducts->filter(function ($p) use ($keywords) {
                $name = mb_strtolower((string) $p->name);
                foreach ($keywords as $k) {
                    if (str_contains($name, $k)) {
                        return true;
                    }
                }
                return false;
            })->take($limit);

            return $picks->isEmpty() ? ($default ?? $availableProducts->take($limit)) : $picks;
        };

        // 2. Topik Penyimpanan
        if (str_contains($q, 'simpan') || str_contains($q, 'awet') || str_contains($q, 'kulkas') || str_contains($q, 'busuk')) {
            $picks = $availableProducts->take(3);

            return [
                'reply' => "Tips menyimpan buah segar BaturGarden agar awet:\n1. Jangan dicuci sebelum disimpan — kelembapan mempercepat pembusukan. Cuci tepat sebelum dimakan.\n2. Apel, jeruk, anggur, dan beri: simpan di laci sayur kulkas (4-8°C) dalam wadah berlubang agar sirkulasi udara terjaga.\n3. Pisang, mangga, pepaya, dan alpukat: biarkan matang di suhu ruang sejuk, baru masukkan ke kulkas setelah matang. Pisahkan pisang dari buah lain karena melepas gas etilen.\n4. Buah potong: simpan dalam wadah tertutup rapat di kulkas dan habiskan dalam 2-3 hari.",
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => "{$p->name} dipetik segar sehingga punya daya simpan baik jika disimpan dengan benar (stok: {$p->stock_kg} kg).",
                ])->values()->all(),
            ];
        }

        // 3. Topik Olahan & Resep
        if (str_contains($q, 'olah') || str_contains($q, 'resep') || str_contains($q, 'minuman') || str_contains($q, 'infused') || str_contains($q, 'kue') || str_contains($q, 'smoothie') || str_contains($q, 'salad')) {
            $picks = $pickByName(['mangga', 'pisang', 'apel', 'lemon', 'stroberi', 'nanas', 'jeruk']);

            return [
                'reply' => "Ide olahan buah segar BaturGarden:\n• Smoothie Tropis: Blender mangga + pisang + sedikit yoghurt tanpa gula tambahan.\n• Salad Buah Segar: Campur apel, anggur, melon, dan jeruk dengan perasan lemon & madu.\n• Infused Water: Iris tipis lemon, stroberi, atau jeruk, rendam dalam air dingin semalaman.\n• Banana Pancake / Mango Sticky Rice: Pisang dan mangga matang cocok untuk dessert rumahan.",
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => "Sangat cocok untuk olahan minuman & dessert (stok tersedia: {$p->stock_kg} kg).",
                ])->values()->all(),
            ];
        }

        // 4. Topik Nutrisi & Kesehatan
        if (str_contains($q, 'nutrisi') || str_contains($q, 'kesehatan') || str_contains($q, 'imun') || str_contains($q, 'daya tahan') || str_contains($q, 'diet') || str_contains($q, 'kalori') || str_contains($q, 'gizi') || str_contains($q, 'sehat')) {
            $picks = $pickByName(
                ['jeruk', 'kiwi', 'stroberi', 'blueberry', 'apel', 'pepaya', 'naga'],
                3,
                $availableProducts->sortByDesc('sweetness_level')->take(3)
            );

            return [
                'reply' => "Manfaat nutrisi buah segar:\n• Vitamin C tinggi pada jeruk, kiwi, stroberi, dan pepaya membantu menjaga daya tahan tubuh & kesehatan kulit.\n• Serat pada apel, pir, pepaya, dan buah naga membantu pencernaan serta membuat kenyang lebih lama.\n• Kalium pada pisang dan alpukat mendukung fungsi otot dan tekanan darah.\n• Antioksidan pada blueberry, anggur, dan stroberi membantu melindungi sel tubuh.",
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => "Kaya vitamin, serat, dan antioksidan alami dengan kemanisan {$p->sweetness_level}/5.",
                ])->values()->all(),
            ];
        }

        // 5. Topik Manis / Anak-anak
        if (str_contains($q, 'manis') || str_contains($q, 'anak') || str_contains($q, 'bayi') || str_contains($q, 'madu') || str_contains($q, 'camilan')) {
            $picks = $availableProducts->sortByDesc('sweetness_level')->take(3);

            return [
                'reply' => 'Berikut pilihan buah termanis dan ramah untuk anak-anak karena rendah rasa asam, bertekstur lembut, dan mudah dimakan:',
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => "Tingkat kemanisan {$p->sweetness_level}/5, daging buah lembut & disukai anak-anak (stok: {$p->stock_kg} kg).",
                ])->values()->all(),
            ];
        }

        // 6. Topik Jus / Vitamin
        if (str_contains($q, 'jus') || str_contains($q, 'peras') || str_contains($q, 'vitamin') || str_contains($q, 'segar')) {
            $picks = $pickByName(
                ['jeruk', 'nanas', 'semangka', 'melon', 'mangga', 'apel'],
                3,
                $availableProducts->whereBetween('sweetness_level', [3, 4])->take(3)
            );

            return [
                'reply' => 'Untuk jus segar dengan kandungan air melimpah, tinggi vitamin, dan keseimbangan rasa manis-asam yang pas, saya rekomendasikan:',
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => "Kandungan air melimpah dan kaya vitamin, ideal untuk dijadikan jus murni (stok: {$p->stock_kg} kg).",
                ])->values()->all(),
            ];
        }

        // 7. Topik Hampers / Hadiah
        if (str_contains($q, 'hampers') || str_contains($q, 'hadiah') || str_contains($q, 'kado') || str_contains($q, 'parsel') || str_contains($q, 'imlek') || str_contains($q, 'premium')) {
            $picks = $availableProducts->sortByDesc('price_per_kg')->take(3);

            return [
                'reply' => 'Pilihan terbaik untuk hampers atau parsel buah premium dengan tampilan cantik, ukuran besar, dan cita rasa eksklusif:',
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => 'Grade pilihan berkualitas premium yang tampil elegan untuk hampers/hadiah spesial.',
                ])->values()->all(),
            ];
        }

        // 8. Topik Masak / Asam / Rujak
        if (str_contains($q, 'masak') || str_contains($q, 'bumbu') || str_contains($q, 'asam') || str_contains($q, 'lemon') || str_contains($q, 'nipis') || str_contains($q, 'rujak')) {
            $picks = $availableProducts->sortBy('sweetness_level')->take(3);

            return [
                'reply' => 'Untuk kebutuhan dapur, sambal, marinade, rujak, atau minuman asam menyegarkan, pilihan berikut sangat tepat:',
                'recommendations' => $picks->map(fn ($p) => [
                    'product_id' => $p->id,
                    'reason'     => "Rasa asam segar yang khas (kemanisan {$p->sweetness_level}/5), pas untuk masakan & minuman.",
                ])->values()->all(),
            ];
        }

        // 9. Guardrail Topik Buah: Pastikan prompt memang membahas buah-buahan
        $generalFruitWords = [
            'buah', 'panen', 'kebun', 'rekomendasi', 'pilihan', 'favorit', 'terbaik', 'stok', 'harga', 'beli',
            'pisang', 'apel', 'mangga', 'jeruk', 'anggur', 'semangka', 'melon', 'nanas', 'pepaya', 'alpukat',
            'stroberi', 'blueberry', 'kiwi', 'pir', 'naga', 'durian', 'manggis', 'rambutan', 'salak', 'jambu',
            'kelengkeng', 'leci', 'kurma', 'delima', 'markisa', 'sirsak', 'belimbing', 'kedondong', 'duku', 'sawo',
        ];

        $isFruitTopic = false;
        foreach ($generalFruitWords as $word) {
            if (str_contains($q, $word)) {
                $isFruitTopic = true;
                break;
            }
        }

        if (!$isFruitTopic) {
            return [
                'reply'           => 'Maaf, saya adalah AI Konsultan khusus seputar buah-buahan di BaturGarden. Saya hanya dapat membantu pertanyaan mengenai jenis buah, nutrisi, cara penyimpanan, resep olahan buah, atau rekomendasi produk buah segar kami.',
                'recommendations' => [],
            ];
        }

        // 10. Default rekomendasi umum (hanya jika pertanyaan memang seputar buah)
        $picks = $availableProducts->take(3);

        return [
            'reply' => 'Berikut rekomendasi buah segar terbaik BaturGarden yang tersedia di kebun kami saat ini:',
            'recommendations' => $picks->map(fn ($p) => [
                'product_id' => $p->id,
                'reason'     => "Pilihan favorit pelanggan dengan kemanisan {$p->sweetness_level}/5 dan stok segar {$p->stock_kg} kg.",
            ])->values()->all(),
        ];
    }

    /**
     * Smart fallback for Admin AI product description generator.
     */
    public function fallbackProductDescription(string $name, string $categoryName, int $sweetness, float $price): string
    {
        $sweetnessDesc = match ($sweetness) {
            1       => 'sensasi asam segar yang kuat dan aromatik',
            2       => 'kesegaran asam-manis yang ringan dan menyegarkan',
            3       => 'perpaduan seimbang antara manis alami dan sedikit asam yang menyegarkan',
            4       => 'rasa manis dominan yang juicy dan lembut di lidah',
            5       => 'kemanisan alami yang pekat dan memanjakan tanpa rasa sepat',
            default => 'cita rasa segar khas kebun pilihan',
        };

        $formattedPrice = number_format($price, 0, ',', '.');

        return "{$name} ({$categoryName}) hadir langsung dari kebun pilihan BaturGarden dengan {$sweetnessDesc}. Setiap buah dipetik pada tingkat kematangan optimal untuk memastikan daging buah penuh rasa, aroma yang harum, serta kesegaran yang bertahan lama hingga sampai ke meja makan Anda.\n\n"
            . "Kaya akan vitamin, serat pangan, dan antioksidan alami, buah ini sangat baik untuk menjaga imunitas harian keluarga, disajikan sebagai buah potong dingin, maupun diolah menjadi jus atau smoothie tanpa tambahan gula.\n\n"
            . "Dapatkan kualitas terbaik dengan harga Rp{$formattedPrice}/kg. Simpan di tempat sejuk atau lemari pendingin dalam wadah kering berventilasi agar kesegarannya tetap terjaga.";
    }
}