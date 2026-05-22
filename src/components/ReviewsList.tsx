import React, { useState, useEffect } from 'react';
import { Cafe, Review, WorkspaceRating } from '../types';
import { fetchReviews, addReviewToCafe } from '../lib/firebase';
import { Star, MessageSquarePlus, CheckCircle, Wifi, Signal, Laptop, VolumeX, Sparkles } from 'lucide-react';

interface ReviewsListProps {
  cafe: Cafe;
  onUpdateReviews: () => void;
}

export default function ReviewsList({ cafe, onUpdateReviews }: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  
  // Review inputs
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  
  // Workspace specific scores
  const [wifiScore, setWifiScore] = useState(4);
  const [outletScore, setOutletScore] = useState(4);
  const [seatingScore, setSeatingScore] = useState(4);
  const [noiseScore, setNoiseScore] = useState(4);

  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load reviews on mount or cafe change
  const loadReviewsList = async () => {
    const fetched = await fetchReviews(cafe.id);
    // CombineCurated reviews from STATIC_CAFES plus user submitted ones
    const staticReviews = cafe.reviews || [];
    const combined = [...fetched, ...staticReviews];
    
    // Deduplicate by ID
    const unique = combined.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
    setReviews(unique);
  };

  useEffect(() => {
    loadReviewsList();
    setIsAdding(false);
    setSuccessMsg('');
  }, [cafe]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !text.trim()) return;

    setIsSubmitting(true);
    const newWorkspaceRating: WorkspaceRating = {
      wifi: wifiScore,
      outlets: outletScore,
      seating: seatingScore,
      noise: noiseScore
    };

    const newReview: Review = {
      id: `review_${Date.now()}`,
      author: author.trim(),
      rating,
      text: text.trim(),
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      workspaceRating: newWorkspaceRating
    };

    try {
      await addReviewToCafe(cafe.id, newReview);
      setSuccessMsg('Thank you! Your coffee review has been published.');
      setAuthor('');
      setText('');
      setRating(5);
      
      // Reload reviews
      await loadReviewsList();
      onUpdateReviews();

      setTimeout(() => {
        setIsAdding(false);
        setSuccessMsg('');
      }, 3000);
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id={`cafe-reviews-section-${cafe.id}`} className="flex flex-col gap-6 text-left">
      
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading font-bold text-neutral-100 text-lg md:text-xl tracking-tight flex items-center gap-2">
            Reviews & Digital Nomad Logs
          </h3>
          <p className="text-xs text-neutral-400 font-mono mt-0.5">
            Real evaluations from local coders, screenwriters, and roasters
          </p>
        </div>

        {!isAdding && (
          <button
            id="start-review-btn"
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-955/30 border border-amber-900/35 text-amber-400 hover:text-amber-300 transition-colors text-xs font-heading font-medium"
          >
            <MessageSquarePlus className="w-4 h-4" /> Log Workspace Report
          </button>
        )}
      </div>

      {isAdding && (
        <form 
          onSubmit={handleSubmitReview} 
          className="bg-neutral-950/60 p-4 md:p-5 rounded-2xl border border-amber-950/30 flex flex-col gap-4 shadow-xl"
        >
          <h4 className="font-heading font-semibold text-neutral-200 text-sm">
            Deploy New Cafe Workspace Evaluation
          </h4>

          {successMsg ? (
            <div className="bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 p-4 rounded-xl flex items-center gap-2.5 text-xs font-sans">
              <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-505" />
              <span>{successMsg}</span>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              
              {/* Name & Stars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                    Your Name or Alias
                  </label>
                  <input
                    id="reviewer-name-input"
                    type="text"
                    required
                    placeholder="e.g. Linus Torvalds"
                    value={author}
                    onChange={e => setAuthor(e.target.value)}
                    className="bg-neutral-900 border border-neutral-800 focus:border-amber-700 text-neutral-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                    Coffee Rating
                  </label>
                  <div className="flex items-center gap-1.5 mt-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className="text-amber-500 hover:scale-110 transition-transform"
                      >
                        <Star 
                          className="w-5 h-5 fill-current" 
                          opacity={s <= rating ? 1 : 0.25} 
                        />
                      </button>
                    ))}
                    <span className="text-xs font-mono ml-2 text-neutral-400">
                      ({rating}/5 stars)
                    </span>
                  </div>
                </div>
              </div>

              {/* Workspace detailed Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-neutral-900/40 p-3.5 rounded-xl border border-neutral-800/30">
                
                {/* Wifi Rate */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-neutral-400 font-sans font-medium flex items-center justify-between">
                    <span className="flex items-center gap-1"><Wifi className="w-3.5 h-3.5 text-amber-500" /> Wifi Speed</span>
                    <span className="text-amber-500 font-mono text-xs">{wifiScore}/5</span>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={wifiScore}
                    onChange={(e) => setWifiScore(parseInt(e.target.value))}
                    className="accent-amber-500 w-full h-1 bg-neutral-950 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Outlets Rate */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-neutral-400 font-sans font-medium flex items-center justify-between">
                    <span className="flex items-center gap-1"><Laptop className="w-3.5 h-3.5 text-amber-500" /> Outlets Density</span>
                    <span className="text-amber-500 font-mono text-xs">{outletScore}/5</span>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={outletScore}
                    onChange={(e) => setOutletScore(parseInt(e.target.value))}
                    className="accent-amber-500 w-full h-1 bg-neutral-950 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Seating Rate */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-neutral-400 font-sans font-medium flex items-center justify-between">
                    <span className="flex items-center gap-1"><Signal className="w-3.5 h-3.5 text-amber-500" /> Seating Comfort</span>
                    <span className="text-amber-500 font-mono text-xs">{seatingScore}/5</span>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={seatingScore}
                    onChange={(e) => setSeatingScore(parseInt(e.target.value))}
                    className="accent-amber-500 w-full h-1 bg-neutral-950 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Noise quiet level Rate */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-neutral-400 font-sans font-medium flex items-center justify-between">
                    <span className="flex items-center gap-1"><VolumeX className="w-3.5 h-3.5 text-amber-500" /> Space Quietness</span>
                    <span className="text-amber-500 font-mono text-xs">{noiseScore}/5</span>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={noiseScore}
                    onChange={(e) => setNoiseScore(parseInt(e.target.value))}
                    className="accent-amber-500 w-full h-1 bg-neutral-950 rounded-lg cursor-pointer"
                  />
                </div>

              </div>

              {/* Review Text Area */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                  Tell us about your brew and study experience
                </label>
                <textarea
                  id="reviewer-text-input"
                  required
                  rows={3}
                  placeholder="e.g. Smooth flat white. The private library desks are absolute focus material. Plenty of charging blocks. Highly recommended..."
                  value={text}
                  onChange={e => setText(e.target.value)}
                  className="bg-neutral-900 border border-neutral-800 focus:border-amber-700 text-neutral-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none resize-none font-sans"
                />
              </div>

              {/* Form buttons */}
              <div className="flex justify-end gap-2.5 pt-1.5 border-t border-neutral-900">
                <button
                  type="button"
                  id="cancel-review-btn"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-xs font-sans text-neutral-400 hover:text-neutral-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-review-btn"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-605 text-neutral-900 hover:scale-102 active:scale-98 font-sans font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Publishing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" /> Publish Log
                    </>
                  )}
                </button>
              </div>

            </div>
          )}

        </form>
      )}

      {/* Reviews listings wrapper */}
      <div className="flex flex-col gap-4">
        {reviews.length === 0 ? (
          <div className="bg-neutral-950/20 p-6 text-center rounded-xl border border-neutral-800/20">
            <p className="text-xs text-neutral-400 font-sans">
              No digital reviews logged yet for this location. Be the first nomad coder to publish a review!
            </p>
          </div>
        ) : (
          reviews.map((rev) => (
            <div 
              key={rev.id} 
              className="bg-neutral-900/40 p-4 rounded-xl border border-amber-950/10 shadow hover:border-amber-950/20 transition-all flex flex-col gap-3"
            >
              <div className="flex justify-between items-start gap-3 flex-wrap">
                <div>
                  <h5 className="font-heading font-bold text-neutral-200 text-xs sm:text-sm">
                    {rev.author}
                  </h5>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    Logged on {rev.date}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 bg-neutral-950/60 px-2 py-1 rounded border border-neutral-800/30">
                  <div className="flex text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono font-bold text-neutral-300">
                    {rev.rating}.0
                  </span>
                </div>
              </div>

              <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                {rev.text}
              </p>

              {rev.workspaceRating && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 mt-1 border-t border-neutral-800/30 text-[10px] font-mono text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3 text-amber-500/80" /> wifi: {rev.workspaceRating.wifi}/5
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Laptop className="w-3 h-3 text-amber-500/80" /> outlets: {rev.workspaceRating.outlets}/5
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-amber-500/80" strokeWidth={2.5} /> seats: {rev.workspaceRating.seating}/5
                  </span>
                  <span className="flex items-center gap-1">
                    <VolumeX className="w-3 h-3 text-amber-500/80" /> quietness: {rev.workspaceRating.noise}/5
                  </span>
                </div>
              )}

            </div>
          ))
        )}
      </div>

    </div>
  );
}
