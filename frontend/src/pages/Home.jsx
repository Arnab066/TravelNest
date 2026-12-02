import React, { useState, useEffect } from 'react';
import { API_BASE } from '../context/AuthContext';
import FiltersModal from '../components/FiltersModal';
import LeafletMap from '../components/LeafletMap';
import {
  Globe,
  Home as HomeIcon,
  DoorOpen,
  Castle,
  Warehouse,
  Waves,
  Building2,
  SlidersHorizontal,
  Map as MapIcon,
  LayoutGrid,
  Star,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  MapPin
} from 'lucide-react';

const CATEGORIES = [
  { name: 'All', label: 'All Stays', icon: Globe },
  { name: 'Entire Homes', label: 'Entire Homes', icon: HomeIcon },
  { name: 'Private Rooms', label: 'Private Rooms', icon: DoorOpen },
  { name: 'Villas', label: 'Villas', icon: Castle },
  { name: 'Cabins', label: 'Cabins', icon: Warehouse },
  { name: 'Beachfront', label: 'Beachfront', icon: Waves },
  { name: 'Hotels', label: 'Hotels', icon: Building2 }
];

function PropertyCard({ listing, nightsCount, onSelect }) {
  const [imgIdx, setImgIdx] = useState(0);
  const images =
    listing.images?.length > 0
      ? listing.images
      : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'];

  const prevImg = (e) => {
    e.stopPropagation();
    setImgIdx((i) => (i === 0 ? images.length - 1 : i - 1));
  };

  const nextImg = (e) => {
    e.stopPropagation();
    setImgIdx((i) => (i === images.length - 1 ? 0 : i + 1));
  };

  const locLabel = [listing.location?.city, listing.location?.country].filter(Boolean).join(', ');
  const estimatedTotal =
    nightsCount > 0
      ? nightsCount * listing.pricePerNight +
        (listing.cleaningFee || 0) +
        Math.round(nightsCount * listing.pricePerNight * 0.12)
      : null;

  return (
    <div
      onClick={() => onSelect(listing._id)}
      className="group cursor-pointer flex flex-col"
    >
      {/* Image Carousel */}
      <div className="relative aspect-[4/3.6] rounded-2xl overflow-hidden bg-neutral-200 mb-3">
        <img
          src={images[imgIdx]}
          alt={listing.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
        />

        {/* Property Type Badge */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 backdrop-blur-xs text-neutral-900 shadow-xs">
          {listing.propertyType}
        </span>

        {/* Carousel Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImg}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-neutral-900 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={nextImg}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-neutral-900 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>

            {/* Dots */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.slice(0, 5).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === imgIdx ? 'w-3 bg-white' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Meta */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[15px] font-bold text-neutral-900 truncate">{locLabel}</h3>
        <div className="flex items-center gap-1 text-sm font-semibold text-neutral-900 shrink-0">
          <Star size={13} className="fill-neutral-900 text-neutral-900" />
          <span>{listing.ratingAverage > 0 ? listing.ratingAverage.toFixed(1) : 'New'}</span>
        </div>
      </div>

      <p className="text-sm text-neutral-500 truncate mt-0.5">{listing.title}</p>
      <p className="text-xs text-neutral-500 mt-0.5">
        {listing.maxGuests} guests · {listing.bedrooms} bed{listing.bedrooms !== 1 ? 's' : ''} ·{' '}
        {listing.bathrooms} bath{listing.bathrooms !== 1 ? 's' : ''}
      </p>

      <div className="mt-2 flex items-baseline justify-between">
        <div>
          <span className="text-[15px] font-bold text-neutral-900">${listing.pricePerNight}</span>
          <span className="text-sm text-neutral-600"> night</span>
        </div>
        {estimatedTotal && (
          <span className="text-xs text-neutral-500 underline font-medium">
            ${estimatedTotal.toLocaleString()} total ({nightsCount}n)
          </span>
        )}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/3.6] rounded-2xl bg-neutral-200 mb-3" />
      <div className="flex justify-between gap-4">
        <div className="h-4 bg-neutral-200 rounded-md w-2/3" />
        <div className="h-4 bg-neutral-200 rounded-md w-10" />
      </div>
      <div className="h-3.5 bg-neutral-200 rounded-md w-5/6 mt-2" />
      <div className="h-3 bg-neutral-200 rounded-md w-1/2 mt-1.5" />
      <div className="h-4 bg-neutral-200 rounded-md w-1/3 mt-3" />
    </div>
  );
}

export default function Home({ searchParams, setView, setSelectedListingId }) {
  const [listings, setListings] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    propertyType: 'All',
    bedrooms: 0,
    beds: 0,
    amenities: []
  });
  const [sortBy, setSortBy] = useState('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);

  const nightsCount =
    searchParams?.checkIn && searchParams?.checkOut
      ? Math.max(
          0,
          Math.round(
            (new Date(searchParams.checkOut) - new Date(searchParams.checkIn)) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  const activeFilterCount =
    (filters.minPrice !== '' ? 1 : 0) +
    (filters.maxPrice !== '' ? 1 : 0) +
    (filters.propertyType && filters.propertyType !== 'All' ? 1 : 0) +
    (filters.bedrooms > 0 ? 1 : 0) +
    (filters.beds > 0 ? 1 : 0) +
    (filters.amenities?.length || 0);

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchParams?.location) params.append('location', searchParams.location);
        if (searchParams?.checkIn) params.append('checkIn', searchParams.checkIn);
        if (searchParams?.checkOut) params.append('checkOut', searchParams.checkOut);
        if (searchParams?.guests) params.append('guests', searchParams.guests);
        if (activeCategory !== 'All') params.append('category', activeCategory);
        if (filters.propertyType && filters.propertyType !== 'All') {
          params.append('propertyType', filters.propertyType);
        }
        if (filters.minPrice !== '') params.append('minPrice', filters.minPrice);
        if (filters.maxPrice !== '') params.append('maxPrice', filters.maxPrice);
        if (filters.bedrooms > 0) params.append('bedrooms', filters.bedrooms);
        if (filters.beds > 0) params.append('beds', filters.beds);
        if (filters.amenities?.length > 0) {
          params.append('amenities', filters.amenities.join(','));
        }
        if (sortBy) params.append('sort', sortBy);

        const res = await fetch(`${API_BASE}/listings?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setListings(data);
        }
      } catch (err) {
        console.error('Error fetching listings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [activeCategory, searchParams, filters, sortBy]);

  const handleSelectListing = (id) => {
    setSelectedListingId(id);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetAllFilters = () => {
    setActiveCategory('All');
    setFilters({
      minPrice: '',
      maxPrice: '',
      propertyType: 'All',
      bedrooms: 0,
      beds: 0,
      amenities: []
    });
    setSortBy('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
      {/* Horizontal Category & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 pb-3 mb-6">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-1">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                className={`flex flex-col items-center gap-1.5 pb-2 border-b-2 transition shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-neutral-900 text-neutral-900'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 hover:border-neutral-300'
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                <span className="text-xs font-semibold whitespace-nowrap">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: Sort, Filters Modal, Map Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative flex items-center">
            <ArrowUpDown size={14} className="absolute left-3 text-neutral-500 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort listings"
              className="pl-8 pr-3 py-2.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-800 bg-white hover:border-neutral-500 outline-none cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Top Rated</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              activeFilterCount > 0
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900'
            }`}
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[10px] rounded-full bg-[#FF385C] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowMap(!showMap)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs font-semibold transition cursor-pointer"
          >
            {showMap ? <LayoutGrid size={14} /> : <MapIcon size={14} />}
            <span>{showMap ? 'Show List' : 'Show Map'}</span>
          </button>
        </div>
      </div>

      {/* Active Search Summary Banner */}
      {(searchParams?.location || searchParams?.checkIn || searchParams?.guests || activeFilterCount > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 px-4 py-3 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm">
          <div className="flex flex-wrap items-center gap-2 text-neutral-700">
            <MapPin size={15} className="text-[#FF385C]" />
            <span>
              Found <strong className="text-neutral-900">{listings.length}</strong> available{' '}
              {listings.length === 1 ? 'stay' : 'stays'}
              {searchParams?.location ? ` in "${searchParams.location}"` : ''}
              {searchParams?.checkIn && searchParams?.checkOut
                ? ` · ${searchParams.checkIn} to ${searchParams.checkOut}`
                : ''}
              {searchParams?.guests ? ` · ${searchParams.guests}+ guests` : ''}
            </span>
          </div>
          {activeFilterCount > 0 && (
            <button
              onClick={resetAllFilters}
              className="text-xs font-bold text-[#FF385C] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Map View OR Property Grid */}
      {showMap ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <LeafletMap
              mode="listings"
              listings={listings}
              onSelectListing={handleSelectListing}
              className="w-full h-[620px] rounded-2xl overflow-hidden border border-neutral-200 shadow-sm sticky top-24"
            />
          </div>
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            {loading ? (
              [...Array(3)].map((_, i) => <SkeletonCard key={i} />)
            ) : listings.length === 0 ? (
              <div className="text-center py-16 bg-neutral-50 rounded-2xl border border-neutral-200">
                <p className="text-sm font-semibold text-neutral-800">No properties match your map area</p>
              </div>
            ) : (
              listings.map((listing) => (
                <PropertyCard
                  key={listing._id}
                  listing={listing}
                  nightsCount={nightsCount}
                  onSelect={handleSelectListing}
                />
              ))
            )}
          </div>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-24 px-6 rounded-3xl bg-neutral-50 border border-neutral-200">
          <Globe size={44} className="mx-auto text-neutral-400 mb-3" />
          <h3 className="text-xl font-bold text-neutral-900">No exact matches found</h3>
          <p className="text-sm text-neutral-500 mt-1 max-w-md mx-auto">
            Try changing or removing some of your filters, adjusting your travel dates, or searching a broader destination.
          </p>
          <button
            onClick={resetAllFilters}
            className="mt-5 px-6 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-semibold hover:bg-black transition cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
          {listings.map((listing) => (
            <PropertyCard
              key={listing._id}
              listing={listing}
              nightsCount={nightsCount}
              onSelect={handleSelectListing}
            />
          ))}
        </div>
      )}

      {/* Filters Modal */}
      <FiltersModal
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onApply={setFilters}
      />
    </div>
  );
}
