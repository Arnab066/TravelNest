import React, { useState, useEffect } from 'react';
import { useAuth, API_BASE } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Briefcase,
  MapPin,
  Calendar,
  Users,
  Star,
  Mail,
  Phone,
  Receipt,
  X,
  CheckCircle2,
  XCircle,
  Compass
} from 'lucide-react';

export default function GuestTrips({ setView, onViewListing }) {
  const { authHeaders } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Write a Review Modal State
  const [reviewBooking, setReviewBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/bookings/guest`, {
        credentials: 'include',
        headers: authHeaders()
      });
      if (res.ok) {
        setBookings(await res.json());
      }
    } catch (err) {
      console.error('Error fetching guest trips:', err);
      toast.error('Failed to load your trips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const res = await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: 'cancelled' })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Booking cancelled and refund initiated.');
        fetchTrips();
      } else {
        toast.error(data.message || 'Could not cancel booking');
      }
    } catch (err) {
      toast.error('Network error while cancelling');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 3) {
      toast.error('Please write a short review comment.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`${API_BASE}/reviews`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          propertyId: reviewBooking.propertyId,
          bookingId: reviewBooking._id,
          rating,
          comment: comment.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || 'Failed to submit review');
        return;
      }

      toast.success('Review submitted! Thank you for sharing your feedback.');
      setReviewBooking(null);
      setComment('');
      setRating(5);
      fetchTrips();
    } catch (err) {
      toast.error('Network error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const now = new Date();
  const upcomingTrips = bookings.filter(
    (b) => ['pending', 'confirmed'].includes(b.status) && new Date(b.checkOutDate) >= now
  );
  const pastTrips = bookings.filter(
    (b) =>
      b.status === 'completed' ||
      b.status === 'cancelled' ||
      (['pending', 'confirmed'].includes(b.status) && new Date(b.checkOutDate) < now)
  );

  const renderTripCard = (booking, isUpcoming) => {
    const prop = booking.property;
    const host = booking.host || prop?.host;
    const fullAddr = [
      prop?.location?.address,
      prop?.location?.city,
      prop?.location?.state,
      prop?.location?.country
    ]
      .filter(Boolean)
      .join(', ');

    const statusStyles =
      booking.status === 'confirmed'
        ? 'bg-emerald-50 text-emerald-700'
        : booking.status === 'completed'
          ? 'bg-sky-50 text-sky-700'
          : booking.status === 'pending'
            ? 'bg-amber-50 text-amber-700'
            : 'bg-rose-50 text-rose-700';

    const canReview =
      ['completed', 'confirmed'].includes(booking.status) && !booking.hasReviewed;

    return (
      <div
        key={booking._id}
        className="bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition"
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Image */}
          <div
            onClick={() => prop?._id && onViewListing(prop._id)}
            className="md:col-span-4 h-52 md:h-auto cursor-pointer overflow-hidden bg-neutral-100"
          >
            <img
              src={
                prop?.images?.[0] ||
                'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80'
              }
              alt={prop?.title}
              className="w-full h-full object-cover hover:scale-105 transition duration-500"
            />
          </div>

          {/* Info & Receipt */}
          <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${statusStyles}`}>
                    {booking.status}
                  </span>
                  <h3
                    onClick={() => prop?._id && onViewListing(prop._id)}
                    className="text-lg sm:text-xl font-bold text-neutral-900 mt-1.5 cursor-pointer hover:underline"
                  >
                    {prop?.title || 'Vacation Property'}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-xs text-neutral-500">Total Paid</div>
                  <div className="text-xl font-bold text-neutral-900">
                    ${Number(booking.totalPrice).toLocaleString()}
                  </div>
                  <div className="text-[11px] font-semibold uppercase text-emerald-700">
                    {booking.paymentStatus}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-1.5 text-sm text-neutral-600 mt-2">
                <MapPin size={15} className="text-[#FF385C] shrink-0 mt-0.5" />
                <span>{fullAddr || 'Address confirmed upon check-in'}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100 text-xs">
                <div className="space-y-1">
                  <div className="font-bold text-neutral-800 flex items-center gap-1.5">
                    <Calendar size={13} className="text-[#FF385C]" /> Stay Dates
                  </div>
                  <div className="text-neutral-600">
                    {new Date(booking.checkInDate).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}{' '}
                    →{' '}
                    {new Date(booking.checkOutDate).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                  <div className="text-neutral-500 flex items-center gap-1">
                    <Users size={12} /> {booking.numGuests} guest{booking.numGuests > 1 ? 's' : ''} ·{' '}
                    {booking.nightsCount} night{booking.nightsCount > 1 ? 's' : ''}
                  </div>
                </div>

                {/* Receipt Breakdown */}
                <div className="space-y-1 sm:border-l sm:border-neutral-200 sm:pl-3">
                  <div className="font-bold text-neutral-800 flex items-center gap-1.5">
                    <Receipt size={13} className="text-[#FF385C]" /> Receipt Summary
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>
                      ${booking.pricePerNightSnapshot} × {booking.nightsCount}n
                    </span>
                    <span>${(booking.pricePerNightSnapshot * booking.nightsCount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>Cleaning + Service</span>
                    <span>${((booking.cleaningFee || 0) + (booking.serviceFee || 0)).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Host Contact */}
              {host && (
                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-neutral-600">
                  <span className="font-semibold text-neutral-800">Host: {host.name}</span>
                  {host.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail size={12} /> {host.email}
                    </span>
                  )}
                  {host.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone size={12} /> {host.phone}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
              {canReview && (
                <button
                  onClick={() => {
                    setReviewBooking(booking);
                    setRating(5);
                    setComment('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs font-bold transition cursor-pointer"
                >
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  <span>Write a Review</span>
                </button>
              )}

              {booking.hasReviewed && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 px-3 py-1.5 rounded-xl bg-emerald-50">
                  <CheckCircle2 size={13} /> Reviewed
                </span>
              )}

              {isUpcoming && ['pending', 'confirmed'].includes(booking.status) && (
                <button
                  onClick={() => handleCancelBooking(booking._id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition cursor-pointer"
                >
                  <XCircle size={14} />
                  <span>Cancel Booking</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">Trips</h1>
        <p className="text-sm text-neutral-500 mt-1">
          View your upcoming itineraries, booking receipts, host contacts, and review past stays.
        </p>
      </div>

      {loading ? (
        <div className="space-y-5 animate-pulse">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-56 bg-neutral-100 rounded-3xl" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 px-6 rounded-3xl bg-neutral-50 border border-neutral-200">
          <Briefcase size={42} className="mx-auto text-neutral-400 mb-3" />
          <h3 className="text-xl font-bold text-neutral-900">No trips booked... yet!</h3>
          <p className="text-sm text-neutral-500 mt-1 max-w-md mx-auto">
            Time to dust off your bags and start planning your next adventure on TravelNest.
          </p>
          <button
            onClick={() => setView('home')}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF385C] hover:bg-[#E01E4B] text-white text-sm font-bold shadow-sm transition cursor-pointer"
          >
            <Compass size={16} />
            <span>Start Exploring</span>
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Upcoming Trips */}
          <section>
            <h2 className="text-lg font-bold text-neutral-900 mb-4">
              Upcoming Trips ({upcomingTrips.length})
            </h2>
            {upcomingTrips.length === 0 ? (
              <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-600">
                No upcoming reservations. Ready for your next getaway?{' '}
                <button
                  onClick={() => setView('home')}
                  className="font-bold text-[#FF385C] hover:underline cursor-pointer"
                >
                  Explore stays →
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {upcomingTrips.map((b) => renderTripCard(b, true))}
              </div>
            )}
          </section>

          {/* Past Stays */}
          {pastTrips.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-neutral-900 mb-4">
                Past Stays & History ({pastTrips.length})
              </h2>
              <div className="space-y-5">
                {pastTrips.map((b) => renderTripCard(b, false))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Write a Review Modal */}
      {reviewBooking && (
        <div
          className="fixed inset-0 z-[1100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setReviewBooking(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <button
                onClick={() => setReviewBooking(null)}
                className="p-2 rounded-full hover:bg-neutral-100 text-neutral-600"
                aria-label="Close review modal"
              >
                <X size={18} />
              </button>
              <h3 className="text-base font-bold text-neutral-900">Write a Review</h3>
              <div className="w-8" />
            </div>

            <form onSubmit={handleReviewSubmit} className="p-6 space-y-5">
              <div>
                <div className="text-xs font-semibold text-neutral-500">Reviewing your stay at</div>
                <div className="text-base font-bold text-neutral-900 mt-0.5">
                  {reviewBooking.property?.title}
                </div>
              </div>

              {/* Interactive 1-5 Star Selector */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-2">
                  Overall Rating ({rating} / 5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      type="button"
                      key={starVal}
                      onMouseEnter={() => setHoverRating(starVal)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(starVal)}
                      className="p-1 transition transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        size={30}
                        className={
                          starVal <= (hoverRating || rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-neutral-300'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                  Share your experience
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What stood out about this property, location, or host?"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF385C] to-[#E61E4D] hover:brightness-105 text-white font-bold text-sm shadow-md transition disabled:opacity-60 cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
