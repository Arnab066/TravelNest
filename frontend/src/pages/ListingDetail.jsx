import React, { useState, useEffect, useMemo } from 'react';
import { DayPicker } from 'react-day-picker';
import { format, eachDayOfInterval, isBefore, startOfDay } from 'date-fns';
import { useAuth, API_BASE } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LeafletMap from '../components/LeafletMap';
import {
  ArrowLeft,
  Star,
  MapPin,
  Wifi,
  Wind,
  Waves,
  Utensils,
  Car,
  Tv,
  Laptop,
  Flame,
  Sparkles,
  Check,
  Grid,
  X,
  ShieldCheck,
  CreditCard,
  Users,
  BedDouble,
  Bath,
  Home as HomeIcon,
  Calendar
} from 'lucide-react';

function AmenityIcon({ name }) {
  const lower = (name || '').toLowerCase();
  if (lower.includes('wifi')) return <Wifi size={20} className="text-neutral-700" />;
  if (lower.includes('ac') || lower.includes('air')) return <Wind size={20} className="text-neutral-700" />;
  if (lower.includes('pool') || lower.includes('ocean') || lower.includes('beach'))
    return <Waves size={20} className="text-neutral-700" />;
  if (lower.includes('kitchen')) return <Utensils size={20} className="text-neutral-700" />;
  if (lower.includes('parking')) return <Car size={20} className="text-neutral-700" />;
  if (lower.includes('tv')) return <Tv size={20} className="text-neutral-700" />;
  if (lower.includes('workspace')) return <Laptop size={20} className="text-neutral-700" />;
  if (lower.includes('fireplace') || lower.includes('hot tub'))
    return <Flame size={20} className="text-neutral-700" />;
  return <Sparkles size={20} className="text-neutral-700" />;
}

