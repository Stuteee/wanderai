const cityToIata: Record<string, string> = {
  'tokyo': 'TYO', 'japan': 'TYO',
  'paris': 'PAR', 'france': 'PAR',
  'london': 'LON', 'uk': 'LON',
  'new york': 'NYC', 'nyc': 'NYC',
  'dubai': 'DXB',
  'singapore': 'SIN',
  'mumbai': 'BOM', 'bombay': 'BOM',
  'delhi': 'DEL', 'new delhi': 'DEL',
  'bangalore': 'BLR', 'bengaluru': 'BLR',
  'bangkok': 'BKK', 'thailand': 'BKK',
  'bali': 'DPS', 'indonesia': 'CGK',
  'sydney': 'SYD', 'australia': 'SYD',
  'amsterdam': 'AMS',
  'rome': 'ROM', 'italy': 'ROM',
  'barcelona': 'BCN', 'spain': 'MAD',
  'istanbul': 'IST',
  'berlin': 'BER', 'germany': 'BER',
  'toronto': 'YTO', 'canada': 'YTO',
  'los angeles': 'LAX',
  'miami': 'MIA',
  'chicago': 'CHI',
  'hong kong': 'HKG',
  'seoul': 'SEL', 'korea': 'SEL',
  'kuala lumpur': 'KUL', 'malaysia': 'KUL',
}

export function getCityIataCode(destination: string): string {
  const lower = destination.toLowerCase()
  for (const [key, code] of Object.entries(cityToIata)) {
    if (lower.includes(key)) return code
  }
  return destination.slice(0, 3).toUpperCase()
}
