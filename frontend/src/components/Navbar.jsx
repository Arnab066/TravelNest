import React, { useState, useRef, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Compass,
  Search,
  Menu,
  LogOut,
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  Minus,
  Plus,
  Calendar,
  Users,
  MapPin,
  X
} from 'lucide-react';

export default function Navbar({
  view,
  setView,
  searchParams,
  onSearch,
  onOpenAuth,
  onStartHosting
}) {
  const { user, logout, becomeHost } = useAuth();
  const toast = useToast();

  const [locationInput, setLocationInput] = useState(searchParams?.location || '');
  const [dateRange, setDateRange] = useState({
    from: searchParams?.checkIn ? new Date(searchParams.checkIn) : undefined,
    to: searchParams?.checkOut ? new Date(searchParams.checkOut) : undefined
  });
  const [adults, setAdults] = useState(searchParams?.adults || 1);
  const [childrenCount, setChildrenCount] = useState(searchParams?.children || 0);

  const [activePopover, setActivePopover] = useState(null); // 'dates' | 'guests' | null
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchBarRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBarRef.current && !searchBarRef.current.contains(e.target)) {
        setActivePopover(null);
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalGuests = adults + childrenCount;

  const handleSubmitSearch = (e) => {
    if (e) e.preventDefault();
    setActivePopover(null);
    onSearch({
      location: locationInput.trim(),
      checkIn: dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : '',
      checkOut: dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : '',
      guests: totalGuests > 1 || childrenCount > 0 ? totalGuests : '',
      adults,
      children: childrenCount
    });
  };

  const handleLogoClick = () => {
    setLocationInput('');
    setDateRange({ from: undefined, to: undefined });
    setAdults(1);
    setChildrenCount(0);
    setActivePopover(null);
    onSearch({ location: '', checkIn: '', checkOut: '', guests: '', adults: 1, children: 0 });
    setView('home');
  };

  const handleSwitchToHosting = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }
    if (view === 'host-dashboard' || view === 'create-listing') {
      setView('home');
      return;
    }
    if (!user.isHost) {
      const res = await becomeHost();
      if (res.success) {
        toast.success('Host Mode activated! Welcome to your Host Portal.');
      } else {
        toast.error(res.error || 'Could not switch to hosting');
        return;
      }
    }
    setView('host-dashboard');
  };

  const isHostView = view === 'host-dashboard' || view === 'create-listing';

  return (
    <header className="sticky top-0 z-[500] bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          onClick={handleLogoClick}
          className="flex items-center gap-2 shrink-0 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF385C] to-[#E61E4D] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
            <Compass size={20} strokeWidth={2.4} />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#FF385C] hidden sm:inline">
            travelnest
          </span>
        </button>

        {/* Airbnb-style Interactive Top Search Bar */}
        {!isHostView && (
          <div ref={searchBarRef} className="relative flex-1 max-w-2xl">
            <form
              onSubmit={handleSubmitSearch}
              className="flex items-center bg-white border border-neutral-300 rounded-full shadow-sm hover:shadow-md transition p-1.5 pl-4"
            >
              {/* Where */}
              <div className="flex-1 min-w-0 pr-2 border-r border-neutral-200">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                  Where
                </label>
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Search destinations"
                  className="w-full text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 outline-none bg-transparent truncate"
                />
              </div>

              {/* Check-in / Check-out trigger */}
              <button
                type="button"
                onClick={() => setActivePopover(activePopover === 'dates' ? null : 'dates')}
                className="hidden md:flex flex-col items-start px-4 border-r border-neutral-200 text-left cursor-pointer hover:bg-neutral-50 rounded-lg py-0.5 transition shrink-0"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                  Check in – Out
                </span>
                <span className="text-xs sm:text-sm text-neutral-600 font-medium truncate max-w-[150px]">
                  {dateRange?.from && dateRange?.to
                    ? `${format(dateRange.from, 'MMM d')} – ${format(dateRange.to, 'MMM d')}`
                    : dateRange?.from
                      ? `${format(dateRange.from, 'MMM d')} – ...`
                      : 'Add dates'}
                </span>
              </button>

              {/* Guests trigger */}
              <button
                type="button"
                onClick={() => setActivePopover(activePopover === 'guests' ? null : 'guests')}
                className="hidden sm:flex flex-col items-start px-4 text-left cursor-pointer hover:bg-neutral-50 rounded-lg py-0.5 transition shrink-0"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                  Who
                </span>
                <span className="text-xs sm:text-sm text-neutral-600 font-medium">
                  {totalGuests === 1 && childrenCount === 0
                    ? 'Add guests'
                    : `${totalGuests} guest${totalGuests > 1 ? 's' : ''}`}
                </span>
              </button>

              {/* Search CTA */}
              <button
                type="submit"
                className="ml-auto flex items-center gap-1.5 bg-[#FF385C] hover:bg-[#E01E4B] text-white rounded-full px-3.5 py-2.5 text-xs font-bold transition shadow-sm cursor-pointer shrink-0"
                aria-label="Search stays"
              >
                <Search size={15} strokeWidth={2.5} />
                <span className="hidden lg:inline">Search</span>
              </button>
            </form>

            {/* Dates Popover */}
            {activePopover === 'dates' && (
              <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+12px)] bg-white rounded-3xl shadow-2xl border border-neutral-200 p-5 z-[600]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-neutral-900">
                    <Calendar size={16} className="text-[#FF385C]" />
                    <span>Select travel dates</span>
                  </div>
                  {(dateRange?.from || dateRange?.to) && (
                    <button
                      type="button"
                      onClick={() => setDateRange({ from: undefined, to: undefined })}
                      className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 underline cursor-pointer"
                    >
                      Clear dates
                    </button>
                  )}
                </div>
                <DayPicker
                  mode="range"
                  selected={dateRange}
                  onSelect={(range) => setDateRange(range || { from: undefined, to: undefined })}
                  disabled={{ before: new Date() }}
                  numberOfMonths={2}
                />
                <div className="flex justify-end mt-3 pt-3 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={handleSubmitSearch}
                    className="px-5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-black cursor-pointer"
                  >
                    Apply dates
                  </button>
                </div>
              </div>
            )}

            {/* Guests Popover */}
            {activePopover === 'guests' && (
              <div className="absolute right-0 top-[calc(100%+12px)] w-80 bg-white rounded-3xl shadow-2xl border border-neutral-200 p-5 z-[600] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-neutral-900">Adults</div>
                    <div className="text-xs text-neutral-500">Ages 13 or above</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      disabled={adults <= 1}
                      className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 disabled:opacity-30 cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold">{adults}</span>
                    <button
                      type="button"
                      onClick={() => setAdults(Math.min(16, adults + 1))}
                      className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
                  <div>
                    <div className="text-sm font-bold text-neutral-900">Children</div>
                    <div className="text-xs text-neutral-500">Ages 2 – 12</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                      disabled={childrenCount <= 0}
                      className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 disabled:opacity-30 cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold">{childrenCount}</span>
                    <button
                      type="button"
                      onClick={() => setChildrenCount(Math.min(10, childrenCount + 1))}
                      className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSubmitSearch}
                    className="px-5 py-2 rounded-xl bg-[#FF385C] text-white text-xs font-bold hover:bg-[#E01E4B] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {isHostView && (
          <div className="hidden md:flex items-center gap-2 text-sm font-semibold text-neutral-700">
            <button
              onClick={() => setView('host-dashboard')}
              className={`px-4 py-2 rounded-full transition cursor-pointer ${
                view === 'host-dashboard'
                  ? 'bg-neutral-900 text-white'
                  : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              Host Dashboard
            </button>
            <button
              onClick={() => setView('create-listing')}
              className={`px-4 py-2 rounded-full transition cursor-pointer flex items-center gap-1.5 ${
                view === 'create-listing'
                  ? 'bg-[#FF385C] text-white'
                  : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              <PlusCircle size={15} />
              <span>List a Property</span>
            </button>
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleSwitchToHosting}
            className="hidden md:inline-flex items-center px-3.5 py-2 rounded-full text-sm font-semibold text-neutral-800 hover:bg-neutral-100 transition cursor-pointer"
          >
            {isHostView ? 'Switch to Traveling' : 'Switch to Hosting'}
          </button>

          {user ? (
            <div ref={menuRef} className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 pl-3 pr-1.5 py-1.5 rounded-full border border-neutral-300 hover:shadow-md transition bg-white cursor-pointer"
                aria-label="Account menu"
              >
                <Menu size={16} className="text-neutral-600" />
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-[calc(100%+10px)] w-60 bg-white rounded-2xl shadow-2xl border border-neutral-200 py-2 z-[600]">
                  <div className="px-4 py-3 border-b border-neutral-100">
                    <div className="text-sm font-bold text-neutral-900 truncate">{user.name}</div>
                    <div className="text-xs text-neutral-500 truncate">{user.email}</div>
                    <span
                      className={`inline-block mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        user.isHost
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {user.isHost ? 'Host & Guest' : 'Guest Account'}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        setView('trips');
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium text-neutral-800 hover:bg-neutral-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Briefcase size={15} className="text-neutral-500" />
                      <span>My Trips</span>
                    </button>

                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleSwitchToHosting();
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium text-neutral-800 hover:bg-neutral-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LayoutDashboard size={15} className="text-neutral-500" />
                      <span>Host Dashboard</span>
                    </button>

                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        onStartHosting();
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium text-neutral-800 hover:bg-neutral-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <PlusCircle size={15} className="text-[#FF385C]" />
                      <span>List Your Property</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-neutral-100">
                    <button
                      onClick={async () => {
                        setDropdownOpen(false);
                        await logout();
                        toast.info('You have been logged out.');
                        setView('home');
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut size={15} />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E01E4B] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile quick date & guest bar on small screens */}
      {!isHostView && (
        <div className="md:hidden px-4 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActivePopover(activePopover === 'dates' ? null : 'dates')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-700 shrink-0 bg-neutral-50"
          >
            <Calendar size={13} className="text-[#FF385C]" />
            <span>
              {dateRange?.from && dateRange?.to
                ? `${format(dateRange.from, 'MMM d')} – ${format(dateRange.to, 'MMM d')}`
                : 'Dates'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActivePopover(activePopover === 'guests' ? null : 'guests')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-700 shrink-0 bg-neutral-50"
          >
            <Users size={13} className="text-[#FF385C]" />
            <span>{totalGuests} guest{totalGuests > 1 ? 's' : ''}</span>
          </button>
          {(searchParams?.location || searchParams?.checkIn || searchParams?.guests) && (
            <button
              type="button"
              onClick={handleLogoClick}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-neutral-900 text-white text-xs font-semibold shrink-0"
            >
              <X size={12} /> Clear
            </button>
          )}
        </div>
      )}
    </header>
  );
}
