import React, { useState, useEffect } from 'react';
import { STATIC_CAFES } from './data';
import { Cafe, CoffeeItem } from './types';
import { getFavoriteCafes, saveFavoriteCafes } from './lib/firebase';
import DistrictMap from './components/DistrictMap';
import AmbientSounds from './components/AmbientSounds';
import AIBarista from './components/AIBarista';
import ReviewsList from './components/ReviewsList';

import {
  Coffee,
  Heart,
  Search,
  Sparkles,
  Wifi,
  Laptop,
  VolumeX,
  Timer,
  MapPin,
  Globe,
  Phone,
  Bookmark,
  CheckCircle,
  TrendingUp,
  Award,
  BookOpen
} from 'lucide-react';

export default function App() {
  const [cafes, setCafes] = useState<Cafe[]>(STATIC_CAFES);
  const [selectedCafe, setSelectedCafe] = useState<Cafe | null>(STATIC_CAFES[0]);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [filters, setFilters] = useState({
    wifiOnly: false,
    quietOnly: false,
    outletsOnly: false,
    comfyOnly: false
  });

  // Load and sync favorites on mount
  useEffect(() => {
    async function syncFavorites() {
      const favs = await getFavoriteCafes();
      setFavorites(favs);
    }
    syncFavorites();
  }, []);

  const handleToggleFavorite = async (cafeId: string) => {
    let updated: string[];
    if (favorites.includes(cafeId)) {
      updated = favorites.filter(id => id !== cafeId);
    } else {
      updated = [...favorites, cafeId];
    }
    setFavorites(updated);
    await saveFavoriteCafes(updated);
  };

  // Live Opening Hours check
  const getIsCurrentlyOpen = (hoursStr: string): boolean => {
    if (hoursStr.toLowerCase().includes('24 hours')) return true;
    
    try {
      const parts = hoursStr.split('-');
      if (parts.length < 2) return true;
      
      const openTimeStr = parts[0].trim(); // e.g. "07:00 AM"
      const closeTimeStr = parts[1].trim(); // e.g. "08:00 PM"
      
      const parseHour = (str: string) => {
        const [time, modifier] = str.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        
        if (modifier === 'PM' && hours < 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;
        
        return hours + minutes / 60;
      };

      const openDecimal = parseHour(openTimeStr);
      const closeDecimal = parseHour(closeTimeStr);
      
      const currentHour = new Date().getHours();
      const currentMinute = new Date().getMinutes();
      const currentDecimal = currentHour + currentMinute / 60;
      
      return currentDecimal >= openDecimal && currentDecimal <= closeDecimal;
    } catch {
      return true; // Safe fallback
    }
  };

  // Filter cafes based on logic
  const filteredCafes = cafes.filter(cafe => {
    // Search filter
    const searchLow = searchTerm.toLowerCase();
    const searchMatches = 
      cafe.name.toLowerCase().includes(searchLow) ||
      cafe.tagline.toLowerCase().includes(searchLow) ||
      cafe.address.toLowerCase().includes(searchLow) ||
      cafe.specialties.some(s => s.toLowerCase().includes(searchLow));
      
    if (!searchMatches) return false;

    // Favorites filter
    if (showOnlyFavorites && !favorites.includes(cafe.id)) return false;

    // Workspace specific filters
    if (filters.wifiOnly && cafe.wifiSpeed < 150) return false;
    if (filters.quietOnly && cafe.workspaceRating.noise < 4) return false;
    if (filters.outletsOnly && cafe.workspaceRating.outlets < 4) return false;
    if (filters.comfyOnly && cafe.workspaceRating.seating < 4) return false;

    return true;
  });

  return (
    <div className="absolute inset-0 overflow-y-auto bg-[#070504] text-neutral-200 selection:bg-amber-600/30 selection:text-amber-300">
      
      {/* Background radial luxury warm lights */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-950/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[800px] right-1/4 w-[600px] h-[600px] bg-orange-950/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Modern minimal luxury Header */}
      <header className="sticky top-0 z-30 bg-[#070504]/80 backdrop-blur-md border-b border-amber-950/10 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-gradient-to-br from-amber-700 to-amber-950 text-neutral-900 shadow-md">
              <Coffee className="w-6 h-6 stroke-[2.25]" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-neutral-100 text-lg md:text-xl tracking-tight">
                  CafeSpot
                </span>
                <span className="text-[9px] font-mono bg-amber-950/40 text-amber-500 border border-amber-950/60 px-2 py-0.5 rounded-full uppercase tracking-widest font-bold">
                  v2.5
                </span>
              </div>
              <p className="text-[10px] text-neutral-400 font-mono tracking-wider leading-none mt-0.5 uppercase">
                Digital Nomad Workspace Navigator
              </p>
            </div>
          </div>

          {/* Search bar inside header */}
          <div className="flex items-center gap-3 w-full sm:w-auto max-w-md">
            <div className="relative flex-1 sm:w-64">
              <input
                id="search-cafe-input"
                type="text"
                placeholder="Search specialty roasts or locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-neutral-950/80 border border-neutral-800 focus:border-amber-700/60 rounded-xl pl-9 pr-4 py-2 text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none transition-all"
              />
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
            </div>

            <button
              id="favorites-toggle-btn"
              onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
              className={`p-2 rounded-xl border transition-all flex items-center justify-center ${
                showOnlyFavorites
                  ? 'bg-amber-700 hover:bg-amber-600 border-amber-500 text-neutral-900'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-amber-500'
              }`}
              title={showOnlyFavorites ? "Show all cafes" : "Show only favorites"}
            >
              <Heart className="w-4 h-4 fill-current" />
            </button>
          </div>

        </div>
      </header>

      {/* Core Layout Containers */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col gap-10">
        
        {/* Intro Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-amber-950/15 pb-8">
          <div className="text-left max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="py-0.5 px-2 bg-amber-900/10 text-amber-500 text-[10px] font-bold font-mono tracking-wider border border-amber-900/20 rounded-full uppercase">
                Offline-First Local Map Ready
              </span>
              <span className="flex items-center gap-1 py-0.5 px-2 bg-purple-900/10 text-purple-400 text-[10px] font-bold font-mono tracking-wider border border-purple-900/20 rounded-full uppercase">
                <Sparkles className="w-3 h-3 text-purple-500 animate-pulse" /> Gemini AI Infused
              </span>
            </div>
            <h1 className="font-heading font-extrabold text-neutral-100 text-3xl sm:-tracking-wide sm:text-4xl text-[#fff]">
              Discover Elegant Workspace Sanctuaries
            </h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-2 leading-relaxed font-sans max-w-xl">
              Immerse yourself in a luxurious hybrid of specialty pour-over science and study productivity. Calibrate ambient sound synths, dial in taste wizards, and explore quiet gigabit nooks.
            </p>
          </div>

          {/* Quick Stats overview of District */}
          <div className="grid grid-cols-3 gap-3 w-full md:w-auto text-left flex-shrink-0">
            <div className="bg-neutral-900/40 p-3 rounded-xl border border-neutral-800/25">
              <span className="text-neutral-500 text-[9.5px] font-mono block uppercase">Active Hubs</span>
              <span className="text-neutral-100 font-heading font-extrabold text-base tracking-tight">{cafes.length} Locations</span>
            </div>
            <div className="bg-neutral-900/40 p-3 rounded-xl border border-neutral-800/25">
              <span className="text-neutral-500 text-[9.5px] font-mono block uppercase">Max Speed</span>
              <span className="text-amber-500 font-heading font-extrabold text-base tracking-tight">520 Mbps</span>
            </div>
            <div className="bg-neutral-900/40 p-3 rounded-xl border border-neutral-800/25">
              <span className="text-neutral-500 text-[9.5px] font-mono block uppercase">Coffee Type</span>
              <span className="text-neutral-100 font-heading font-extrabold text-base tracking-tight">Specialty</span>
            </div>
          </div>
        </div>

        {/* Quick Filter Controls Panel */}
        <section id="filters-section" className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-neutral-900/40 p-4 rounded-2xl border border-amber-950/10 select-none text-left">
          
          <button
            id="filter-wifi-btn"
            onClick={() => setFilters(f => ({ ...f, wifiOnly: !f.wifiOnly }))}
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
              filters.wifiOnly
                ? 'bg-amber-955/30 border-amber-500 text-amber-400 font-bold'
                : 'bg-neutral-950/70 border-neutral-900 text-neutral-400 hover:text-amber-500'
            }`}
          >
            <Wifi className="w-5 h-5 flex-shrink-0" />
            <div>
              <span className="text-xs block leading-none">Gigabit Fiber Only</span>
              <span className="text-[9.5px] font-mono opacity-60">Speed &gt;= 150 Mbps</span>
            </div>
          </button>

          <button
            id="filter-quiet-btn"
            onClick={() => setFilters(f => ({ ...f, quietOnly: !f.quietOnly }))}
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
              filters.quietOnly
                ? 'bg-amber-955/30 border-amber-500 text-amber-400 font-bold'
                : 'bg-neutral-950/70 border-neutral-900 text-neutral-400 hover:text-amber-500'
            }`}
          >
            <VolumeX className="w-5 h-5 flex-shrink-0" />
            <div>
              <span className="text-xs block leading-none">Studious Quiet</span>
              <span className="text-[9.5px] font-mono opacity-60">High acoustic score</span>
            </div>
          </button>

          <button
            id="filter-outlets-btn"
            onClick={() => setFilters(f => ({ ...f, outletsOnly: !f.outletsOnly }))}
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
              filters.outletsOnly
                ? 'bg-amber-955/30 border-amber-500 text-amber-400 font-bold'
                : 'bg-neutral-950/70 border-neutral-900 text-neutral-400 hover:text-amber-500'
            }`}
          >
            <Laptop className="w-5 h-5 flex-shrink-0" />
            <div>
              <span className="text-xs block leading-none">Max Power Plug</span>
              <span className="text-[9.5px] font-mono opacity-60">Modular power strips</span>
            </div>
          </button>

          <button
            id="filter-seating-btn"
            onClick={() => setFilters(f => ({ ...f, comfyOnly: !f.comfyOnly }))}
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
              filters.comfyOnly
                ? 'bg-amber-955/30 border-amber-500 text-amber-400 font-bold'
                : 'bg-neutral-950/70 border-neutral-900 text-neutral-400 hover:text-amber-500'
            }`}
          >
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <div>
              <span className="text-xs block leading-none">Velvet/Desk Comfort</span>
              <span className="text-[9.5px] font-mono opacity-60">Executive lounge</span>
            </div>
          </button>

        </section>

        {/* Primary Interactive Map & Ambient Synthesizer Grid split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Map Column */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex items-center justify-between text-left">
              <div>
                <h2 className="text-neutral-100 font-heading font-bold text-lg leading-tight uppercase tracking-wider font-sans">
                  Interactive District grid
                </h2>
                <p className="text-xs text-neutral-400 font-mono mt-0.5">
                  Click pins or drag viewports to filter locations and view menus
                </p>
              </div>
              <span className="text-xs font-mono text-amber-500">
                Found {filteredCafes.length} fitting spots
              </span>
            </div>

            <DistrictMap
              cafes={filteredCafes}
              selectedCafe={selectedCafe}
              onSelectCafe={(c) => setSelectedCafe(c)}
              activeFilters={filters}
            />
          </div>

          {/* Sound & Ambient Mixer Column */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div className="text-left mb-4">
              <h2 className="text-neutral-100 font-heading font-bold text-lg leading-tight uppercase tracking-wider font-sans">
                Acoustic Lounge
              </h2>
              <p className="text-xs text-neutral-400 font-mono mt-0.5">
                Blend live white noise and synthesizer chimes to focus
              </p>
            </div>
            
            <AmbientSounds />
          </div>

        </section>

        {/* Cafe Directory Slate List view */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start text-left">
          {filteredCafes.map((cafe) => {
            const isSelected = selectedCafe?.id === cafe.id;
            const isOpen = getIsCurrentlyOpen(cafe.openingHours);

            return (
              <div
                key={cafe.id}
                onClick={() => setSelectedCafe(cafe)}
                className={`group border cursor-pointer hover:border-amber-600/35 p-5 rounded-2xl flex flex-col justify-between gap-4 transition-all duration-300 ${
                  isSelected
                    ? 'bg-amber-955/20 border-amber-600/60 shadow-xl'
                    : 'bg-neutral-900/40 border-neutral-800/40 hover:bg-[#120E0C]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2.5">
                    <span className="text-[10px] bg-neutral-950/60 text-amber-500 px-2.5 py-0.5 rounded border border-neutral-800/40 font-mono">
                      {cafe.type}
                    </span>
                    
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold font-mono tracking-wide flex items-center gap-1 ${
                      isOpen 
                        ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-950/60' 
                        : 'bg-neutral-950/50 text-neutral-500 border border-neutral-800'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-600'}`} />
                      {isOpen ? 'Open Now' : 'Closed'}
                    </span>
                  </div>

                  <h3 className="text-neutral-100 font-heading font-extrabold text-base md:text-lg mt-3 group-hover:text-amber-500 transition-colors">
                    {cafe.name}
                  </h3>
                  <p className="text-neutral-400 text-xs mt-1 italic font-sans max-w-sm">
                    "{cafe.tagline}"
                  </p>

                  {/* Rating / Speed badges inline */}
                  <div className="flex gap-2.5 mt-3 text-[10px] font-mono text-neutral-300 flex-wrap">
                    <span className="flex items-center gap-0.5 text-amber-505 font-bold">
                      ★ {cafe.rating}
                    </span>
                    <span>•</span>
                    <span>{cafe.wifiSpeed} Mbps</span>
                    <span>•</span>
                    <span className="text-neutral-400">WS Score: {cafe.overallWorkspaceScore}/5</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-neutral-800/40 pt-3 mt-1 pointer-events-auto">
                  <span className="text-[10px] text-neutral-400 font-mono flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600" /> {cafe.address.split(',')[1]}
                  </span>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(cafe.id);
                    }}
                    className={`p-1.5 rounded-lg border transition-all ${
                      favorites.includes(cafe.id)
                        ? 'bg-amber-955/50 border-amber-600 text-amber-500 hover:text-neutral-200'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:text-amber-500'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* Selected Cafe Deep Dive Section */}
        {selectedCafe && (
          <section id="selected-cafe-lounge" className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-neutral-900/30 p-6 md:p-8 rounded-3xl border border-amber-950/15 overflow-hidden relative">
            
            {/* Background luxury warm gradient aura matching cafe gradient preference */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-amber-900/5 to-transparent rounded-full blur-[80px] pointer-events-none" />

            {/* Left detailed information panel */}
            <div className="lg:col-span-4 flex flex-col justify-between text-left gap-6 border-b lg:border-b-0 lg:border-r border-amber-950/15 pb-8 lg:pb-0 lg:pr-8">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-amber-950/30 text-amber-500 border border-amber-955/40">
                    <Coffee className="w-5 h-5 animate-pulse" />
                  </span>
                  <div>
                    <span className="text-[10px] text-neutral-500 font-mono tracking-widest uppercase">
                      Workspace Highlight
                    </span>
                    <h2 className="text-neutral-100 font-heading font-extrabold text-xl md:text-2xl mt-0.5 leading-snug tracking-tight bg-gradient-to-r from-neutral-100 to-amber-205 bg-clip-text text-transparent">
                      {selectedCafe.name}
                    </h2>
                  </div>
                </div>

                <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed font-sans mt-4 max-w-sm">
                  {selectedCafe.description}
                </p>

                {/* Opening indicator card */}
                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-300 bg-neutral-950/40 p-2.5 rounded-xl border border-neutral-800/30">
                    <Timer className="w-4 h-4 text-amber-600" />
                    <span>{selectedCafe.openingHours}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-300 bg-neutral-950/40 p-2.5 rounded-xl border border-neutral-800/30">
                    <MapPin className="w-4 h-4 text-amber-600" />
                    <span className="line-clamp-1">{selectedCafe.address}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-300 bg-neutral-950/40 p-2.5 rounded-xl border border-neutral-800/30">
                    <Globe className="w-4 h-4 text-amber-600" />
                    <a href={selectedCafe.website} target="_blank" rel="noopener noreferrer" className="hover:text-amber-500 hover:underline transition-colors">
                      {selectedCafe.website.replace('https://', '')}
                    </a>
                  </div>
                </div>
              </div>

              {/* Workspace Scoring dials */}
              <div className="bg-neutral-950/50 p-4 rounded-2xl border border-amber-950/10 mt-2">
                <h4 className="font-heading font-bold text-neutral-200 text-xs uppercase tracking-wider mb-3">
                  Workspace Comfort Metrics
                </h4>

                <div className="space-y-3">
                  {/* Wifi rating dial */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-400">Acoustic quietness level</span>
                      <span className="text-amber-500 font-mono">{selectedCafe.workspaceRating.noise}/5</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-600 h-full rounded-full" style={{ width: `${(selectedCafe.workspaceRating.noise / 5) * 100}%` }} />
                    </div>
                  </div>

                  {/* Outlet rating dial */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-400">Outlet access / table grid</span>
                      <span className="text-amber-500 font-mono">{selectedCafe.workspaceRating.outlets}/5</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-600 h-full rounded-full" style={{ width: `${(selectedCafe.workspaceRating.outlets / 5) * 100}%` }} />
                    </div>
                  </div>

                  {/* Seating rating dial */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-400">Ergonomic chairs & tables</span>
                      <span className="text-amber-500 font-mono">{selectedCafe.workspaceRating.seating}/5</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-600 h-full rounded-full" style={{ width: `${(selectedCafe.workspaceRating.seating / 5) * 100}%` }} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono border-t border-neutral-800/40 pt-3.5 mt-3 text-neutral-400">
                  <span>OVERALL NOMAD RATING</span>
                  <span className="font-bold text-amber-500">★ {selectedCafe.overallWorkspaceScore} / 5.0</span>
                </div>
              </div>

            </div>

            {/* Right-side menu showcase & specialties */}
            <div id="core-menu-section" className="lg:col-span-8 flex flex-col justify-between text-left gap-6 lg:pl-4">
              
              <div>
                <h3 className="font-heading font-extrabold text-neutral-100 text-lg md:text-xl tracking-tight flex items-center gap-1.5">
                  Hand-Brewed Coffee Menu
                </h3>
                <p className="text-xs text-neutral-400 font-mono mt-0.5">
                  Single-origins and designer signatures prepared with absolute laboratory precision
                </p>

                {/* Menu items listing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  {selectedCafe.menu.map((item) => (
                    <div 
                      key={item.id}
                      className="bg-neutral-950/50 p-4 rounded-xl border border-neutral-800/30 flex flex-col justify-between gap-2.5 group"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-heading font-bold text-neutral-100 text-sm group-hover:text-amber-500 transition-colors">
                            {item.name}
                          </h4>
                          <span className="text-xs font-mono font-bold text-amber-500">
                            ${item.price}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-401 mt-1 font-sans leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      {/* Flavor bubbles */}
                      <div className="flex gap-1.5 flex-wrap">
                        {item.notes.map((note, idx) => (
                          <span 
                            key={idx}
                            className="bg-amber-950/30 text-amber-500 border border-amber-955/50 rounded-full px-2 py-0.5 text-[9px] font-mono tracking-wider font-medium"
                          >
                            {note}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specialties and brand notes */}
              <div className="bg-neutral-950/20 p-4 border border-amber-950/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
                <div className="flex items-center gap-3">
                  <span className="p-2.5 rounded-xl bg-orange-950/30 text-orange-500 border border-orange-955/35">
                    <Award className="w-5 h-5 flex-shrink-0" />
                  </span>
                  <div>
                    <h5 className="font-heading font-bold text-neutral-200 text-xs uppercase tracking-wider">
                      House Specialties & Curations
                    </h5>
                    <p className="text-neutral-400 text-[11px] font-sans mt-0.5 max-w-sm">
                      Each month we highlight premium hand-harvested crops roasted in light to honey-sweet profiles.
                    </p>
                  </div>
                </div>

                <div className="flex gap-1.5 flex-wrap">
                  {selectedCafe.specialties.map((spec, idx) => (
                    <span 
                      key={idx}
                      className="bg-neutral-900 border border-neutral-805/50 text-[10px] text-neutral-300 font-sans px-3 py-1 rounded-lg"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

            </div>

          </section>
        )}

        {/* AI Recommendations Barista & Touch taste matching split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="text-left mb-4">
              <h2 className="text-neutral-100 font-heading font-bold text-lg leading-tight uppercase tracking-wider font-sans">
                Neural Brewing Center
              </h2>
              <p className="text-xs text-neutral-400 font-mono mt-0.5">
                Utilize server-side generative artificial intelligence to chat and matching profiles
              </p>
            </div>

            <AIBarista cafes={cafes} onSelectCafe={(c) => setSelectedCafe(c)} />
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4 text-left">
            <div className="mb-4">
              <h2 className="text-neutral-100 font-heading font-bold text-lg leading-tight uppercase tracking-wider font-sans">
                Workspace Logs & Reviews
              </h2>
              <p className="text-xs text-neutral-400 font-mono mt-0.5">
                Leave rating evaluations or read the digital diary of local writers
              </p>
            </div>

            {selectedCafe ? (
              <ReviewsList 
                cafe={selectedCafe} 
                onUpdateReviews={() => {
                  // Re-load to update average ratings in the local state
                  const updated = cafes.map(c => {
                    if (c.id === selectedCafe.id) {
                      // Trigger state trigger
                      return { ...c };
                    }
                    return c;
                  });
                  setCafes(updated);
                }} 
              />
            ) : (
              <div className="bg-neutral-950/20 p-8 rounded-2xl border border-neutral-805/20 text-center flex items-center justify-center">
                <p className="text-xs text-neutral-400">
                  Select a cafe from our maps or list above to load review records!
                </p>
              </div>
            )}
          </div>

        </section>

      </main>

      <footer className="bg-neutral-950 border-t border-amber-950/15 py-8 px-4 text-center text-xs text-neutral-500 font-mono mt-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span>☕ CafeSpot © 2026. Made with true handcrafted vintage roasting coordinates.</span>
          <span>Terms & Cloud Services persistent via Firebase Cloud Rules</span>
        </div>
      </footer>

    </div>
  );
}
