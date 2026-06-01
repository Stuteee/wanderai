'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'

const chatMessages = [
  {
    role: 'user',
    text: 'I want to visit Tokyo for 5 days in April, budget around $1500',
  },
  {
    role: 'assistant',
    text: 'Great choice! Tokyo in April is magical — cherry blossoms! Let me plan that for you... 🌸',
  },
  {
    role: 'user',
    text: 'I love street food, temples, and I want one day trip outside the city',
  },
  {
    role: 'assistant',
    text: "Perfect! I'll include Senso-ji, Shibuya, Tsukiji outer market, and a day trip to Nikko. Generating your itinerary now...",
  },
]

const tourCards = [
  {
    id: 'tokyo-neon',
    title: 'Tokyo Neon & Temples',
    rating: '5.0',
    price: '$150/person',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
    tag: 'POPULAR',
    desc: 'Immerse yourself in Tokyo\'s dual worlds of ancient shrines and futuristic skyscrapers. Experience Senso-ji Temple at dawn, sample fresh street food at Tsukiji, navigate Shibuya, and explore digital art at teamLab.',
    interests: 'history,food,photo,nature',
    priceNum: 150,
    itinerary: [
      { time: '08:00 AM', activity: 'Senso-ji Temple Tour', desc: 'Beat the crowds to visit Tokyo\'s oldest and most iconic Buddhist temple in historic Asakusa.', icon: '🏛️' },
      { time: '10:30 AM', activity: 'Tsukiji Street Food Feast', desc: 'Sample freshly grilled wagyu, tamagoyaki egg omelets, and fresh sashimi in the outer market stalls.', icon: '🍣' },
      { time: '01:00 PM', activity: 'Shibuya Crossing Walk', desc: 'Experience the pulse of Shibuya, followed by panoramic skyscraper views from Shibuya Sky observatory.', icon: '🚶' },
      { time: '03:30 PM', activity: 'teamLab Planets Digital Art', desc: 'Walk through water and giant floating flowers inside this stunning immersive digital art museum.', icon: '🎨' },
      { time: '07:00 PM', activity: 'Izakaya Dining Experience', desc: 'Conclude the day with local yakitori skewers, sake, and gyoza inside a retro lantern-lit alley.', icon: '🍶' }
    ]
  },
  {
    id: 'amalfi-coast',
    title: 'Amalfi Coast & Positano',
    rating: '4.9',
    price: '$210/person',
    image: 'https://images.unsplash.com/photo-1499696010180-025ef6e1a8f9?auto=format&fit=crop&w=600&q=80',
    tag: 'RECOMMENDED',
    desc: 'Cruise along Europe\'s most spectacular coastline, hike rustic clifftop trails, walk through terraced lemon groves, and dine on fresh seafood looking out over the blue Mediterranean.',
    interests: 'beach,food,nature,photo',
    priceNum: 210,
    itinerary: [
      { time: '09:00 AM', activity: 'Yacht Cruise Departure', desc: 'Board a luxury wooden yacht in Amalfi and sail along dramatic vertical cliffs and sea grottoes.', icon: '⛵' },
      { time: '11:00 AM', activity: 'Swim at Furore Fjord', desc: 'Anchor inside a hidden gorge for a refreshing swim in crystal clear turquoise Mediterranean waters.', icon: '🏊' },
      { time: '12:30 PM', activity: 'Seafood Lunch in Positano', desc: 'Dine on fresh handmade Scialatielli pasta with clams on a beachfront terrace looking out over colorful cascading villas.', icon: '🍝' },
      { time: '03:00 PM', activity: 'Lemon Grove Tour', desc: 'Walk through terraced family lemon groves in Ravello, concluding with fresh homemade Limoncello.', icon: '🍋' },
      { time: '05:30 PM', activity: 'Villa Rufolo Gardens Sunset', desc: 'Explore historic clifftop gardens during sunset, listening to classical music echoing over the sea.', icon: '🌅' }
    ]
  },
  {
    id: 'balloon-ride',
    title: 'Cappadocia Balloon Sunrise',
    rating: '5.0',
    price: '$180/person',
    image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=600&q=80',
    tag: 'MUST DO',
    desc: 'Soar above Cappadocia\'s volcanic fairy chimneys in a hot air balloon during the magical golden hour of sunrise. Celebrate your descent with champagne and certificates.',
    interests: 'nature,photo,adventure',
    priceNum: 180,
    itinerary: [
      { time: '04:30 AM', activity: 'Hotel Pickup & Transfer', desc: 'Convenient early morning pickup from your hotel by executive shuttle.', icon: '🚐' },
      { time: '05:15 AM', activity: 'Pre-flight Buffet', desc: 'Enjoy fresh Anatolian pastries, coffee, and tea at the balloon base launch site.', icon: '☕' },
      { time: '05:45 AM', activity: 'Inflation & Liftoff', desc: 'Board the basket, watch the massive burners inflate the envelope, and rise into the dawn.', icon: '🎈' },
      { time: '06:00 AM', activity: 'Golden Hour Flight', desc: 'Float smoothly over Goreme, Pigeon Valley, and Love Valley as the sun breaks the horizon.', icon: '🌅' },
      { time: '07:00 AM', activity: 'Champagne Toast & Medals', desc: 'A traditional landing celebration with bubbles and personalized flight certificates.', icon: '🥂' }
    ]
  },
  {
    id: 'paris-art',
    title: 'Paris Art & Pastry Walk',
    rating: '4.8',
    price: '$95/person',
    image: 'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=600&q=80',
    tag: 'CULTURE',
    desc: 'Unlock Paris through its finest assets: world-class museum masterpieces, vintage cafés, artisan macaron workshops, and sunset scenic walks along the banks of the Seine.',
    interests: 'art,food,photo,history',
    priceNum: 95,
    itinerary: [
      { time: '09:30 AM', activity: 'Louvre Masterpieces Entry', desc: 'Skip-the-line guided entrance focusing on the Mona Lisa, Venus de Milo, and French masters.', icon: '🏛️' },
      { time: '12:00 PM', activity: 'Montmartre Bistro Lunch', desc: 'Enjoy duck confit and French onion soup inside a charming historic café in the heart of Montmartre.', icon: '🍲' },
      { time: '02:00 PM', activity: 'Artisan Macaron Masterclass', desc: 'Join a professional French pastry chef to bake and pipe delicate macarons in a private studio.', icon: '🧁' },
      { time: '04:30 PM', activity: 'Seine River Cruise Walk', desc: 'Walk along the historic banks of the Seine, browsing vintage booksellers (bouquinistes) and monuments.', icon: '🗼' },
      { time: '06:30 PM', activity: 'Eiffel Tower Sunset Picnic', desc: 'Sit on the lawns of Champ de Mars with a platter of French cheeses, fresh baguettes, and organic wine.', icon: '🍷' }
    ]
  },
]

