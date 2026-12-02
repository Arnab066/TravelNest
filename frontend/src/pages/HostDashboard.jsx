import React, { useState, useEffect } from 'react';
import { useAuth, API_BASE } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DollarSign,
  Home as HomeIcon,
  CalendarCheck,
  PlusCircle,
  Edit3,
  PauseCircle,
  PlayCircle,
  Trash2,
  Star,
  CheckCircle2,
  XCircle,
  Users,
  MapPin,
  Mail,
  Phone
} from 'lucide-react';

export default function HostDashboard({ setView, onEditListing, onViewListing }) {
  const { authHeaders } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('listings'); // 'listings' | 'reservations'
  const [properties, setProperties] = useState([]);
  const [summary, setSummary] = useState({
    totalEarnings: 0,
    activeListings: 0,
    totalListings: 0,
    upcomingCheckIns: 0,
    totalBookings: 0
  });
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHostData = async () => {
    setLoading(true);
    try {
      const [propsRes, bookRes] = await Promise.all([
        fetch(`${API_BASE}/listings/my-properties`, {
          credentials: 'include',
          headers: authHeaders()
        }),
        fetch(`${API_BASE}/bookings/host`, {
          credentials: 'include',
          headers: authHeaders()
        })
      ]);

      if (propsRes.ok) {
        const data = await propsRes.json();
        setProperties(data.properties || []);
        if (data.summary) setSummary(data.summary);
      }

      if (bookRes.ok) {
        setReservations(await bookRes.json());
      }
    } catch (err) {
      console.error('Host dashboard fetch error:', err);
      toast.error('Failed to load host dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHostData();
  }, []);

  const handleToggleActive = async (prop) => {
    try {
      const res = await fetch(`${API_BASE}/listings/${prop._id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ isActive: !prop.isActive })
      });
      if (res.ok) {
        toast.success(prop.isActive ? 'Listing paused.' : 'Listing activated and visible to guests!');
        fetchHostData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Could not update listing status');
      }
    } catch (err) {
      toast.error('Network error updating status');
    }
  };

  const handleDeleteListing = async (propId) => {
    if (!window.confirm('Delete this property permanently? All associated bookings will also be removed.')) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/listings/${propId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: authHeaders()
      });
      if (res.ok) {
        toast.success('Listing deleted.');
        fetchHostData();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to delete listing');
      }
    } catch (err) {
      toast.error('Network error deleting listing');
    }
  };

  const handleReservationStatus = async (bookingId, status) => {
    try {
      const res = await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Reservation marked as ${status}.`);
        fetchHostData();
      } else {
        toast.error(data.message || 'Action failed');
      }
    } catch (err) {
      toast.error('Network error updating reservation');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">Host Dashboard</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Track your earnings, manage your properties, and respond to guest reservations.
          </p>
        </div>

        <button
          onClick={() => {
            onEditListing(null);
            setView('create-listing');
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF385C] to-[#E61E4D] hover:brightness-105 text-white text-sm font-bold shadow-md transition cursor-pointer"
        >
          <PlusCircle size={17} />
          <span>List a New Property</span>
        </button>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Total Earnings
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="text-3xl font-bold text-neutral-900 mt-3">
            ${summary.totalEarnings.toLocaleString()}
          </div>
          <p className="text-xs text-neutral-500 mt-1">Net host payouts from confirmed & completed stays</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Active Listings
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#FF385C] flex items-center justify-center">
              <HomeIcon size={18} />
            </div>
          </div>
          <div className="text-3xl font-bold text-neutral-900 mt-3">
            {summary.activeListings}{' '}
            <span className="text-base font-medium text-neutral-400">/ {summary.totalListings}</span>
          </div>
          <p className="text-xs text-neutral-500 mt-1">Visible in public search and map discovery</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Upcoming Check-ins
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <CalendarCheck size={18} />
            </div>
          </div>
          <div className="text-3xl font-bold text-neutral-900 mt-3">{summary.upcomingCheckIns}</div>
          <p className="text-xs text-neutral-500 mt-1">{summary.totalBookings} total reservations all-time</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 mb-6">
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition cursor-pointer ${
            activeTab === 'listings'
              ? 'border-neutral-900 text-neutral-900'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          My Listings ({properties.length})
        </button>
        <button
          onClick={() => setActiveTab('reservations')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition cursor-pointer ${
            activeTab === 'reservations'
              ? 'border-neutral-900 text-neutral-900'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          Reservations ({reservations.length})
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-neutral-100 rounded-2xl" />
          ))}
        </div>
      ) : activeTab === 'listings' ? (
        properties.length === 0 ? (
          <div className="text-center py-20 px-6 rounded-3xl bg-neutral-50 border border-neutral-200">
            <HomeIcon size={40} className="mx-auto text-neutral-400 mb-3" />
            <h3 className="text-lg font-bold text-neutral-900">You haven't listed any properties yet</h3>
            <p className="text-sm text-neutral-500 mt-1">
              Launch our 6-step listing wizard to start welcoming travelers and earning income.
            </p>
            <button
              onClick={() => {
                onEditListing(null);
                setView('create-listing');
              }}
              className="mt-5 px-6 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-semibold cursor-pointer"
            >
              Create First Listing
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {properties.map((prop) => {
              const loc = [prop.location?.city, prop.location?.country].filter(Boolean).join(', ');
              return (
                <div
                  key={prop._id}
                  className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 shadow-xs hover:shadow-md transition"
                >
                  <img
                    src={
                      prop.images?.[0] ||
                      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&q=80'
                    }
                    alt={prop.title}
                    onClick={() => onViewListing(prop._id)}
                    className="w-full sm:w-36 h-36 rounded-xl object-cover cursor-pointer shrink-0 bg-neutral-100"
                  />

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          onClick={() => onViewListing(prop._id)}
                          className="text-base font-bold text-neutral-900 truncate cursor-pointer hover:underline"
                        >
                          {prop.title}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                            prop.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {prop.isActive ? 'Active' : 'Paused'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-neutral-500 mt-1">
                        <MapPin size={12} />
                        <span>{loc}</span>
                        <span>·</span>
                        <span>{prop.propertyType}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs font-semibold text-neutral-800">
                        <span>${prop.pricePerNight}/night</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Star size={12} className="fill-amber-400 text-amber-400" />
                          {prop.ratingAverage > 0 ? prop.ratingAverage.toFixed(1) : 'New'}
                        </span>
                        <span>·</span>
                        <span>{prop.bookingCount || 0} bookings</span>
                        <span>·</span>
                        <span className="text-emerald-700">${(prop.earnings || 0).toLocaleString()} earned</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-neutral-100">
                      <button
                        onClick={() => {
                          onEditListing(prop);
                          setView('create-listing');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-800 hover:border-neutral-900 cursor-pointer"
                      >
                        <Edit3 size={13} /> Edit
                      </button>

                      <button
                        onClick={() => handleToggleActive(prop)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-800 hover:border-neutral-900 cursor-pointer"
                      >
                        {prop.isActive ? (
                          <>
                            <PauseCircle size={13} className="text-amber-600" /> Pause
                          </>
                        ) : (
                          <>
                            <PlayCircle size={13} className="text-emerald-600" /> Activate
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleDeleteListing(prop._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer ml-auto"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : reservations.length === 0 ? (
        <div className="text-center py-20 px-6 rounded-3xl bg-neutral-50 border border-neutral-200">
          <CalendarCheck size={40} className="mx-auto text-neutral-400 mb-3" />
          <h3 className="text-lg font-bold text-neutral-900">No incoming reservations yet</h3>
          <p className="text-sm text-neutral-500 mt-1">
            When guests reserve one of your stays, their details and payout breakdown will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((booking) => {
            const hostPayout = Math.max(0, Number(booking.totalPrice || 0) - Number(booking.serviceFee || 0));
            const statusColor =
              booking.status === 'confirmed'
                ? 'bg-emerald-50 text-emerald-700'
                : booking.status === 'completed'
                  ? 'bg-sky-50 text-sky-700'
                  : booking.status === 'pending'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-rose-50 text-rose-700';

            return (
              <div
                key={booking._id}
                className="bg-white border border-neutral-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={
                      booking.property?.images?.[0] ||
                      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=200&q=80'
                    }
                    alt={booking.property?.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-neutral-100"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-bold text-neutral-900">
                        {booking.property?.title || 'Property'}
                      </h4>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${statusColor}`}>
                        {booking.status}
                      </span>
                    </div>

                    <div className="text-xs text-neutral-600 mt-1 flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-neutral-900">
                        Guest: {booking.guest?.name || 'Traveler'}
                      </span>
                      {booking.guest?.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail size={11} /> {booking.guest.email}
                        </span>
                      )}
                      {booking.guest?.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone size={11} /> {booking.guest.phone}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-neutral-500 mt-1.5 flex flex-wrap items-center gap-3">
                      <span>
                        Check-in: <strong className="text-neutral-800">{new Date(booking.checkInDate).toLocaleDateString()}</strong>
                      </span>
                      <span>
                        Check-out: <strong className="text-neutral-800">{new Date(booking.checkOutDate).toLocaleDateString()}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users size={12} /> {booking.numGuests} guest{booking.numGuests > 1 ? 's' : ''} ({booking.nightsCount}n)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-neutral-100">
                  <div className="text-left lg:text-right">
                    <div className="text-xs text-neutral-500">Host Payout</div>
                    <div className="text-lg font-bold text-neutral-900">${hostPayout.toLocaleString()}</div>
                    <div className="text-[11px] text-neutral-500 uppercase font-semibold">
                      Payment: {booking.paymentStatus}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {booking.status === 'pending' && (
                      <button
                        onClick={() => handleReservationStatus(booking._id, 'confirmed')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 size={14} /> Approve
                      </button>
                    )}
                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => handleReservationStatus(booking._id, 'completed')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 size={14} /> Complete
                      </button>
                    )}
                    {['pending', 'confirmed'].includes(booking.status) && (
                      <button
                        onClick={() => handleReservationStatus(booking._id, 'cancelled')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                      >
                        <XCircle size={14} /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
