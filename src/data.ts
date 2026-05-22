import { Cafe } from './types';

export const STATIC_CAFES: Cafe[] = [
  {
    id: 'velvet-roast',
    name: 'The Velvet Roast',
    tagline: 'Deep velvet cozy nooks and single-origin chemistry',
    description: 'Tucked inside a restored 1920s brick warehouse, The Velvet Roast couples vintage luxury writing desks with professional-grade quiet roasting labs. Melt into deep velvet sofas while shipping your next project with ultra-reliable high-speed fiber.',
    address: '404 Espresso Blvd, Guild District',
    type: 'cozy',
    openingHours: '07:00 AM - 08:00 PM',
    phone: '+1 (555) 321-1245',
    website: 'https://velvetroast.cafe',
    lat: 30,
    lng: 40,
    wifiSpeed: 210,
    overallWorkspaceScore: 4.8,
    workspaceRating: {
      wifi: 5,
      outlets: 4,
      seating: 5,
      noise: 4, // Higher means quieter / more study-friendly
    },
    menu: [
      {
        id: 'vr-1',
        name: 'Velvet Flat White',
        price: '5.50',
        description: 'Double ristretto blended with dark chocolate-infused velvet steamed milk.',
        type: 'espresso',
        notes: ['chocolate', 'caramel', 'nougat']
      },
      {
        id: 'vr-2',
        name: 'Honduran Honey Dripper',
        price: '6.00',
        description: 'Hand-poured single-origin filter coffee with wild honey floral sweetness.',
        type: 'filter',
        notes: ['jasmine', 'honey', 'orange zest']
      },
      {
        id: 'vr-3',
        name: 'The Obsidian Shot',
        price: '4.75',
        description: 'Charcoal-infused cold brew with cold cream cap and a touch of vanilla bean.',
        type: 'signature',
        notes: ['vanilla', 'roast', 'smoke']
      }
    ],
    reviews: [
      {
        id: 'vr-r1',
        author: 'Alex Mercer',
        rating: 5,
        text: 'The absolute best workspace. Secluded booths have individual task lights and solid soundproofing. Fast wifi, solid flat white.',
        date: 'May 15, 2026',
        workspaceRating: { wifi: 5, outlets: 5, seating: 5, noise: 4 }
      },
      {
        id: 'vr-r2',
        author: 'Elena Rostova',
        rating: 4,
        text: 'Beautiful dark oak aesthetic. Warm lights make it extremely inviting in the afternoon. Can get a bit crowded near the roasting machine.',
        date: 'May 20, 2026',
        workspaceRating: { wifi: 4, outlets: 3, seating: 5, noise: 3 }
      }
    ],
    rating: 4.7,
    specialties: ['Espresso Con Panna', 'Honduran Honey Pour-over', 'Obsidian Shot'],
    bannerGradient: 'from-amber-950 via-[#2E1A11] to-neutral-950',
    accentColor: 'text-amber-500',
    soundProfile: 'espresso-bar'
  },
  {
    id: 'nordic-draft',
    name: 'Nordic Draft',
    tagline: 'Raw concrete minimalism & precision hand-brew bar',
    description: 'A temple to lighter roasts and stark Scandinavian beauty. Expect concrete benches, crisp lines, single-source green beans, and silent focus. Designed for deep engineering sprints and clean minds.',
    address: '808 Fjords Way, North Side',
    type: 'specialty',
    openingHours: '08:00 AM - 05:00 PM',
    phone: '+1 (555) 789-0112',
    website: 'https://nordicdraft.cafe',
    lat: 70,
    lng: 25,
    wifiSpeed: 165,
    overallWorkspaceScore: 4.3,
    workspaceRating: {
      wifi: 4,
      outlets: 3,
      seating: 4,
      noise: 5,
    },
    menu: [
      {
        id: 'nd-1',
        name: 'Yirgacheffe Pour-over',
        price: '6.50',
        description: 'Ultra-light roast poured over Japanese ice filters, highlighting bright peach and blue lavender tea notes.',
        type: 'filter',
        notes: ['peach', 'lavender', 'earl grey']
      },
      {
        id: 'nd-2',
        name: 'Cardamom Oat Cold Latte',
        price: '5.75',
        description: 'Draft-pulled espresso with freshly ground organic cardamom and clean oat dream milk.',
        type: 'signature',
        notes: ['cardamom', 'oat', 'clove']
      }
    ],
    reviews: [
      {
        id: 'nd-r1',
        author: 'Marcus Vance',
        rating: 4,
        text: 'Silent as a library. Everyone here is wearing headphones and coding. Outstanding pour-overs, but sit-stand tables are first-come, first-served.',
        date: 'May 10, 2026',
        workspaceRating: { wifi: 5, outlets: 3, seating: 4, noise: 5 }
      }
    ],
    rating: 4.5,
    specialties: ['Yirgacheffe Pour-over', 'Cardamom cold draft'],
    bannerGradient: 'from-zinc-900 via-stone-850 to-neutral-900',
    accentColor: 'text-orange-400',
    soundProfile: 'rainy-study'
  },
  {
    id: 'cozy-inkwell',
    name: 'The Cozy Inkwell',
    tagline: 'Classical library books, vinyl records, and reading alcoves',
    description: 'Voted most relaxing sanctuary. Brick walls, thousands of vintage philosophy and poetry books, soft instrumental jazz hums from an old record player, and deep study desks. A perfect digital detox or screenwriting haven.',
    address: '102 Poet\'s Corner, Old Quarter',
    type: 'classic',
    openingHours: '09:00 AM - 10:00 PM',
    phone: '+1 (555) 432-8765',
    website: 'https://cozyinkwell.cafe',
    lat: 45,
    lng: 78,
    wifiSpeed: 95,
    overallWorkspaceScore: 4.6,
    workspaceRating: {
      wifi: 3,
      outlets: 5,
      seating: 5,
      noise: 5,
    },
    menu: [
      {
        id: 'ci-1',
        name: 'The Poet\'s Brew',
        price: '5.25',
        description: 'Dark French press combined with raw elderberry reduction and heavy organic cream.',
        type: 'espresso',
        notes: ['berry', 'dark chocolate', 'earth']
      },
      {
        id: 'ci-2',
        name: 'Cinnamon Bark Affogato',
        price: '5.50',
        description: 'Cozy scoop of cinnamon bean gelato drowned in a heavy, honey-washed double shot.',
        type: 'signature',
        notes: ['cinnamon', 'honey', 'cream']
      }
    ],
    reviews: [
      {
        id: 'ci-r1',
        author: 'Julian Finch',
        rating: 5,
        text: 'The sound of turning pages and vinyl static makes it so inspiring. Every single table has power strip integrations. Speed is decent.',
        date: 'May 12, 2026',
        workspaceRating: { wifi: 3, outlets: 5, seating: 5, noise: 5 }
      }
    ],
    rating: 4.8,
    specialties: ['French Press Poet\'s Brew', 'Cinnamon Bark Affogato'],
    bannerGradient: 'from-orange-950 via-[#361c12] to-neutral-950',
    accentColor: 'text-amber-500',
    soundProfile: 'vinyl'
  },
  {
    id: 'artisan-altar',
    name: 'Artisan & Altar',
    tagline: 'High-contrast marble, live greenery, and lively social hub',
    description: 'Brimming with bright tropical plants and modern Italian marble curves. Famous for outstanding culinary-grade matcha blends and award-winning foam art. Designed for lighter creative brainstorms and dynamic networking.',
    address: '22 Verde Terrace, Plaza Central',
    type: 'modern',
    openingHours: '07:30 AM - 06:00 PM',
    phone: '+1 (555) 888-2931',
    website: 'https://artisanaltar.cafe',
    lat: 15,
    lng: 85,
    wifiSpeed: 120,
    overallWorkspaceScore: 3.8,
    workspaceRating: {
      wifi: 4,
      outlets: 2,
      seating: 3,
      noise: 2,
    },
    menu: [
      {
        id: 'aa-1',
        name: 'Ceremonial Stone Matcha Extra Kyoto',
        price: '7.00',
        description: 'Whisped Kyoto green matcha top tier layered with light floral jasmine sweet foam.',
        type: 'signature',
        notes: ['matcha', 'grass', 'jasmine']
      },
      {
        id: 'aa-2',
        name: 'Altar Cortado',
        price: '4.50',
        description: 'Equally balanced specialty espresso and light milk infused with raw demerara sugar syrup.',
        type: 'espresso',
        notes: ['brown sugar', 'caramel', 'nutty']
      }
    ],
    reviews: [
      {
        id: 'aa-r1',
        author: 'Chloe Chen',
        rating: 4,
        text: 'Phenomenal matcha! Clean layout, but the music is fairly upbeat and there are not many electrical sockets. Recommended for notebook sketching rather than full laptops.',
        date: 'May 18, 2026',
        workspaceRating: { wifi: 4, outlets: 2, seating: 3, noise: 2 }
      }
    ],
    rating: 4.4,
    specialties: ['Ceremonial Matcha', 'Altar Cortado'],
    bannerGradient: 'from-stone-900 via-[#1C231E] to-stone-950',
    accentColor: 'text-emerald-500',
    soundProfile: 'mellow-beats'
  },
  {
    id: 'deco-drip',
    name: 'Deco & Drip',
    tagline: 'Gilded age geometry meets custom cold-brew formulations',
    description: 'Gold-lined arches, dark velvet highback chairs, and slow drip cold brew towers. Deco & Drip balances vintage prestige with state-of-the-art workspace integrations. An absolute executive coder dreamland.',
    address: '15 Fitzgerald Ave, Theater Row',
    type: 'classic',
    openingHours: '08:00 AM - 09:00 PM',
    phone: '+1 (555) 555-0120',
    website: 'https://decodrip.cafe',
    lat: 82,
    lng: 60,
    wifiSpeed: 280,
    overallWorkspaceScore: 4.7,
    workspaceRating: {
      wifi: 5,
      outlets: 5,
      seating: 4,
      noise: 4,
    },
    menu: [
      {
        id: 'dd-1',
        name: 'Cacao Nib Slow Cold Brew',
        price: '5.85',
        description: '24-hour slow infusion over organic Venezuelan cocoa nibs, served on an artisanal sphere ice cuboid.',
        type: 'signature',
        notes: ['cacao', 'earthy', 'nutmeg']
      },
      {
        id: 'dd-2',
        name: 'Gilded Latte',
        price: '6.25',
        description: 'Creamy double espresso with cinnamon-infused oat milk and dusting of real edible gold dust.',
        type: 'espresso',
        notes: ['cinnamon', 'hazelnut', 'gold']
      }
    ],
    reviews: [
      {
        id: 'dd-r1',
        author: 'Victoria Sterling',
        rating: 5,
        text: 'Luxurious, very fast fiber wifi, and beautiful vintage lamps on spacious dark wood working desks. The slow drip cocoa cold brew is heavenly.',
        date: 'May 21, 2026',
        workspaceRating: { wifi: 5, outlets: 5, seating: 5, noise: 4 }
      }
    ],
    rating: 4.9,
    specialties: ['Cacao Nib Slow Drip', 'Gilded Gold Latte'],
    bannerGradient: 'from-yellow-950 via-[#221B10] to-[#0A0704]',
    accentColor: 'text-amber-400',
    soundProfile: 'vinyl'
  },
  {
    id: 'cyber-grinds',
    name: 'Cyber Grinds',
    tagline: 'High-octane neon cyber-cozy, sit-stand workspaces',
    description: 'Crafted specifically for digital nomads, programmers, and creators. Powered by glowing warm cyber-neon acoustics, sit-stand motorized desks, private chat cubicles, and incredibly robust high-altitude coffee infusions.',
    address: '99 Byte Lane, Neo Tech Hub',
    type: 'modern',
    openingHours: '24 Hours Open',
    phone: '+1 (555) 101-0101',
    website: 'https://cybergrinds.cafe',
    lat: 52,
    lng: 25,
    wifiSpeed: 520,
    overallWorkspaceScore: 4.9,
    workspaceRating: {
      wifi: 5,
      outlets: 5,
      seating: 5,
      noise: 4,
    },
    menu: [
      {
        id: 'cg-1',
        name: 'Overclock Cappuccino',
        price: '5.50',
        description: 'Triple espresso pulled at high bars with adaptogen mushroom mix for jitter-free focus.',
        type: 'espresso',
        notes: ['chocolate', 'earthy', 'roast']
      },
      {
        id: 'cg-2',
        name: 'Nitro Cold Neon Boost',
        price: '6.50',
        description: 'Nitrogen-charged cold brew infused with local ginger juice, sweet mint, and double shot spray.',
        type: 'signature',
        notes: ['ginger', 'mint', 'citrus']
      }
    ],
    reviews: [
      {
        id: 'cg-r1',
        author: 'Jordan Lin',
        rating: 5,
        text: 'Motorized standing desks!? Solid private booths for zoom meetings. High-speed network of 500Mbps up and down. Incredible tech workspace!',
        date: 'May 19, 2026',
        workspaceRating: { wifi: 5, outlets: 5, seating: 5, noise: 4 }
      }
    ],
    rating: 4.7,
    specialties: ['Overclock Adaptogen Cappuccino', 'Nitro Cold Neon'],
    bannerGradient: 'from-[#0B1222] via-[#10172B] to-[#1E112A]',
    accentColor: 'text-purple-400',
    soundProfile: 'mellow-beats'
  }
];