const stayCards = [
  {
    id: 'stone-arch',
    title: 'Stone Arch Guesthouse',
    location: 'Göreme, Cappadocia, Turkey',
    city: 'Cappadocia',
    price: '$220',
    priceNum: 220,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80',
    interests: 'nature,photo,adventure',
    desc: 'Experience the volcanic luxury of Anatolia. Stay inside suites hand-carved directly into prehistoric stone fairy chimneys, featuring cozy heated stone floors, cave bathtubs, and panoramic terraces looking out over rising sunrises filled with hundreds of hot air balloons.'
  },
  {
    id: 'riad-fenn',
    title: 'Riad El Fenn',
    location: 'Medina, Marrakech, Morocco',
    city: 'Marrakech',
    price: '$310',
    priceNum: 310,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=600&q=80',
    interests: 'history,food,photo',
    desc: 'A gorgeous oasis in the heart of Marrakech Medina. Riad El Fenn features mid-century contemporary art, vibrant hand-mixed plaster walls, traditional Moorish archways, three central courtyards with lush pools, and a 7,000-square-foot rooftop terrace offering views of the Atlas Mountains.'
  },
  {
    id: 'sextantio-albergo',
    title: 'Sextantio Albergo Diffuso',
    location: 'Santo Stefano di Sessanio, Italy',
    city: 'Santo Stefano',
    price: '$280',
    priceNum: 280,
    rating: '5.0',
    image: 'https://images.unsplash.com/photo-1499696010180-025ef6e1a8f9?auto=format&fit=crop&w=600&q=80',
    interests: 'history,nature,wellness',
    desc: 'Immerse yourself in medieval life. Located in a fortified Abruzzo mountain village, this "scattered hotel" features ancient stone rooms restored with local materials, open hearth fireplaces, custom wool fabrics, and cellars serving organic, historic regional breakfasts.'
  },
  {
    id: 'kyoto-machiya',
    title: 'Traditional Kyoto Machiya',
    location: 'Gion District, Kyoto, Japan',
    city: 'Kyoto',
    price: '$250',
    priceNum: 250,
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
    interests: 'history,wellness,spiritual',
    desc: 'Stay inside a beautifully restored wooden merchant townhouse. This authentic Gion machiya contains woven tatami mats, sliding shoji paper screens, luxury futons, and an open cypress bathtub (hinoki) overlooking a quiet, landscaped moss garden filled with stone lanterns.'
  }
]

const valueItems = [
  {
    icon: '✈️',
    title: 'PRIVATE TRANSFERS',
    desc: 'Door-to-door airport pickups with local drivers.',
  },
  {
    icon: '🔔',
    title: 'INSTANT CONFIRMATION',
    desc: 'Reserve your spot in seconds — no hidden steps.',
  },
  {
    icon: '🧭',
    title: 'EXPERT LOCAL GUIDES',
    desc: 'Travel with certified guides who know the land inside-out.',
  },
  {
    icon: '🏷️',
    title: 'SEASONAL OFFERS',
    desc: 'Get notified about flash deals and last-minute discounts.',
  },
]

