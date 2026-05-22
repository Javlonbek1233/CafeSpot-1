import React, { useState } from 'react';
import { Cafe } from '../types';
import { STATIC_CAFES } from '../data';
import { MapPin, Wifi, Signal, Laptop, Timer, Compass, Layers, CheckCircle } from 'lucide-react';

interface DistrictMapProps {
  cafes: Cafe[];
  selectedCafe: Cafe | null;
  onSelectCafe: (cafe: Cafe) => void;
  activeFilters: {
    wifiOnly: boolean;
    quietOnly: boolean;
    outletsOnly: boolean;
    comfyOnly: boolean;
  };
}

export default function DistrictMap({
  cafes,
  selectedCafe,
  onSelectCafe,
  activeFilters,
}: DistrictMapProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [showSatelliteOverlay, setShowSatelliteOverlay] = useState<boolean>(false);

  // Filtered list to highlight matching nodes
  const filteredCafes = cafes.filter(cafe => {
    if (activeFilters.wifiOnly && cafe.wifiSpeed < 150) return false;
    if (activeFilters.quietOnly && cafe.workspaceRating.noise < 4) return false;
    if (activeFilters.outletsOnly && cafe.workspaceRating.outlets < 4) return false;
    if (activeFilters.comfyOnly && cafe.workspaceRating.seating < 4) return false;
    return true;
  });

  return (
    <div id="district-interactive-map" className="relative h-[480px] bg-neutral-950 rounded-2xl border border-amber-950/20 shadow-2xl overflow-hidden flex flex-col justify-between group">
      
      {/* Map Header / Control Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="bg-neutral-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-amber-900/20 shadow-lg flex items-center gap-1.5 pointer-events-auto">
          <Compass className="w-4 h-4 text-amber-500 animate-spin-slow" />
          <span className="text-xs font-heading font-semibold text-neutral-200 uppercase tracking-wider">
            Guild Coffee Dist. Vector Grid
          </span>
        </div>

        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={() => setShowSatelliteOverlay(!showSatelliteOverlay)}
            className={`p-2 rounded-xl border backdrop-blur-md shadow-md transition-all ${
              showSatelliteOverlay
                ? 'bg-amber-800 border-amber-600 text-neutral-900'
                : 'bg-neutral-950/80 border-neutral-800 text-neutral-400 hover:text-amber-500'
            }`}
            title="Toggle Map Texture"
          >
            <Layers className="w-4 h-4" />
          </button>
          
          <div className="flex bg-neutral-950/80 backdrop-blur-md border border-neutral-800 rounded-xl overflow-hidden shadow-md">
            <button
              onClick={() => setZoom(Math.max(0.8, zoom - 0.2))}
              className="px-3 py-2 text-xs font-mono text-neutral-400 hover:text-amber-500 border-r border-neutral-800"
            >
              -
            </button>
            <span className="px-2.5 py-2 text-[10px] font-mono text-neutral-500 flex items-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(1.6, zoom + 0.2))}
              className="px-3 py-2 text-xs font-mono text-neutral-400 hover:text-amber-500"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* SVG Beautiful Vector Map */}
      <div className="relative flex-1 w-full h-full overflow-hidden select-none">
        
        {/* District Grid Background */}
        <div 
          className="absolute inset-0 transition-transform duration-500 origin-center flex items-center justify-center"
          style={{ transform: `scale(${zoom})` }}
        >
          <svg 
            viewBox="0 0 100 100" 
            className={`w-[450px] sm:w-[550px] md:w-[650px] h-[450px] sm:h-[550px] md:h-[650px] transition-all duration-700 ${
              showSatelliteOverlay ? 'text-amber-950/10' : 'text-amber-900/5'
            }`}
          >
            {/* Base Leather Paper Styling */}
            <defs>
              <pattern id="cozyGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.12" />
              </pattern>
              <radialGradient id="vignette" cx="50%" cy="50%" r="50%">
                <stop offset="60%" stopColor="transparent" stopOpacity="0" />
                <stop offset="100%" stopColor="#030201" stopOpacity="0.85" />
              </radialGradient>
              <linearGradient id="streamGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#412211" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#63321A" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#2E160A" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Grid Pattern */}
            <rect width="100" height="100" fill="url(#cozyGrid)" />

            {/* Winding Coffee River aka "The Caramel Stream" */}
            <path 
              d="M -10,35 C 20,45 40,25 60,35 C 80,45 90,65 110,60" 
              fill="none" 
              stroke="url(#streamGrad)" 
              strokeWidth="6" 
              strokeLinecap="round"
              className="animate-pulse"
            />
            <path 
              d="M -10,35 C 20,45 40,25 60,35 C 80,45 90,65 110,60" 
              fill="none" 
              stroke="#522f1d" 
              strokeWidth="0.5" 
              strokeDasharray="2,3"
              strokeLinecap="round"
            />
            {/* River Text */}
            <text x="18" y="37" fill="#6B3A1E" fontSize="1.4" fontFamily="monospace" letterSpacing="0.2" className="opacity-50 italic">
              Caramel Stream
            </text>

            {/* Stylized Local Roads */}
            {/* Arabica Blvd */}
            <path d="M 10,-10 L 10,110" fill="none" stroke="#2B1A11" strokeWidth="3" />
            <path d="M 10,-10 L 10,110" fill="none" stroke="#d97706" strokeWidth="0.25" strokeDasharray="1,2" className="opacity-40" />
            
            {/* Roastery Lane */}
            <path d="M -10,50 L 110,50" fill="none" stroke="#2B1A11" strokeWidth="2" />
            
            {/* Nomad Highway */}
            <path d="M -10,15 L 110,85" fill="none" stroke="#22150E" strokeWidth="3.5" />
            <path d="M -10,15 L 110,85" fill="none" stroke="#f5e6d3" strokeWidth="0.15" strokeDasharray="1,3" className="opacity-30" />

            {/* Parks / Green Zones ("Matcha Meadows") */}
            <rect x="25" y="60" width="18" height="12" rx="2" fill="#1C231E" opacity="0.3" stroke="#2E3C32" strokeWidth="0.25" />
            <text x="27" y="67" fill="#3D5043" fontSize="1.5" fontFamily="sans-serif" className="opacity-60 antialiased font-medium">
              Matcha Park
            </text>

            <rect x="75" y="10" width="15" height="15" rx="3" fill="#1C231E" opacity="0.3" stroke="#2E3C32" strokeWidth="0.25" />

            {/* Road Designations */}
            <text x="3" y="28" fill="#523A2E" fontSize="1.3" fontFamily="monospace" transform="rotate(-90 3 28)" className="opacity-40">
              Arabica Blvd
            </text>
            <text x="70" y="49" fill="#523A2E" fontSize="1.3" fontFamily="monospace" className="opacity-40">
              Roastery Lane
            </text>
            <text x="45" y="52" fill="#523A2E" fontSize="1.3" fontFamily="monospace" transform="rotate(32 45 52)" className="opacity-40">
              Nomad Way
            </text>

            {/* Interactive Cafe Location Hubs */}
            {cafes.map((cafe) => {
              const isSelected = selectedCafe?.id === cafe.id;
              const matchesFilter = filteredCafes.some(c => c.id === cafe.id);

              return (
                <g 
                  key={cafe.id}
                  onClick={() => onSelectCafe(cafe)}
                  className="cursor-pointer group/pin"
                >
                  {/* Subtle Glow Beam for Selected Cafe */}
                  {isSelected && (
                    <circle 
                      cx={cafe.lng} 
                      cy={cafe.lat} 
                      r="16" 
                      fill="url(#beamGrad)" 
                      className="animate-pulse"
                      opacity="0.15"
                    />
                  )}

                  {/* Pulsing Outer Range Radar representing Coverage or Activity */}
                  <circle
                    cx={cafe.lng}
                    cy={cafe.lat}
                    r={isSelected ? "9" : "5.5"}
                    fill="none"
                    stroke={isSelected ? '#f59e0b' : matchesFilter ? '#b45309' : '#451a03'}
                    strokeWidth="0.5"
                    className="animate-ping"
                    style={{ animationDuration: isSelected ? '1.5s' : '3s' }}
                    opacity={matchesFilter ? "0.6" : "0.15"}
                  />

                  {/* Solid pin background */}
                  <circle
                    cx={cafe.lng}
                    cy={cafe.lat}
                    r={isSelected ? "3.2" : "2"}
                    className="transition-all duration-300"
                    fill={isSelected ? '#f59e0b' : matchesFilter ? '#854d0e' : '#271206'}
                    stroke={isSelected ? '#fff' : '#451a03'}
                    strokeWidth="0.4"
                  />

                  {/* Micro pin details or center dot */}
                  <circle
                    cx={cafe.lng}
                    cy={cafe.lat}
                    r="0.7"
                    fill={isSelected ? '#78350f' : '#f5e6d3'}
                  />

                  {/* Cafe Brand Label */}
                  <g transform={`translate(${cafe.lng}, ${cafe.lat - 4.5})`}>
                    {/* Tiny background shield for labeling */}
                    <rect
                      x={-(cafe.name.length * 0.7)}
                      y="-1.8"
                      width={cafe.name.length * 1.4}
                      height="3.6"
                      rx="0.8"
                      fill="#0a0503"
                      fillOpacity={isSelected ? "0.95" : "0.75"}
                      stroke={isSelected ? "#ea580c" : matchesFilter ? "#92400e" : "#451a03"}
                      strokeWidth="0.2"
                      className="transition-all duration-300"
                    />
                    <text
                      textAnchor="middle"
                      y="0.8"
                      className="transition-all duration-300 antialiased font-sans font-bold select-none text-neutral-100"
                      fontSize="1.3"
                      fill={isSelected ? '#f59e0b' : matchesFilter ? '#ffdcb3' : '#a16207'}
                    >
                      {cafe.name}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Custom inner lighting beams patterns */}
            <defs>
              <radialGradient id="beamGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>
          </svg>

          {/* Heavy Luxury Vignette Shadow Layer */}
          <div className="absolute inset-0 bg-radial-vignette pointer-events-none opacity-85" />
        </div>

      </div>

      {/* Map Bottom Footer - Selected Cafe Miniature HUD */}
      <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none">
        
        {selectedCafe ? (
          <div className="bg-neutral-950/95 backdrop-blur-md rounded-xl border border-amber-900/35 p-3.5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 pointer-events-auto transition-all duration-300 transform translate-y-0 text-left">
            <div className="flex items-start gap-3">
              <span className="p-2.5 rounded-lg bg-amber-950/40 text-amber-500 border border-amber-950/50 mt-0.5 flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-heading font-bold text-neutral-100 text-sm sm:text-base tracking-tight leading-tight">
                    {selectedCafe.name}
                  </h4>
                  <span className="text-[10px] bg-amber-950/60 text-amber-500 px-2 py-0.5 rounded-full font-mono border border-amber-950/80">
                    {selectedCafe.wifiSpeed} Mbps
                  </span>
                  <span className="text-[10px] bg-purple-950/40 text-purple-400 px-2 py-0.5 rounded-full font-sans border border-purple-950/60">
                    ★ {selectedCafe.rating} Cafe
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-1 line-clamp-1 italic">
                  "{selectedCafe.tagline}"
                </p>
                <div className="flex gap-3 mt-2 text-[10px] font-mono text-neutral-400 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3 text-amber-500" /> Wifi Quality: {selectedCafe.workspaceRating.wifi}/5
                  </span>
                  <span className="flex items-center gap-1">
                    <Laptop className="w-3 h-3 text-amber-500" /> Outlets: {selectedCafe.workspaceRating.outlets}/5
                  </span>
                  <span className="flex items-center gap-1">
                    <Timer className="w-3 h-3 text-amber-500" /> {selectedCafe.openingHours}
                  </span>
                </div>
              </div>
            </div>

            <button
              id={`view-menu-btn-${selectedCafe.id}`}
              onClick={() => {
                const docElement = document.getElementById('core-menu-section');
                if (docElement) docElement.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-neutral-900 font-sans font-bold text-xs rounded-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-1 self-end md:self-center"
            >
              Order & Express Menu
            </button>
          </div>
        ) : (
          <div className="bg-neutral-900/80 backdrop-blur-md rounded-xl border border-neutral-800/40 p-3.5 text-center shadow-lg pointer-events-auto">
            <p className="text-xs text-neutral-400 font-sans">
              📍 Click dynamic map icons or locations to view coffee recipes and workspace metrics
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
