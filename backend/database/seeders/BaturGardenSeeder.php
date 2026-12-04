<?php

namespace Database\Seeders;

use App\Models\AiConsultation;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class BaturGardenSeeder extends Seeder
{
    public function run(): void
    {
        // ===== USERS =====
        $admin = User::create([
            'name'     => 'Admin BaturGarden',
            'email'    => 'admin@baturgarden.test',
            'password' => Hash::make('password123'),
            'role'     => 'admin',
            'phone'    => '081234567890',
            'address'  => 'Jl. Raya Kintamani No. 1, Bangli, Bali',
        ]);

        $buyer1 = User::create([
            'name'     => 'Kadek Suarjana',
            'email'    => 'kadek@example.com',
            'password' => Hash::make('password123'),
            'role'     => 'buyer',
            'phone'    => '081234567891',
            'address'  => 'Jl. Sunset Road No. 88, Kuta, Badung, Bali',
        ]);

        $buyer2 = User::create([
            'name'     => 'Ni Luh Putu Sari',
            'email'    => 'sari@example.com',
            'password' => Hash::make('password123'),
            'role'     => 'buyer',
            'phone'    => '081234567892',
            'address'  => 'Jl. Diponegoro No. 45, Denpasar Barat, Bali',
        ]);

        // ===== CATEGORIES =====
        $cats = [];
        $catData = [
            ['apel-pir', 'Apel & Pir', 'Apel dan pir renyah segar, cocok untuk camilan sehat, bekal sekolah, dan salad buah.'],
            ['pisang', 'Pisang', 'Aneka pisang matang pohon, manis dan kaya energi, dari pisang meja hingga pisang olahan.'],
            ['buah-tropis', 'Buah Tropis', 'Mangga, nanas, pepaya, semangka, melon, dan buah tropis segar penuh air khas Nusantara.'],
            ['jeruk-citrus', 'Jeruk & Citrus', 'Jeruk manis, jeruk nipis, dan lemon: segar, tinggi vitamin C, cocok untuk jus maupun masakan.'],
            ['anggur-beri', 'Anggur & Beri', 'Anggur, stroberi, dan blueberry segar untuk camilan, dessert, dan topping.'],
            ['premium-hampers', 'Buah Premium & Hampers', 'Buah impor eksklusif dan paket hampers pilihan untuk hadiah spesial.'],
        ];
        foreach ($catData as [$slug, $name, $desc]) {
            $cats[$slug] = Category::create(['name' => $name, 'slug' => $slug, 'description' => $desc]);
        }

        // ===== PRODUCTS =====
        // [kategori, nama, slug, deskripsi, kemanisan 1-5, harga/kg, stok kg]
        $productData = [
            // Apel & Pir
            ['apel-pir', 'Apel Fuji Premium', 'apel-fuji-premium', 'Apel Fuji renyah dan juicy dengan rasa manis berimbang, kulit merah merona. Favorit untuk camilan sehat dan bekal anak.', 4, 48000, 120],
            ['apel-pir', 'Apel Malang Manalagi', 'apel-malang-manalagi', 'Apel lokal Malang berkulit hijau kekuningan, manis segar dan renyah. Dipetik langsung dari kebun dataran tinggi.', 3, 35000, 150],
            ['apel-pir', 'Apel Hijau Granny Smith', 'apel-hijau-granny-smith', 'Apel hijau dengan rasa asam segar dan tekstur sangat renyah. Pas untuk salad, pie, dan jus detox.', 2, 52000, 70],
            ['apel-pir', 'Pir Century Segar', 'pir-century-segar', 'Pir berdaging renyah, manis lembut, dan kaya air. Menyegarkan dimakan dingin atau dijadikan campuran salad buah.', 4, 45000, 60],
            // Pisang
            ['pisang', 'Pisang Cavendish', 'pisang-cavendish', 'Pisang Cavendish matang merata, daging lembut dan manis. Kaya kalium, cocok untuk sarapan, smoothie, dan bekal olahraga.', 4, 22000, 200],
            ['pisang', 'Pisang Raja Bali', 'pisang-raja-bali', 'Pisang raja khas Bali dengan aroma wangi dan rasa manis legit. Nikmat dimakan langsung maupun digoreng.', 5, 28000, 100],
            ['pisang', 'Pisang Mas Kirana', 'pisang-mas-kirana', 'Pisang mungil super manis tanpa rasa sepat. Ukurannya pas untuk anak-anak dan MPASI.', 5, 30000, 80],
            // Buah Tropis
            ['buah-tropis', 'Mangga Harum Manis', 'mangga-harum-manis', 'Mangga harum manis berdaging tebal, aroma wangi, dan rasa manis pekat. Terbaik untuk dimakan langsung atau dibuat es mangga.', 5, 38000, 140],
            ['buah-tropis', 'Mangga Gedong Gincu', 'mangga-gedong-gincu', 'Mangga dengan semburat merah menawan, manis berserat halus, dan aroma khas. Cantik untuk sajian tamu.', 4, 45000, 80],
            ['buah-tropis', 'Nanas Madu Palembang', 'nanas-madu-palembang', 'Nanas madu berair banyak dengan rasa manis segar rendah gatal. Cocok untuk jus, rujak, dan masakan.', 4, 18000, 110],
            ['buah-tropis', 'Pepaya California', 'pepaya-california', 'Pepaya berdaging oranye tebal, manis lembut, dan baik untuk pencernaan. Enak untuk sarapan dan smoothie.', 4, 15000, 130],
            ['buah-tropis', 'Semangka Merah Non-Biji', 'semangka-merah-non-biji', 'Semangka merah renyah tanpa biji, sangat berair dan manis. Penghilang dahaga terbaik di cuaca panas.', 5, 14000, 160],
            ['buah-tropis', 'Melon Golden', 'melon-golden', 'Melon kuning keemasan berdaging tebal dan manis harum. Segar disajikan dingin atau dibuat jus.', 5, 25000, 90],
            ['buah-tropis', 'Alpukat Mentega', 'alpukat-mentega', 'Alpukat berdaging tebal, lembut seperti mentega, dan gurih legit. Pas untuk jus, salad, dan toast.', 3, 40000, 70],
            ['buah-tropis', 'Buah Naga Merah', 'buah-naga-merah', 'Buah naga daging merah menyala, manis segar, kaya serat dan antioksidan. Cantik untuk smoothie bowl.', 3, 32000, 100],
            // Jeruk & Citrus
            ['jeruk-citrus', 'Jeruk Kintamani Bali Segar', 'jeruk-kintamani-bali-segar', 'Dipetik dari lereng Gunung Batur, Kintamani. Perpaduan manis alami dan asam segar khas pegunungan Bali dengan aroma kulit harum.', 3, 32000, 150],
            ['jeruk-citrus', 'Jeruk Santang Madu Garut', 'jeruk-santang-madu-garut', 'Jeruk santang madu dengan rasa manis seperti madu, tanpa biji, dan kulit mudah dikupas bahkan oleh anak-anak.', 5, 45000, 120],
            ['jeruk-citrus', 'Jeruk Nipis Segar Lokal', 'jeruk-nipis-segar-lokal', 'Jeruk nipis hijau segar penuh air. Wajib ada di dapur untuk soto, sambal matah, marinade ikan, hingga es jeruk nipis.', 1, 20000, 180],
            ['jeruk-citrus', 'Lemon Import California', 'lemon-import-california', 'Lemon kuning cerah berkulit tebal dengan aroma citrus tajam. Ideal untuk infused water, teh lemon, dan kue.', 1, 55000, 48],
            // Anggur & Beri
            ['anggur-beri', 'Anggur Merah Seedless', 'anggur-merah-seedless', 'Anggur merah tanpa biji, bulir renyah dan manis berair. Praktis jadi camilan atau pelengkap cheese board.', 5, 95000, 55],
            ['anggur-beri', 'Anggur Hijau Shine Muscat', 'anggur-hijau-shine-muscat', 'Anggur hijau berbulir besar dengan aroma muscat harum, kulit tipis bisa dimakan, manis maksimal.', 5, 140000, 30],
            ['anggur-beri', 'Stroberi Segar Lembang', 'stroberi-segar-lembang', 'Stroberi merah merona dari Lembang, manis-asam segar dan harum. Pas untuk dessert, jus, dan topping kue.', 4, 70000, 40],
            ['anggur-beri', 'Blueberry Import', 'blueberry-import', 'Blueberry segar kaya antioksidan dengan rasa manis-asam yang seimbang. Cocok untuk yoghurt, oatmeal, dan pancake.', 3, 180000, 18],
            // Premium & Hampers
            ['premium-hampers', 'Kiwi Gold New Zealand', 'kiwi-gold-new-zealand', 'Kiwi berdaging kuning keemasan, manis lembut rendah asam, dan tinggi vitamin C. Mewah untuk hadiah sehat.', 4, 110000, 35],
            ['premium-hampers', 'Jeruk Dekopon Jepang (Sumo)', 'jeruk-dekopon-jepang-sumo', 'Jeruk paling mewah dengan jambul khas di atas. Ukuran jumbo, tanpa biji, bulir renyah dan sangat manis.', 5, 125000, 12],
            ['premium-hampers', 'Paket Hampers Buah Segar Batur', 'paket-hampers-buah-segar-batur', 'Kombinasi eksklusif 3 kg buah pilihan (apel Fuji, jeruk Santang Madu, dan anggur merah) dalam kotak rotan lengkap dengan kartu ucapan.', 5, 185000, 9],
            ['premium-hampers', 'Paket Hampers Buah Tropis', 'paket-hampers-buah-tropis', 'Parsel buah tropis segar berisi mangga, melon, pisang raja, dan buah naga dalam keranjang anyaman cantik.', 5, 150000, 14],
        ];

        $prod = [];
        foreach ($productData as [$catSlug, $name, $slug, $desc, $sweet, $price, $stock]) {
            $prod[$slug] = Product::create([
                'category_id'     => $cats[$catSlug]->id,
                'name'            => $name,
                'slug'            => $slug,
                'description'     => $desc,
                'sweetness_level' => $sweet,
                'price_per_kg'    => $price,
                'stock_kg'        => $stock, // stok < 15 sengaja ada agar muncul di alert stok menipis admin
                'image_path'      => null,
            ]);
        }

        // ===== SAMPLE ORDERS =====
        // Total & subtotal dihitung dari harga produk agar selalu konsisten.
        $makeOrder = function (User $buyer, string $invoice, string $status, string $payment, $createdAt, array $items) use ($prod) {
            $total = 0;
            foreach ($items as [$slug, $qty]) {
                $total += $prod[$slug]->price_per_kg * $qty;
            }

            $order = Order::create([
                'user_id'          => $buyer->id,
                'invoice_number'   => $invoice,
                'total_price'      => $total,
                'status'           => $status,
                'shipping_address' => $buyer->address,
                'payment_method'   => $payment,
                'created_at'       => $createdAt,
            ]);

            foreach ($items as [$slug, $qty]) {
                OrderItem::create([
                    'order_id'    => $order->id,
                    'product_id'  => $prod[$slug]->id,
                    'quantity_kg' => $qty,
                    'subtotal'    => $prod[$slug]->price_per_kg * $qty,
                ]);
            }

            return $order;
        };

        $makeOrder($buyer1, 'INV-BG-000101', 'completed', 'bank_transfer', now()->subDays(18), [
            ['apel-fuji-premium', 2],
            ['pisang-cavendish', 2],
        ]);
        $makeOrder($buyer2, 'INV-BG-000102', 'completed', 'ewallet', now()->subDays(7), [
            ['mangga-harum-manis', 3],
            ['jeruk-santang-madu-garut', 2],
        ]);
        $makeOrder($buyer1, 'INV-BG-000103', 'shipped', 'bank_transfer', now()->subDays(2), [
            ['paket-hampers-buah-segar-batur', 1],
        ]);
        $makeOrder($buyer2, 'INV-BG-000104', 'pending', 'cash_on_delivery', now(), [
            ['anggur-merah-seedless', 1],
            ['semangka-merah-non-biji', 2],
        ]);

        // ===== SAMPLE AI CONSULTATION =====
        AiConsultation::create([
            'user_id'                 => $buyer1->id,
            'prompt'                  => 'Buah paling manis untuk anak-anak',
            'ai_response'             => 'Untuk anak-anak, saya merekomendasikan Pisang Mas Kirana, Mangga Harum Manis, dan Jeruk Santang Madu Garut karena manis alami, lembut, dan mudah dimakan.',
            'recommended_product_ids' => [
                $prod['pisang-mas-kirana']->id,
                $prod['mangga-harum-manis']->id,
                $prod['jeruk-santang-madu-garut']->id,
            ],
        ]);
    }
}
