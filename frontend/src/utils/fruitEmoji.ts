// Pilih emoji buah berdasarkan nama produk (dipakai saat produk belum punya foto).
const FRUIT_EMOJI: [string[], string][] = [
  [['apel'], '🍎'],
  [['pisang'], '🍌'],
  [['mangga', 'mangoes'], '🥭'],
  [['anggur', 'grape'], '🍇'],
  [['semangka'], '🍉'],
  [['melon'], '🍈'],
  [['strawberry', 'stroberi'], '🍓'],
  [['blueberry'], '🫐'],
  [['nanas'], '🍍'],
  [['kelapa'], '🥥'],
  [['alpukat', 'avocado'], '🥑'],
  [['pir ', 'pear'], '🍐'],
  [['persik', 'peach'], '🍑'],
  [['ceri', 'cherry'], '🍒'],
  [['kiwi'], '🥝'],
  [['lemon', 'nipis'], '🍋'],
  [['jeruk', 'dekopon', 'sunkist', 'mandarin'], '🍊'],
  [['pepaya', 'jambu', 'naga', 'manggis', 'salak', 'durian', 'rambutan'], '🍈'],
  [['hampers', 'paket', 'parsel'], '🧺'],
]

export function fruitEmoji(name?: string | null): string {
  const n = (name || '').toLowerCase()
  for (const [keys, emoji] of FRUIT_EMOJI) {
    if (keys.some((k) => n.includes(k))) return emoji
  }
  return '🍎'
}