export default function ListingDetail({ listingId, setView, onOpenAuth }) {
  const { user, authHeaders } = useAuth();
  const toast = useToast();

  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [unavailableRanges, setUnavailableRanges] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAllPhotos, setShowAllPhotos] = useState(false);

  // Booking widget state
  const [dateRange, setDateRange] = useState({ from: undefined, to: undefined });
  const [numGuests, setNumGuests] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('stripe_test');
  const [calendarOpen, setCalendarOpen] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [listRes, revRes, unavailRes] = await Promise.all([
          fetch(`${API_BASE}/listings/${listingId}`),
          fetch(`${API_BASE}/reviews/property/${listingId}`),
          fetch(`${API_BASE}/bookings/unavailable-dates/${listingId}`)
        ]);

        if (listRes.ok) {
          setListing(await listRes.json());
        }
        if (revRes.ok) {
          setReviews(await revRes.json());
        }
        if (unavailRes.ok) {
          setUnavailableRanges(await unavailRes.json());
        }
      } catch (err) {
        console.error('Error loading listing details:', err);
        toast.error('Failed to load property details');
      } finally {
        setLoading(false);
      }
    };

    if (listingId) fetchAll();
  }, [listingId]);

  // Build disabled day matchers for react-day-picker
  const bookedIntervals = useMemo(() => {
    return unavailableRanges
      .map((r) => {
        const start = startOfDay(new Date(r.checkInDate));
        const end = startOfDay(new Date(r.checkOutDate));
        // Checkout morning is typically free for new check-in, so disable [start, end - 1 day]
        const lastBlocked = new Date(end.getTime() - 24 * 60 * 60 * 1000);
        if (lastBlocked < start) return null;
        return { from: start, to: lastBlocked };
      })
      .filter(Boolean);
  }, [unavailableRanges]);

  const disabledMatchers = useMemo(() => {
    return [{ before: startOfDay(new Date()) }, ...bookedIntervals];
  }, [bookedIntervals]);

  // Ensure selected range does not contain any already-booked date
  const rangeContainsBlockedDate = (from, to) => {
    if (!from || !to) return false;
    const selectedDays = eachDayOfInterval({
      start: startOfDay(from),
      end: new Date(startOfDay(to).getTime() - 24 * 60 * 60 * 1000)
    });
    return selectedDays.some((day) =>
      bookedIntervals.some((interval) => day >= interval.from && day <= interval.to)
    );
  };

  const handleDateSelect = (range) => {
    if (!range) {
      setDateRange({ from: undefined, to: undefined });
      return;
    }
    if (range.from && range.to && rangeContainsBlockedDate(range.from, range.to)) {
      toast.error('Your selected dates include already booked nights. Please select available dates.');
      setDateRange({ from: range.from, to: undefined });
      return;
    }
    setDateRange(range);
  };

  const nightsCount =
    dateRange?.from && dateRange?.to
      ? Math.max(
          0,
          Math.round(
            (startOfDay(dateRange.to) - startOfDay(dateRange.from)) / (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  const nightlySubtotal = listing ? nightsCount * Number(listing.pricePerNight) : 0;
  const cleaningFee = listing ? Number(listing.cleaningFee || 0) : 0;
  const serviceFee = nightsCount > 0 ? Math.round(nightlySubtotal * 0.12) : 0;
  const totalPrice = nightsCount > 0 ? nightlySubtotal + cleaningFee + serviceFee : 0;

  const isHostOfListing =
    user &&
    listing &&
    (listing.hostId?.toString() === user._id?.toString() ||
      listing.host?._id?.toString() === user._id?.toString());

  const handleReserve = async (e) => {
    e.preventDefault();

    if (!user) {
      onOpenAuth();
      return;
    }

    if (!dateRange?.from || !dateRange?.to || nightsCount < 1) {
      toast.error('Please select valid check-in and check-out dates.');
      setCalendarOpen(true);
      return;
    }

    if (isBefore(startOfDay(dateRange.to), startOfDay(dateRange.from))) {
      toast.error('Check-out must be after check-in.');
      return;
    }

    setBookingLoading(true);
    try {
      const res = await fetch(`${API_BASE}/bookings`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          propertyId: listing._id,
          checkInDate: format(dateRange.from, 'yyyy-MM-dd'),
          checkOutDate: format(dateRange.to, 'yyyy-MM-dd'),
          numGuests,
          paymentMethod
        })
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || 'Could not complete reservation');
        return;
      }

      toast.success('Reservation confirmed! Payment processed in Test Mode.');
      setView('trips');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Reservation error:', err);
      toast.error('Network error while creating reservation');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
        <div className="h-6 bg-neutral-200 rounded w-36" />
        <div className="h-9 bg-neutral-200 rounded w-2/3" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 h-[420px]">
          <div className="md:col-span-2 bg-neutral-200 rounded-2xl" />
          <div className="hidden md:grid grid-rows-2 gap-3">
            <div className="bg-neutral-200 rounded-xl" />
            <div className="bg-neutral-200 rounded-xl" />
          </div>
          <div className="hidden md:grid grid-rows-2 gap-3">
            <div className="bg-neutral-200 rounded-xl" />
            <div className="bg-neutral-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-neutral-900">Property not found</h2>
        <p className="text-sm text-neutral-500 mt-2">This listing may have been removed by its host.</p>
        <button
          onClick={() => setView('home')}
          className="mt-6 px-6 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-semibold cursor-pointer"
        >
          Back to Explore
        </button>
      </div>
    );
  }

  const images =
    listing.images?.length > 0
      ? listing.images
      : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80'];
  const galleryThumbs = [1, 2, 3, 4].map((idx) => images[idx] || images[idx % images.length]);
  const fullLocation = [listing.location?.city, listing.location?.state, listing.location?.country]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
      {/* Back button */}
      <button
        onClick={() => setView('home')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-700 hover:text-neutral-900 mb-4 cursor-pointer"
      >
        <ArrowLeft size={16} />
        <span>Back to all stays</span>
      </button>

      {/* Title & Subtitle */}
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
          {listing.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-neutral-700">
          <div className="flex items-center gap-1 font-semibold text-neutral-900">
            <Star size={15} className="fill-neutral-900 text-neutral-900" />
            <span>{listing.ratingAverage > 0 ? listing.ratingAverage.toFixed(2) : 'New'}</span>
            <span className="text-neutral-500 font-normal">
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
          <span>·</span>
          <div className="flex items-center gap-1 font-medium underline">
            <MapPin size={14} className="text-[#FF385C]" />
            <span>{fullLocation}</span>
          </div>
          <span>·</span>
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-xs font-semibold text-neutral-800">
            {listing.propertyType}
          </span>
        </div>
      </div>

      {/* Airbnb 1-Large + 4-Small Photo Gallery Grid */}
      <div className="relative grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2.5 rounded-2xl overflow-hidden h-[320px] sm:h-[440px] mb-10">
        <div
          onClick={() => setShowAllPhotos(true)}
          className="md:col-span-2 md:row-span-2 cursor-pointer overflow-hidden bg-neutral-100"
        >
          <img
            src={images[0]}
            alt={listing.title}
            className="w-full h-full object-cover hover:brightness-95 transition duration-300"
          />
        </div>

        {galleryThumbs.map((src, i) => (
          <div
            key={i}
            onClick={() => setShowAllPhotos(true)}
            className="hidden md:block cursor-pointer overflow-hidden bg-neutral-100"
          >
            <img
              src={src}
              alt={`${listing.title} view ${i + 2}`}
              className="w-full h-full object-cover hover:brightness-95 transition duration-300"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() => setShowAllPhotos(true)}
          className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 hover:bg-white border border-neutral-900 text-neutral-900 text-xs font-bold shadow-md transition cursor-pointer"
        >
          <Grid size={14} />
          <span>Show all photos ({images.length})</span>
        </button>
      </div>

      {/* Main Content + Sticky Right Booking Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Details Column */}
        <div className="lg:col-span-7 space-y-8">
          {/* Host & Capacity Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
            <div>
              <h2 className="text-xl font-bold text-neutral-900">
                {listing.propertyType} hosted by {listing.host?.name || 'TravelNest Host'}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-600 mt-1.5">
                <span className="inline-flex items-center gap-1">
                  <Users size={15} /> {listing.maxGuests} guests
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <HomeIcon size={15} /> {listing.bedrooms} bedroom{listing.bedrooms !== 1 ? 's' : ''}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <BedDouble size={15} /> {listing.beds} bed{listing.beds !== 1 ? 's' : ''}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Bath size={15} /> {listing.bathrooms} bath{listing.bathrooms !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {listing.host?.avatar ? (
              <img
                src={listing.host.avatar}
                alt={listing.host.name}
                className="w-14 h-14 rounded-full object-cover border border-neutral-200 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-neutral-900 text-white flex items-center justify-center text-lg font-bold shrink-0">
                {(listing.host?.name || 'H').charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Highlights */}
          <div className="space-y-4 pb-6 border-b border-neutral-200">
            <div className="flex items-start gap-4">
              <ShieldCheck size={24} className="text-neutral-800 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-neutral-900">Verified Host & Secure Booking</h4>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Instant calendar lock prevents double-bookings. Free cancellation up to 48 hours before check-in.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <MapPin size={24} className="text-neutral-800 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-neutral-900">Great Location</h4>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {listing.location?.address || fullLocation}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="pb-6 border-b border-neutral-200">
            <h3 className="text-lg font-bold text-neutral-900 mb-3">About this place</h3>
            <p className="text-[15px] text-neutral-700 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Amenities */}
          <div className="pb-6 border-b border-neutral-200">
            <h3 className="text-lg font-bold text-neutral-900 mb-4">What this place offers</h3>
            <div className="grid grid-cols-2 gap-4">
              {(listing.amenities || []).map((am, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm text-neutral-800">
                  <AmenityIcon name={am} />
                  <span>{am}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Location Map Pin */}
          <div className="pb-6 border-b border-neutral-200">
            <h3 className="text-lg font-bold text-neutral-900 mb-1">Where you'll be</h3>
            <p className="text-sm text-neutral-500 mb-4">{fullLocation}</p>
            <LeafletMap
              mode="pin"
              selectedPosition={{
                latitude: listing.location?.latitude ?? 46.0207,
                longitude: listing.location?.longitude ?? 7.7491
              }}
              className="w-full h-[320px] rounded-2xl overflow-hidden border border-neutral-200"
            />
          </div>

          {/* Verified Guest Reviews */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <Star size={20} className="fill-neutral-900 text-neutral-900" />
              <h3 className="text-xl font-bold text-neutral-900">
                {listing.ratingAverage > 0 ? `${listing.ratingAverage.toFixed(2)} · ` : ''}
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </h3>
            </div>

            {reviews.length === 0 ? (
              <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-600">
                No guest reviews yet. Complete a stay here to be the first to share your experience!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-5 rounded-2xl border border-neutral-200 bg-white space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      {rev.guest?.avatar ? (
                        <img
                          src={rev.guest.avatar}
                          alt={rev.guest.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center text-sm font-bold">
                          {(rev.guest?.name || 'G').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="text-sm font-bold text-neutral-900">
                          {rev.guest?.name || 'Verified Guest'}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {new Date(rev.createdAt).toLocaleDateString(undefined, {
                            month: 'long',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, idx) => (
                        <Star
                          key={idx}
                          size={13}
                          className={
                            idx < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-neutral-300'
                          }
                        />
                      ))}
                    </div>

                    <p className="text-sm text-neutral-700 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Booking Sidebar */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-white border border-neutral-200 rounded-3xl p-6 shadow-xl">
            <div className="flex items-baseline justify-between mb-5">
              <div>
                <span className="text-2xl font-bold text-neutral-900">${listing.pricePerNight}</span>
                <span className="text-sm text-neutral-500"> / night</span>
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-neutral-900">
                <Star size={14} className="fill-neutral-900 text-neutral-900" />
                <span>{listing.ratingAverage > 0 ? listing.ratingAverage.toFixed(1) : 'New'}</span>
                <span className="text-neutral-400 font-normal">({reviews.length})</span>
              </div>
            </div>

            <form onSubmit={handleReserve} className="space-y-4">
              {/* Check-in / Check-out Summary Box */}
              <div className="border border-neutral-300 rounded-2xl overflow-hidden">
                <div
                  onClick={() => setCalendarOpen(!calendarOpen)}
                  className="grid grid-cols-2 border-b border-neutral-300 cursor-pointer hover:bg-neutral-50 transition"
                >
                  <div className="p-3 border-r border-neutral-300">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                      Check-in
                    </span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {dateRange?.from ? format(dateRange.from, 'MMM d, yyyy') : 'Add date'}
                    </span>
                  </div>
                  <div className="p-3">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                      Check-out
                    </span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {dateRange?.to ? format(dateRange.to, 'MMM d, yyyy') : 'Add date'}
                    </span>
                  </div>
                </div>

                {/* Guests Selector */}
                <div className="p-3">
                  <label
                    htmlFor="detail-guests"
                    className="block text-[10px] font-bold uppercase tracking-wider text-neutral-800 mb-1"
                  >
                    Guests (max {listing.maxGuests})
                  </label>
                  <select
                    id="detail-guests"
                    value={numGuests}
                    onChange={(e) => setNumGuests(Number(e.target.value))}
                    className="w-full text-sm font-semibold text-neutral-900 outline-none bg-transparent cursor-pointer"
                  >
                    {[...Array(listing.maxGuests)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} guest{i > 0 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interactive react-day-picker with Disabled Booked Dates */}
              {calendarOpen && (
                <div className="p-3 rounded-2xl border border-neutral-200 bg-neutral-50/70 flex flex-col items-center">
                  <div className="w-full flex items-center justify-between mb-2 px-1">
                    <span className="text-xs font-semibold text-neutral-600 flex items-center gap-1.5">
                      <Calendar size={13} className="text-[#FF385C]" />
                      <span>Booked dates are disabled</span>
                    </span>
                    {(dateRange?.from || dateRange?.to) && (
                      <button
                        type="button"
                        onClick={() => setDateRange({ from: undefined, to: undefined })}
                        className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <DayPicker
                    mode="range"
                    selected={dateRange}
                    onSelect={handleDateSelect}
                    disabled={disabledMatchers}
                    numberOfMonths={1}
                  />
                </div>
              )}

              {/* Payment Gateway Test Mode Selector */}
              <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-800 mb-2">
                  <CreditCard size={14} className="text-[#FF385C]" />
                  <span>Test Checkout Method</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'stripe_test', label: 'Stripe (Test Mode)' },
                    { id: 'razorpay_test', label: 'Razorpay (Test Mode)' }
                  ].map((pm) => (
                    <button
                      type="button"
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reserve Button */}
              <button
                type="submit"
                disabled={bookingLoading || isHostOfListing}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF385C] to-[#E61E4D] hover:brightness-105 text-white font-bold text-base shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                {bookingLoading
                  ? 'Confirming Reservation...'
                  : isHostOfListing
                    ? 'You Host This Property'
                    : user
                      ? nightsCount > 0
                        ? `Reserve · $${totalPrice.toLocaleString()}`
                        : 'Reserve'
                      : 'Sign In to Reserve'}
              </button>

              {/* Itemized Price Breakdown */}
              {nightsCount > 0 && (
                <div className="pt-4 border-t border-neutral-200 space-y-2.5 text-sm">
                  <div className="flex justify-between text-neutral-700">
                    <span className="underline">
                      ${listing.pricePerNight} × {nightsCount} night{nightsCount > 1 ? 's' : ''}
                    </span>
                    <span>${nightlySubtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-neutral-700">
                    <span className="underline">Cleaning fee</span>
                    <span>${cleaningFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-neutral-700">
                    <span className="underline">TravelNest service fee (12%)</span>
                    <span>${serviceFee.toLocaleString()}</span>
                  </div>
                  <div className="pt-3 border-t border-neutral-200 flex justify-between font-bold text-base text-neutral-900">
                    <span>Total</span>
                    <span>${totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <p className="text-center text-xs text-neutral-500">
                <Check size={12} className="inline mr-1 text-emerald-600" />
                Instant confirmation with double-booking protection
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Show All Photos Modal */}
      {showAllPhotos && (
        <div
          className="fixed inset-0 z-[1200] bg-black/95 overflow-y-auto p-4 sm:p-8"
          onClick={() => setShowAllPhotos(false)}
        >
          <div className="max-w-5xl mx-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 sticky top-0 py-3 bg-black/80 backdrop-blur-sm z-10">
              <h3 className="text-white font-bold text-lg truncate pr-4">
                {listing.title} ({images.length} photos)
              </h3>
              <button
                onClick={() => setShowAllPhotos(false)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-neutral-900 text-xs font-bold hover:bg-neutral-200 cursor-pointer"
              >
                <X size={15} /> Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-10">
              {images.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={`Photo ${idx + 1}`}
                  className={`w-full rounded-2xl object-cover ${
                    idx === 0 ? 'sm:col-span-2 max-h-[520px]' : 'h-[320px]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