const articles = [
  {
    id: 'sakura-tokyo',
    title: 'Chasing Cherry Blossoms in Tokyo',
    desc: 'THE ULTIMATE GUIDE TO FINDING QUIET SAKURA SPOTS ACROSS TOKYO.',
    tags: ['OUTDOORS', 'NATURE', '8 MIN'],
    image: 'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=400&q=80',
    destination: 'Tokyo',
    interests: 'nature,photo',
    fullText: 'Chasing cherry blossoms (Sakura) in Tokyo is a lifelong dream for many. While famous locations like Shinjuku Gyoen and Ueno Park are stunning, they can be crowded. In this guide, we reveal Tokyo\'s hidden sakura spots. Take a stroll along the Meguro River early in the morning, or picnic at Yoyogi Park under the falling pink petals. For a truly unique experience, rent a rowboat at Chidorigafuchi Moat and paddle beneath branches bowing over the water. Timing is everything: blossoms usually peak in late March to early April. Make sure to pack a picnic blanket and check the blossom forecast daily!'
  },
  {
    id: 'souks-marrakech',
    title: 'Street Food Odyssey in Marrakech',
    desc: 'TASTE YOUR WAY THROUGH BUSTLING SOUKS, SPICES, AND ROOFTOPS.',
    tags: ['CUISINE', 'CULTURE', '7 MIN'],
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80',
    destination: 'Marrakech',
    interests: 'food,history',
    fullText: 'Marrakech\'s Jemaa el-Fnaa square transforms at dusk into a massive open-air dining hall filled with smoke, aromas, and storytellers. Try Tanjia Marrakchia, a slow-cooked lamb stew seasoned with saffron and cumin, baked in clay pots inside communal bathhouse furnaces. For dessert, wander the souks to find sweet chebakia cookies drizzled with honey and sesame. Finish your evening sipping fresh mint tea on a rooftop café overlooking the glowing lanterns of the Medina. Remember, look for stalls with the longest queues of locals — that is where the real culinary magic happens.'
  },
  {
    id: 'hike-amalfi',
    title: 'Hiking the Path of the Gods',
    desc: 'ESCAPE THE BEACH CROWDS AND HIKING HIGH ABOVE THE SEA.',
    tags: ['HIKING', 'ADVENTURE', '9 MIN'],
    image: 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=400&q=80',
    destination: 'Amalfi Coast',
    interests: 'adventure,nature,photo',
    fullText: 'The Sentiero degli Dei (Path of the Gods) is a breathtaking cliffside trail that stretches from Bomerano to Nocelle, offering panoramic views of the Amalfi Coast and the island of Capri. As you hike through terraced vineyards and historic stone huts, you will feel suspended between the sky and the sea. The trail is moderate, taking about 3 to 4 hours to complete. We recommend starting early in the morning to avoid the midday sun and packing a picnic lunch of fresh local mozzarella and tomatoes to enjoy at the midway scenic overlook. Don\'t forget your camera — this is one of Europe\'s most photogenic hikes.'
  },
]

