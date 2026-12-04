import { Link } from 'react-router-dom'
import { Apple, MapPin, Phone, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-darkslate text-gray-300 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Apple className="h-7 w-7 text-citrus" />
              <span className="text-lg font-bold text-white">BaturGarden</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              E-commerce buah segar pilihan: apel, pisang, mangga, jeruk, anggur, dan banyak lagi, langsung dari kebun lokal dan impor. Dilengkapi AI Fruit Sommelier.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Kontak Kebun & Kantor</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2"><MapPin size={16} className="text-citrus" /> Jl. Raya Kintamani, Bangli, Bali</li>
              <li className="flex items-center gap-2"><Phone size={16} className="text-citrus" /> +62 812-3456-7890</li>
              <li className="flex items-center gap-2"><Mail size={16} className="text-citrus" /> hello@baturgarden.test</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Tautan Cepat</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-citrus transition">Beranda & AI Sommelier</Link></li>
              <li><Link to="/catalog" className="hover:text-citrus transition">Katalog Buah Segar</Link></li>
              <li><Link to="/dashboard" className="hover:text-citrus transition">Dashboard Pembeli</Link></li>
              <li><Link to="/login" className="hover:text-citrus transition">Masuk / Daftar</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-6 text-center text-xs text-gray-500">
          &copy; {new Date().getFullYear()} BaturGarden. Segar Alami dari Kebun ke Rumah Anda.
        </div>
      </div>
    </footer>
  )
}
