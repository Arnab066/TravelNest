import React, { useState, useEffect } from 'react';
import { X, Minus, Plus } from 'lucide-react';

const AMENITY_OPTIONS = [
  'WiFi',
  'Pool',
  'AC',
  'Kitchen',
  'Parking',
  'TV',
  'Workspace',
  'Hot Tub',
  'Fireplace',
  'Washer',
  'Gym',
  'Beach Access'
];

const PROPERTY_TYPES = ['All', 'Entire Home', 'Private Room', 'Villa', 'Apartment', 'Cabin', 'Hotel Room'];

export default function FiltersModal({ isOpen, onClose, filters, onApply }) {
  const [minPrice, setMinPrice] = useState(filters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || 1000);
  const [propertyType, setPropertyType] = useState(filters.propertyType || 'All');
  const [bedrooms, setBedrooms] = useState(filters.bedrooms || 0);
  const [beds, setBeds] = useState(filters.beds || 0);
  const [amenities, setAmenities] = useState(filters.amenities || []);

  useEffect(() => {
    if (isOpen) {
      setMinPrice(filters.minPrice || '');
      setMaxPrice(filters.maxPrice || 1000);
      setPropertyType(filters.propertyType || 'All');
      setBedrooms(filters.bedrooms || 0);
      setBeds(filters.beds || 0);
      setAmenities(filters.amenities || []);
    }
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const toggleAmenity = (am) => {
    setAmenities((prev) => (prev.includes(am) ? prev.filter((a) => a !== am) : [...prev, am]));
  };

  const handleClear = () => {
    setMinPrice('');
    setMaxPrice(1000);
    setPropertyType('All');
    setBedrooms(0);
    setBeds(0);
    setAmenities([]);
  };

  const handleApply = () => {
    onApply({
      minPrice: minPrice === '' ? '' : Number(minPrice),
      maxPrice: Number(maxPrice) >= 1000 ? '' : Number(maxPrice),
      propertyType,
      bedrooms,
      beds,
      amenities
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[1100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-100 transition text-neutral-700"
            aria-label="Close filters"
          >
            <X size={18} />
          </button>
          <h3 className="text-base font-bold text-neutral-900">Filters</h3>
          <div className="w-8" />
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-7 flex-1">
          {/* Price Range */}
          <div>
            <h4 className="text-lg font-bold text-neutral-900 mb-1">Price range</h4>
            <p className="text-xs text-neutral-500 mb-4">Nightly prices before fees and taxes</p>

            <input
              type="range"
              min={50}
              max={1000}
              step={10}
              value={maxPrice || 1000}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#FF385C] cursor-pointer mb-4"
            />

            <div className="grid grid-cols-2 gap-4">
              <div className="border border-neutral-300 rounded-xl px-3.5 py-2.5">
                <label className="block text-[11px] font-semibold text-neutral-500">Minimum ($)</label>
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                  className="w-full outline-none text-sm font-semibold text-neutral-900 mt-0.5"
                />
              </div>
              <div className="border border-neutral-300 rounded-xl px-3.5 py-2.5">
                <label className="block text-[11px] font-semibold text-neutral-500">Maximum ($)</label>
                <input
                  type="number"
                  min={50}
                  max={2000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full outline-none text-sm font-semibold text-neutral-900 mt-0.5"
                />
              </div>
            </div>
          </div>

          {/* Property Type */}
          <div className="pt-6 border-t border-neutral-200">
            <h4 className="text-lg font-bold text-neutral-900 mb-3">Property type</h4>
            <div className="flex flex-wrap gap-2">
              {PROPERTY_TYPES.map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => setPropertyType(pt)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition cursor-pointer ${
                    propertyType === pt
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                  }`}
                >
                  {pt}
                </button>
              ))}
            </div>
          </div>

          {/* Rooms & Beds */}
          <div className="pt-6 border-t border-neutral-200 space-y-4">
            <h4 className="text-lg font-bold text-neutral-900">Rooms and beds</h4>

            {[
              { label: 'Bedrooms', value: bedrooms, setter: setBedrooms },
              { label: 'Beds', value: beds, setter: setBeds }
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-800">{row.label}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => row.setter(Math.max(0, row.value - 1))}
                    disabled={row.value === 0}
                    className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 disabled:opacity-30 cursor-pointer"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">
                    {row.value === 0 ? 'Any' : `${row.value}+`}
                  </span>
                  <button
                    type="button"
                    onClick={() => row.setter(row.value + 1)}
                    className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Amenities */}
          <div className="pt-6 border-t border-neutral-200">
            <h4 className="text-lg font-bold text-neutral-900 mb-3">Amenities</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AMENITY_OPTIONS.map((am) => {
                const checked = amenities.includes(am);
                return (
                  <label
                    key={am}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer transition text-sm font-medium ${
                      checked
                        ? 'border-neutral-900 bg-neutral-50 text-neutral-900 font-semibold'
                        : 'border-neutral-200 text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(am)}
                      className="accent-neutral-900 w-4 h-4 rounded"
                    />
                    <span>{am === 'Parking' ? 'Free Parking' : am}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-between bg-white">
          <button
            type="button"
            onClick={handleClear}
            className="text-sm font-semibold text-neutral-800 underline hover:text-black cursor-pointer"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-6 py-3 rounded-xl bg-neutral-900 hover:bg-black text-white text-sm font-semibold transition cursor-pointer"
          >
            Show places
          </button>
        </div>
      </div>
    </div>
  );
}