export default function Home() {
  const router = useRouter()
  const { showToast } = useToast()
  const [visibleMessages, setVisibleMessages] = useState(0)
  const [showItinerary, setShowItinerary] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState('')

  // Tour itinerary modal states
  const [selectedTour, setSelectedTour] = useState<typeof tourCards[0] | null>(null)
  const [bookingStep, setBookingStep] = useState<'details' | 'form' | 'success'>('details')
  const [bookingDate, setBookingDate] = useState('')
  const [bookingTravelers, setBookingTravelers] = useState(2)
  const [bookingLoading, setBookingLoading] = useState(false)

  // Stay modal states
  const [selectedStay, setSelectedStay] = useState<typeof stayCards[0] | null>(null)
  const [stayBookingStep, setStayBookingStep] = useState<'details' | 'form' | 'success'>('details')
  const [stayBookingDate, setStayBookingDate] = useState('')
  const [stayBookingNights, setStayBookingNights] = useState(3)
  const [stayBookingGuests, setStayBookingGuests] = useState(2)
  const [stayBookingLoading, setStayBookingLoading] = useState(false)

  // Article modal states
  const [selectedArticle, setSelectedArticle] = useState<typeof articles[0] | null>(null)

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem('local_user')
      if (rawUser) {
        const u = JSON.parse(rawUser)
        setIsLoggedIn(true)
        setUserName(u.fullName || u.email.split('@')[0])
      }
    } catch {
      // ignore
    }

    let index = 0
    const interval = window.setInterval(() => {
      index += 1
      if (index <= chatMessages.length) {
        setVisibleMessages(index)
      }
      if (index === chatMessages.length) {
        window.clearInterval(interval)
        window.setTimeout(() => setShowItinerary(true), 500)
      }
    }, 2000)

    return () => window.clearInterval(interval)
  }, [])

  // Smooth scroll handler
  const scrollToTours = (e: React.MouseEvent) => {
    e.preventDefault()
    document.getElementById('tours')?.scrollIntoView({ behavior: 'smooth' })
  }

  // Handle tour booking submission
  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault()
    if (!bookingDate) {
      showToast({ message: 'Please select a preferred date for the tour.', type: 'warning' })
      return
    }
    setBookingLoading(true)
    setTimeout(() => {
      setBookingLoading(false)
      setBookingStep('success')
      showToast({ message: `Successfully booked "${selectedTour?.title}"!`, type: 'success' })
    }, 1200)
  }

  // Handle tour customization transition
  const handleCustomiseTour = (tour: typeof tourCards[0]) => {
    setSelectedTour(null) // Close modal
    router.push(`/trip/new?destination=${encodeURIComponent(tour.title.split(' & ')[0])}&tour=${encodeURIComponent(tour.title)}&interests=${tour.interests}&budget=${tour.priceNum}`)
  }

  // Handle stay booking submission
  const handleConfirmStayBooking = (e: React.FormEvent) => {
    e.preventDefault()
    if (!stayBookingDate) {
      showToast({ message: 'Please select a check-in date.', type: 'warning' })
      return
    }
    setStayBookingLoading(true)
    setTimeout(() => {
      setStayBookingLoading(false)
      setStayBookingStep('success')
      showToast({ message: `Successfully booked "${selectedStay?.title}"!`, type: 'success' })
    }, 1200)
  }

  // Handle stay customization transition
  const handleCustomiseStay = (stay: typeof stayCards[0]) => {
    setSelectedStay(null) // Close modal
    router.push(`/trip/new?destination=${encodeURIComponent(stay.city)}&interests=${stay.interests}&budget=${stay.priceNum}&tour=${encodeURIComponent("Stay at " + stay.title)}`)
  }

  // Handle article-based trip booking
  const handleBookFromArticle = (article: typeof articles[0]) => {
    setSelectedArticle(null) // Close modal
    router.push(`/trip/new?destination=${encodeURIComponent(article.destination)}&interests=${article.interests}&tour=${encodeURIComponent("Inspired by " + article.title)}`)
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 selection:bg-blue-100">
      {/* Elegant Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200/50 bg-stone-50/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-8">
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold tracking-widest text-stone-600">
            <a href="#tours" onClick={scrollToTours} className="hover:text-stone-900 transition">TOURS</a>
            <a href="#stays" className="hover:text-stone-900 transition">STAYS</a>
            <a href="#insights" className="hover:text-stone-900 transition">INSIGHTS</a>
            <a href="#ai-planner" className="hover:text-stone-900 transition">AI PLANNER</a>
          </nav>

          <Link href="/" className="font-serif text-2xl tracking-tight text-stone-900 font-light hover:opacity-80 transition">
            wander.ai
          </Link>

          <div className="flex items-center gap-4 text-xs font-semibold tracking-widest text-stone-600">
            <span className="cursor-pointer hover:text-stone-900 transition">EN</span>
            {isLoggedIn ? (
              <Link href="/dashboard" className="rounded-full bg-stone-900 px-4 py-2 text-[10px] font-semibold text-white tracking-widest hover:bg-stone-800 transition">
                DASHBOARD
              </Link>
            ) : (
              <Link href="/auth/login" className="hover:text-stone-900 transition">
                LOG IN
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[85vh] w-full overflow-hidden bg-stone-950">
        <img
          src="https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1600&q=80"
          alt="World Sunset Landscape"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 scale-105"
          style={{ animation: 'slide-up 20s ease-out forwards' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/35 to-stone-950/20" />
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span className="text-[10px] sm:text-xs font-bold tracking-[0.3em] text-blue-400 uppercase mb-4 animate-pulse">
            AI-powered travel companion
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl md:text-8xl text-white font-light tracking-tight max-w-5xl leading-[1.05]">
            Craft Your Next <br />
            <span className="text-vibrant-gradient bg-clip-text text-transparent font-extrabold font-sans">Extraordinary</span> Journey
          </h1>
          <p className="mt-6 text-stone-200 font-light tracking-widest text-xs sm:text-sm max-w-2xl uppercase">
            Personalized itineraries, authentic local stays, and curated world tours — planned instantly by AI.
          </p>
          
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/trip/new"
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-xs font-bold tracking-widest text-white uppercase shadow-lg hover:shadow-blue-500/20 hover:scale-105 active:scale-95 transition duration-300"
            >
              Plan Custom Trip
            </Link>
            <a
              href="#tours"
              onClick={scrollToTours}
              className="inline-flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-8 py-3.5 text-xs font-bold tracking-widest text-white uppercase shadow-lg hover:bg-white/20 hover:scale-105 active:scale-95 transition duration-300"
            >
              Explore Tours
            </a>
          </div>
        </div>
      </section>

      {/* Top Values Section */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-8 border-b border-stone-200/50">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-900">
              Why travel with WanderAI?
            </h2>
          </div>
          <div>
            <p className="text-xs tracking-wider text-stone-500 font-semibold max-w-sm uppercase">
              ENJOY EXCLUSIVE PERKS AND SEAMLESS EXPERIENCES FROM DAY ONE.
            </p>
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {valueItems.map((item, idx) => (
            <article key={idx} className="border-l border-stone-200 pl-6 py-4 hover:border-blue-600 transition-colors duration-300">
              <span className="text-2xl" role="img" aria-label={item.title}>
                {item.icon}
              </span>
              <h3 className="mt-4 text-xs font-bold tracking-widest text-stone-900 uppercase">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-stone-600 font-light leading-relaxed">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Watch WanderAI Build live */}
      <section id="ai-planner" className="mx-auto max-w-7xl px-6 py-24 sm:px-8 border-b border-stone-200/50">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <span className="text-[10px] font-bold tracking-[0.25em] text-blue-600 uppercase">
              COHESIVE TRIP ENGINE
            </span>
            <h2 className="mt-4 font-serif text-3xl sm:text-5xl font-light leading-tight text-stone-900">
              Watch WanderAI build details live
            </h2>
            <p className="mt-6 text-sm text-stone-600 font-light leading-relaxed max-w-lg">
              Describe your dream trip in plain English. Our integrated system compiles your wishes, writes local plans, tracks budgets automatically, and places spots on a high-fidelity interactive map.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/trip/new"
                className="inline-flex rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3.5 text-xs font-bold tracking-widest text-white uppercase hover:scale-105 transition duration-300"
              >
                Plan custom trip
              </Link>
              <a
                href="#tours"
                onClick={scrollToTours}
                className="inline-flex rounded-full border-2 border-blue-600 px-6 py-3.5 text-xs font-bold tracking-widest text-blue-600 uppercase hover:bg-blue-50 transition duration-300"
              >
                Explore tours
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-stone-900 p-4 shadow-xl sm:p-5">
            <div className="rounded-2xl bg-stone-950 p-4 sm:p-6 min-h-[320px] flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center gap-2 border-b border-stone-800 pb-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-700" />
                  <span className="ml-2 text-[10px] font-semibold tracking-widest text-stone-500 uppercase">WanderAI Live Simulator</span>
                </div>

                <div className="space-y-4">
                  {chatMessages.slice(0, visibleMessages).map((message, index) => (
                    <div
                      key={index}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                          message.role === 'user'
                            ? 'bg-blue-600 text-white font-medium'
                            : 'bg-stone-850 text-white font-light border border-stone-800'
                        }`}
                      >
                        {message.text}
                      </div>
                    </div>
                  ))}

                  {showItinerary ? (
                    <div className="rounded-2xl border border-blue-500/30 bg-blue-950/20 p-4 text-stone-100 shadow-md">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                            Itinerary generated
                          </p>
                          <h3 className="mt-1 text-sm font-semibold text-white">
                            Tokyo 5-Day Adventure
                          </h3>
                        </div>
                        <div className="rounded-full bg-white/10 px-3 py-1 text-[9px] font-bold tracking-widest text-white/80 uppercase">
                          $1,480 est.
                        </div>
                      </div>

                      <div className="mt-4 grid gap-2 text-[11px] text-stone-300">
                        <div className="rounded-xl bg-stone-900/80 px-3 py-2 border border-stone-800">
                          🌸 Day 1: Senso-ji & historic Asakusa, ramen tasting.
                        </div>
                        <div className="rounded-xl bg-stone-900/80 px-3 py-2 border border-stone-800">
                          🍜 Day 2: Tsukiji breakfast, teamLab Planets, Ginza.
                        </div>
                        <div className="rounded-xl bg-stone-900/80 px-3 py-2 border border-stone-800">
                          🗻 Day 3: Day excursion to Mt. Fuji & Lake Kawaguchiko.
                        </div>
                      </div>
                    </div>
                  ) : (
                    visibleMessages === chatMessages.length && (
                      <div className="flex items-center gap-2 px-2 py-2 text-xs text-stone-550">
                        <span className="h-2 w-2 animate-ping rounded-full bg-blue-500" />
                        Generating detailed itinerary items...
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* "Choose your tour" Section */}
      <section id="tours" className="mx-auto max-w-7xl px-6 py-20 sm:px-8 border-b border-stone-200/50 bg-stone-50">
        <div className="mb-12">
          <span className="text-[10px] font-bold tracking-[0.25em] text-stone-500 uppercase">Curated Experiences</span>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-light text-stone-900">
            Choose your tour
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {tourCards.map((card, idx) => (
            <article
              key={idx}
              onClick={() => {
                setSelectedTour(card)
                setBookingStep('details')
                setBookingDate('')
                setBookingTravelers(2)
              }}
              className="group relative cursor-pointer overflow-hidden rounded-3xl bg-white border border-stone-200/50 p-3 shadow-sm hover:shadow-lg hover:border-blue-450/40 transition duration-300 transform hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-stone-100">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover object-center group-hover:scale-105 transition duration-500"
                />
                
                {/* Score badge in top-right */}
                <div className="absolute right-3 top-3 rounded-md bg-blue-600 px-2 py-1 text-[9px] font-bold text-white tracking-widest shadow-sm">
                  ★ {card.rating}
                </div>

                {card.tag && (
                  <div className="absolute left-3 top-3 rounded-md bg-rose-500 px-2 py-1 text-[8px] font-bold text-white tracking-widest uppercase">
                    {card.tag}
                  </div>
                )}

                <div className="absolute inset-0 flex items-center justify-center bg-stone-950/45 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="rounded-full bg-white px-5 py-2 text-[10px] font-bold tracking-widest text-stone-900 uppercase shadow-md hover:scale-105 active:scale-95 transition">
                    View Itinerary
                  </span>
                </div>
              </div>

              <div className="mt-4 px-1 pb-2 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900 group-hover:text-blue-600 transition">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500 font-light">
                    Guided world experiences
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-stone-900">{card.price}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Tour Itinerary Modal */}
      {selectedTour && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-3xl bg-white border border-stone-200 shadow-2xl flex flex-col animate-slide-up">
            {/* Header section with image */}
            <div className="relative h-48 w-full overflow-hidden bg-stone-900 flex-shrink-0">
              <img
                src={selectedTour.image}
                alt={selectedTour.title}
                className="h-full w-full object-cover object-center opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
              
              <button
                type="button"
                onClick={() => setSelectedTour(null)}
                className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition"
                aria-label="Close details"
              >
                ✕
              </button>

              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-rose-500 px-2 py-0.5 text-[8px] font-bold tracking-widest uppercase">
                    {selectedTour.tag}
                  </span>
                  <span className="text-xs font-bold text-blue-300">★ {selectedTour.rating}</span>
                </div>
                <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                  {selectedTour.title}
                </h3>
              </div>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8">
              {bookingStep === 'details' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest">About the Experience</h4>
                    <p className="mt-2 text-sm text-stone-600 font-light leading-relaxed">
                      {selectedTour.desc}
                    </p>
                  </div>

                  <div className="border-t border-stone-100 pt-6">
                    <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-4">Tour Itinerary & Timeline</h4>
                    <div className="space-y-5">
                      {selectedTour.itinerary.map((item, idx) => (
                        <div key={idx} className="flex gap-4 items-start relative">
                          {/* Vertical connect line */}
                          {idx < selectedTour.itinerary.length - 1 && (
                            <div className="absolute left-[15px] top-8 bottom-[-20px] w-0.5 bg-stone-100" />
                          )}
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-base flex-shrink-0 shadow-sm border border-blue-100">
                            {item.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="text-[9px] font-bold text-blue-600 tracking-wider bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full uppercase">
                                {item.time}
                              </span>
                              <h5 className="text-xs font-bold text-stone-900 uppercase tracking-wider">{item.activity}</h5>
                            </div>
                            <p className="mt-1 text-xs text-stone-500 font-light leading-relaxed">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {bookingStep === 'form' && (
                <form onSubmit={handleConfirmBooking} className="space-y-6">
                  <h4 className="text-lg font-serif text-stone-950 font-bold border-b border-stone-100 pb-3">Book Experience</h4>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider">Preferred Tour Date</label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        min={new Date().toISOString().slice(0, 10)}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-blue-600 focus:bg-white transition"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider">Number of Guests</label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setBookingTravelers((t) => Math.max(1, t - 1))}
                          className="h-10 w-10 border border-stone-200 hover:border-stone-400 rounded-full flex items-center justify-center text-sm font-bold active:scale-95 transition"
                        >
                          －
                        </button>
                        <span className="text-sm font-semibold w-8 text-center">{bookingTravelers}</span>
                        <button
                          type="button"
                          onClick={() => setBookingTravelers((t) => Math.min(20, t + 1))}
                          className="h-10 w-10 border border-stone-200 hover:border-stone-400 rounded-full flex items-center justify-center text-sm font-bold active:scale-95 transition"
                        >
                          ＋
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4 space-y-2">
                    <div className="flex justify-between text-xs text-stone-600">
                      <span>Rate ({selectedTour.price}):</span>
                      <span>{bookingTravelers} x ${selectedTour.priceNum}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-stone-900 border-t border-blue-100/50 pt-2">
                      <span>Estimated Total:</span>
                      <span className="text-blue-600">${bookingTravelers * selectedTour.priceNum} USD</span>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-4">
                    <button
                      type="button"
                      onClick={() => setBookingStep('details')}
                      className="rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-stone-500 hover:text-stone-900 transition"
                    >
                      Back to details
                    </button>
                    <button
                      type="submit"
                      disabled={bookingLoading}
                      className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white shadow-md hover:scale-105 active:scale-95 disabled:opacity-50 transition"
                    >
                      {bookingLoading ? 'Processing...' : 'Confirm & Book'}
                    </button>
                  </div>
                </form>
              )}

              {bookingStep === 'success' && (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto h-16 w-16 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center text-3xl">
                    🎉
                  </div>
                  <h4 className="text-xl font-serif font-bold text-stone-950">Adventure Reserved!</h4>
                  <p className="text-sm text-stone-600 font-light max-w-md mx-auto leading-relaxed">
                    We have successfully locked in your spot for the <span className="font-semibold text-stone-900">"{selectedTour.title}"</span> on <span className="font-semibold text-stone-900">{bookingDate}</span> for <span className="font-semibold text-stone-900">{bookingTravelers} travelers</span>.
                  </p>
                  <div className="text-xs text-stone-400 font-light mt-1">
                    A confirmation invoice and shuttle pickup details have been logged.
                  </div>
                  <div className="pt-6">
                    <button
                      type="button"
                      onClick={() => setSelectedTour(null)}
                      className="rounded-full bg-stone-900 hover:bg-stone-850 px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white shadow-sm transition"
                    >
                      Awesome
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer actions for details view */}
            {bookingStep === 'details' && (
              <div className="border-t border-stone-100 px-6 py-4 bg-stone-50 flex items-center justify-between flex-shrink-0">
                <span className="text-sm font-bold text-stone-900">
                  Total {selectedTour.price}
                </span>
                
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCustomiseTour(selectedTour)}
                    className="rounded-full border border-blue-600 hover:bg-blue-50 px-5 py-2.5 text-[10px] font-bold tracking-widest text-blue-600 uppercase transition"
                  >
                    Customise Itinerary
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingStep('form')}
                    className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-[10px] font-bold tracking-widest text-white uppercase shadow-sm hover:scale-105 active:scale-95 transition"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* "Book authentic stays" Section */}
      <section id="stays" className="mx-auto max-w-7xl px-6 py-24 sm:px-8 border-b border-stone-200/50 bg-stone-50">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] font-bold tracking-[0.25em] text-rose-500 uppercase">Worldwide Retreats</span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-light text-stone-900">
              Book authentic stays
            </h2>
          </div>
          <div>
            <p className="text-xs tracking-wider text-stone-500 font-semibold max-w-sm uppercase">
              Immerse yourself in history. Handpicked accommodations with localized heritage.
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stayCards.map((stay, idx) => (
            <article
              key={idx}
              onClick={() => {
                setSelectedStay(stay)
                setStayBookingStep('details')
                setStayBookingDate('')
                setStayBookingNights(3)
                setStayBookingGuests(2)
              }}
              className="group relative cursor-pointer overflow-hidden rounded-3xl bg-white border border-stone-200/50 p-3 shadow-sm hover:shadow-lg hover:border-rose-350/45 transition duration-300 transform hover:-translate-y-1 animate-fade-in"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-stone-100">
                <img
                  src={stay.image}
                  alt={stay.title}
                  className="h-full w-full object-cover object-center group-hover:scale-105 transition duration-500"
                />
                
                {/* Score badge in top-right */}
                <div className="absolute right-3 top-3 rounded-md bg-rose-550 bg-rose-500 px-2 py-1 text-[9px] font-bold text-white tracking-widest shadow-sm">
                  ★ {stay.rating}
                </div>

                <div className="absolute inset-0 flex items-center justify-center bg-stone-950/45 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="rounded-full bg-white px-5 py-2 text-[10px] font-bold tracking-widest text-stone-900 uppercase shadow-md hover:scale-105 active:scale-95 transition">
                    View Retreat
                  </span>
                </div>
              </div>

              <div className="mt-4 px-1 pb-2 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900 group-hover:text-rose-500 transition">
                    {stay.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500 font-light">
                    {stay.location}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-stone-900">{stay.price}</span>
                  <span className="block text-[8px] text-stone-400 font-light mt-0.5">/ night</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Stay Itinerary/Details Modal */}
      {selectedStay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-3xl bg-white border border-stone-200 shadow-2xl flex flex-col animate-slide-up">
            {/* Header section with image */}
            <div className="relative h-48 w-full overflow-hidden bg-stone-900 flex-shrink-0">
              <img
                src={selectedStay.image}
                alt={selectedStay.title}
                className="h-full w-full object-cover object-center opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
              
              <button
                type="button"
                onClick={() => setSelectedStay(null)}
                className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition"
                aria-label="Close details"
              >
                ✕
              </button>

              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-rose-500 px-2 py-0.5 text-[8px] font-bold tracking-widest uppercase">
                    AUTHENTIC RETREAT
                  </span>
                  <span className="text-xs font-bold text-rose-300">★ {selectedStay.rating}</span>
                </div>
                <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                  {selectedStay.title}
                </h3>
              </div>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8">
              {stayBookingStep === 'details' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest">About the Stay</h4>
                    <p className="mt-2 text-sm text-stone-600 font-light leading-relaxed">
                      {selectedStay.desc}
                    </p>
                  </div>

                  <div className="border-t border-stone-100 pt-6">
                    <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3">Retreat Highlights</h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-600 font-light leading-normal">
                      <li className="flex items-center gap-2">🌸 High-fidelity local craftsmanship</li>
                      <li className="flex items-center gap-2">🍳 Traditional locally sourced breakfasts</li>
                      <li className="flex items-center gap-2">🛎️ Certified organic amenities</li>
                      <li className="flex items-center gap-2">📍 Nestled in the heart of historical hubs</li>
                    </ul>
                  </div>
                </div>
              )}

              {stayBookingStep === 'form' && (
                <form onSubmit={handleConfirmStayBooking} className="space-y-6">
                  <h4 className="text-lg font-serif text-stone-950 font-bold border-b border-stone-100 pb-3">Book Stay</h4>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider">Check-in Date</label>
                      <input
                        type="date"
                        required
                        value={stayBookingDate}
                        onChange={(e) => setStayBookingDate(e.target.value)}
                        min={new Date().toISOString().slice(0, 10)}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-rose-500 focus:bg-white transition"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider">Nights</label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        required
                        value={stayBookingNights}
                        onChange={(e) => setStayBookingNights(Math.max(1, Number(e.target.value)))}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-rose-500 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider">Guests</label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setStayBookingGuests((g) => Math.max(1, g - 1))}
                        className="h-10 w-10 border border-stone-200 hover:border-stone-400 rounded-full flex items-center justify-center text-sm font-bold active:scale-95 transition"
                      >
                        －
                      </button>
                      <span className="text-sm font-semibold w-8 text-center">{stayBookingGuests}</span>
                      <button
                        type="button"
                        onClick={() => setStayBookingGuests((g) => Math.min(10, g + 1))}
                        className="h-10 w-10 border border-stone-200 hover:border-stone-400 rounded-full flex items-center justify-center text-sm font-bold active:scale-95 transition"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-rose-50 border border-rose-100 p-4 space-y-2">
                    <div className="flex justify-between text-xs text-stone-600">
                      <span>Rate ({selectedStay.price} / night):</span>
                      <span>{stayBookingNights} nights x {selectedStay.price}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-stone-900 border-t border-rose-100/50 pt-2">
                      <span>Estimated Total:</span>
                      <span className="text-rose-600">${stayBookingNights * selectedStay.priceNum} USD</span>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-4">
                    <button
                      type="button"
                      onClick={() => setStayBookingStep('details')}
                      className="rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-stone-500 hover:text-stone-900 transition"
                    >
                      Back to details
                    </button>
                    <button
                      type="submit"
                      disabled={stayBookingLoading}
                      className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white shadow-md hover:scale-105 active:scale-95 disabled:opacity-50 transition"
                    >
                      {stayBookingLoading ? 'Processing...' : 'Confirm & Reserve'}
                    </button>
                  </div>
                </form>
              )}

              {stayBookingStep === 'success' && (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto h-16 w-16 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center text-3xl">
                    🏨
                  </div>
                  <h4 className="text-xl font-serif font-bold text-stone-950">Stay Confirmed!</h4>
                  <p className="text-sm text-stone-600 font-light max-w-md mx-auto leading-relaxed">
                    You have successfully booked <span className="font-semibold text-stone-900">"{selectedStay.title}"</span> in <span className="font-semibold text-stone-900">{selectedStay.location}</span> for <span className="font-semibold text-stone-900">{stayBookingNights} nights</span> starting <span className="font-semibold text-stone-900">{stayBookingDate}</span>.
                  </p>
                  <div className="text-xs text-stone-400 font-light mt-1">
                    Check-in details and receipts have been sent to your registered email.
                  </div>
                  <div className="pt-6">
                    <button
                      type="button"
                      onClick={() => setSelectedStay(null)}
                      className="rounded-full bg-stone-900 hover:bg-stone-850 px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white shadow-sm transition"
                    >
                      Excellent
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer actions for details view */}
            {stayBookingStep === 'details' && (
              <div className="border-t border-stone-100 px-6 py-4 bg-stone-50 flex items-center justify-between flex-shrink-0">
                <span className="text-sm font-bold text-stone-900">
                  Total {selectedStay.price} <span className="text-xs font-light text-stone-400">/ night</span>
                </span>
                
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCustomiseStay(selectedStay)}
                    className="rounded-full border border-rose-500 hover:bg-rose-50 px-5 py-2.5 text-[10px] font-bold tracking-widest text-rose-500 uppercase transition"
                  >
                    Customise in Planner
                  </button>
                  <button
                    type="button"
                    onClick={() => setStayBookingStep('form')}
                    className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-5 py-2.5 text-[10px] font-bold tracking-widest text-white uppercase shadow-sm hover:scale-105 active:scale-95 transition"
                  >
                    Book Stay
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* "Travel insights & stories" Section */}
      <section id="insights" className="mx-auto max-w-7xl px-6 py-24 sm:px-8 bg-stone-50 border-b border-stone-200/50">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.8fr]">
          <div>
            <span className="text-[10px] font-bold tracking-[0.25em] text-stone-500 uppercase">LATEST STORIES</span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-light text-stone-900 leading-tight">
              Travel insights <br />& stories
            </h2>
            <p className="mt-6 text-sm text-stone-600 font-light leading-relaxed max-w-sm">
              Discover unique itineraries, local markets, and hidden trails around the world.
            </p>
          </div>

          <div className="divide-y divide-stone-200">
            {articles.map((item, idx) => (
              <article key={idx} className="flex gap-6 py-6 items-start first:pt-0 last:pb-0 group">
                <div className="h-20 w-28 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100 border border-stone-200/50">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover object-center group-hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className={`rounded px-1.5 py-0.5 text-[8px] font-bold tracking-widest uppercase ${
                          tIdx === 0 ? 'bg-blue-100 text-blue-800' : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="mt-2 text-base font-semibold text-stone-900 group-hover:text-blue-650 transition">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[10px] tracking-wider text-stone-500 uppercase font-light">
                    {item.desc}
                  </p>
                  
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(item)}
                    className="mt-3 inline-flex items-center text-[10px] font-bold tracking-widest text-blue-650 uppercase hover:underline"
                  >
                    Read More →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Article Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[80vh] overflow-hidden rounded-3xl bg-white border border-stone-200 shadow-2xl flex flex-col animate-slide-up">
            {/* Header section with image */}
            <div className="relative h-48 w-full overflow-hidden bg-stone-900 flex-shrink-0">
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="h-full w-full object-cover object-center opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
              
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition"
                aria-label="Close article"
              >
                ✕
              </button>

              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedArticle.tags.map((tag, i) => (
                    <span key={i} className="rounded bg-blue-600 px-2 py-0.5 text-[8px] font-bold tracking-widest uppercase">
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                  {selectedArticle.title}
                </h3>
              </div>
            </div>

            {/* Scrollable Story content */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8">
              <div className="space-y-4">
                <p className="text-sm font-semibold text-stone-500 uppercase tracking-widest">
                  Featured travel story — {selectedArticle.destination}
                </p>
                <div className="text-sm text-stone-700 font-light leading-relaxed whitespace-pre-line border-t border-stone-100 pt-4">
                  {selectedArticle.fullText}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="border-t border-stone-100 px-6 py-4 bg-stone-50 flex items-center justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="rounded-full border border-stone-300 px-5 py-2.5 text-xs font-semibold text-stone-600 hover:text-stone-900 transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleBookFromArticle(selectedArticle)}
                className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs font-bold tracking-widest text-white uppercase shadow-sm hover:scale-105 active:scale-95 transition"
              >
                Book This Trip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Call to action */}
      <section className="bg-stone-900 text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center sm:px-8">
          <span className="text-[10px] font-bold tracking-[0.3em] text-blue-400 uppercase animate-pulse">GET STARTED</span>
          <h2 className="mt-4 font-serif text-3xl sm:text-5xl font-light text-white leading-tight">
            Ready to plan your next adventure?
          </h2>
          <p className="mt-4 text-xs font-light tracking-widest text-stone-400 uppercase">
            NO CREDIT CARD REQUIRED • SYNCED AND READY IN MINUTES
          </p>

          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/trip/new"
              className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-xs font-bold tracking-widest text-white uppercase shadow-md hover:scale-105 active:scale-95 transition"
            >
              Start for free
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200/50 bg-stone-100">
        <div className="mx-auto max-w-7xl px-6 py-8 text-center text-xs text-stone-500 tracking-wider font-light sm:px-8">
          © {new Date().getFullYear()} wander.ai. Built with Next.js, Gemini AI, and Supabase.
        </div>
      </footer>
    </div>
  )
}
