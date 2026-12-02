import React, { useState, useRef } from 'react';
import { useAuth, API_BASE } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LeafletMap from '../components/LeafletMap';
import {
  Home as HomeIcon,
  DoorOpen,
  Castle,
  Building2,
  Building,
  Warehouse,
  MapPin,
  Minus,
  Plus,
  Wifi,
  Wind,
  Waves,
  Utensils,
  Car,
  Tv,
  Laptop,
  Flame,
  Sparkles,
  UploadCloud,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Link as LinkIcon
} from 'lucide-react';

const PROPERTY_TYPE_CARDS = [
  { value: 'Entire Home', label: 'Entire house', desc: 'Guests have the whole place to themselves', icon: HomeIcon, category: 'Entire Homes' },
  { value: 'Private Room', label: 'Private room', desc: 'A private room in a home with shared spaces', icon: DoorOpen, category: 'Private Rooms' },
  { value: 'Villa', label: 'Villa', desc: 'Luxury standalone retreat with private grounds', icon: Castle, category: 'Villas' },
  { value: 'Hotel Room', label: 'Boutique hotel', desc: 'Curated hospitality suite with hotel amenities', icon: Building2, category: 'Hotels' },
  { value: 'Apartment', label: 'Apartment', desc: 'Modern urban condo or serviced flat', icon: Building, category: 'Entire Homes' },
  { value: 'Cabin', label: 'Cabin', desc: 'Cozy mountain, forest, or lakeside getaway', icon: Warehouse, category: 'Cabins' }
];

const AMENITY_CARDS = [
  { name: 'WiFi', label: 'Fast Wi-Fi', icon: Wifi },
  { name: 'AC', label: 'Air Conditioning', icon: Wind },
  { name: 'Pool', label: 'Pool', icon: Waves },
  { name: 'Kitchen', label: 'Full Kitchen', icon: Utensils },
  { name: 'Parking', label: 'Free Parking', icon: Car },
  { name: 'TV', label: 'Smart TV', icon: Tv },
  { name: 'Workspace', label: 'Dedicated Workspace', icon: Laptop },
  { name: 'Hot Tub', label: 'Hot Tub', icon: Flame },
  { name: 'Fireplace', label: 'Fireplace', icon: Flame },
  { name: 'Washer', label: 'Washer / Dryer', icon: Sparkles },
  { name: 'Gym', label: 'Gym Access', icon: Sparkles },
  { name: 'Beach Access', label: 'Beach Access', icon: Waves }
];

const TOTAL_STEPS = 6;

export default function CreateListing({ editingListing = null, setView, onComplete }) {
  const { authHeaders } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [formData, setFormData] = useState({
    propertyType: editingListing?.propertyType || 'Entire Home',
    category: editingListing?.category || 'Entire Homes',
    address: editingListing?.location?.address || '',
    city: editingListing?.location?.city || '',
    state: editingListing?.location?.state || '',
    country: editingListing?.location?.country || '',
    latitude: editingListing?.location?.latitude ?? 40.7128,
    longitude: editingListing?.location?.longitude ?? -74.006,
    maxGuests: editingListing?.maxGuests ?? 4,
    bedrooms: editingListing?.bedrooms ?? 2,
    beds: editingListing?.beds ?? 2,
    bathrooms: editingListing?.bathrooms ?? 1,
    amenities: editingListing?.amenities || ['WiFi', 'Kitchen'],
    images: editingListing?.images || [],
    title: editingListing?.title || '',
    description: editingListing?.description || '',
    pricePerNight: editingListing?.pricePerNight ?? 180,
    cleaningFee: editingListing?.cleaningFee ?? 40
  });

  const updateField = (key, val) => setFormData((prev) => ({ ...prev, [key]: val }));

  const toggleAmenity = (am) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(am)
        ? prev.amenities.filter((a) => a !== am)
        : [...prev.amenities, am]
    }));
  };

  const handleFilesUpload = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      toast.error('Please select image files (JPG, PNG, WEBP).');
      return;
    }

    const remaining = 8 - formData.images.length;
    if (remaining <= 0) {
      toast.error('Maximum 8 photos allowed per listing.');
      return;
    }

    const batch = files.slice(0, remaining);
    const body = new FormData();
    batch.forEach((f) => body.append('images', f));

    setUploading(true);
    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || 'Image upload failed');
        return;
      }
      setFormData((prev) => ({ ...prev, images: [...prev.images, ...data.urls] }));
      toast.success(`Uploaded ${data.urls.length} photo${data.urls.length > 1 ? 's' : ''}!`);
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Network error uploading images');
    } finally {
      setUploading(false);
    }
  };

  const addImageByUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (formData.images.length >= 8) {
      toast.error('Maximum 8 photos allowed.');
      return;
    }
    setFormData((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setImageUrlInput('');
  };

  const removeImage = (idx) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx)
    }));
  };

  const validateStep = () => {
    if (step === 2) {
      if (!formData.city.trim() || !formData.country.trim()) {
        toast.error('Please enter at least City and Country.');
        return false;
      }
    }
    if (step === 6) {
      if (!formData.title.trim() || formData.title.trim().length < 3) {
        toast.error('Please provide a catchy title (min 3 characters).');
        return false;
      }
      if (!formData.description.trim() || formData.description.trim().length < 10) {
        toast.error('Please write a description (min 10 characters).');
        return false;
      }
      if (Number(formData.pricePerNight) < 1) {
        toast.error('Price per night must be at least $1.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublish = async () => {
    if (!validateStep()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        propertyType: formData.propertyType,
        category: formData.category,
        location: {
          city: formData.city.trim(),
          state: formData.state.trim(),
          country: formData.country.trim(),
          address: formData.address.trim(),
          latitude: Number(formData.latitude),
          longitude: Number(formData.longitude)
        },
        pricePerNight: Number(formData.pricePerNight),
        cleaningFee: Number(formData.cleaningFee || 0),
        maxGuests: Number(formData.maxGuests),
        bedrooms: Number(formData.bedrooms),
        beds: Number(formData.beds),
        bathrooms: Number(formData.bathrooms),
        amenities: formData.amenities,
        images: formData.images
      };

      const url = editingListing
        ? `${API_BASE}/listings/${editingListing._id}`
        : `${API_BASE}/listings`;
      const method = editingListing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || 'Could not save listing');
        return;
      }

      toast.success(
        editingListing
          ? 'Property updated successfully!'
          : 'Your property is now live on TravelNest!'
      );
      if (onComplete) onComplete(data);
      setView('host-dashboard');
    } catch (err) {
      console.error('Publish listing error:', err);
      toast.error('Network error while publishing property');
    } finally {
      setSubmitting(false);
    }
  };

  const stepTitles = [
    'Property Type',
    'Location & Pin',
    'Capacity & Rooms',
    'Amenities',
    'Photos',
    'Pricing & Publish'
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => setView('host-dashboard')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back to Host Dashboard</span>
        </button>
        <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Step {step} of {TOTAL_STEPS} · {stepTitles[step - 1]}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="grid grid-cols-6 gap-2 mb-8">
        {stepTitles.map((label, idx) => {
          const num = idx + 1;
          return (
            <button
              type="button"
              key={label}
              onClick={() => num <= step && setStep(num)}
              className="text-left group cursor-pointer"
            >
              <div
                className={`h-1.5 rounded-full transition-all ${
                  num <= step ? 'bg-[#FF385C]' : 'bg-neutral-200'
                }`}
              />
              <span
                className={`hidden sm:block text-[11px] font-semibold mt-1.5 truncate ${
                  num === step ? 'text-neutral-900' : 'text-neutral-400'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Wizard Card */}
      <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-10 shadow-sm">
        {/* STEP 1: Property Type */}
        {step === 1 && (
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              {editingListing ? 'Edit your property type' : 'Which of these best describes your place?'}
            </h1>
            <p className="text-sm text-neutral-500 mt-1 mb-7">
              Pick the category that best matches what guests will book.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PROPERTY_TYPE_CARDS.map((card) => {
                const Icon = card.icon;
                const active = formData.propertyType === card.value;
                return (
                  <button
                    type="button"
                    key={card.value}
                    onClick={() => {
                      updateField('propertyType', card.value);
                      updateField('category', card.category);
                    }}
                    className={`p-5 rounded-2xl border-2 text-left transition cursor-pointer ${
                      active
                        ? 'border-neutral-900 bg-neutral-50 shadow-sm'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <Icon size={28} className={active ? 'text-[#FF385C]' : 'text-neutral-700'} />
                    <div className="text-base font-bold text-neutral-900 mt-3">{card.label}</div>
                    <div className="text-xs text-neutral-500 mt-1 leading-relaxed">{card.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Location & Interactive Map Pin */}
        {step === 2 && (
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">Where is your place located?</h1>
            <p className="text-sm text-neutral-500 mt-1 mb-6">
              Enter your address details and click or drag the pin on the map to mark your exact location.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">Street Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="e.g. 240 Ocean Drive, Suite 4"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">City *</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g. Barcelona"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">State / Region</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  placeholder="e.g. Catalonia"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">Country *</label>
                <input
                  type="text"
                  required
                  value={formData.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  placeholder="e.g. Spain"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-sm"
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-neutral-700 mb-1.5">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.latitude}
                    onChange={(e) => updateField('latitude', Number(e.target.value))}
                    className="w-full px-3 py-3 rounded-xl border border-neutral-300 text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-neutral-700 mb-1.5">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.longitude}
                    onChange={(e) => updateField('longitude', Number(e.target.value))}
                    className="w-full px-3 py-3 rounded-xl border border-neutral-300 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 mb-2">
              <MapPin size={14} className="text-[#FF385C]" />
              <span>Click anywhere on the map or drag the blue pin to adjust coordinates</span>
            </div>

            <LeafletMap
              mode="picker"
              center={[formData.latitude || 40.7128, formData.longitude || -74.006]}
              zoom={6}
              selectedPosition={{ latitude: formData.latitude, longitude: formData.longitude }}
              onPickPosition={({ latitude, longitude }) => {
                updateField('latitude', latitude);
                updateField('longitude', longitude);
              }}
              className="w-full h-[320px] rounded-2xl overflow-hidden border border-neutral-200"
            />
          </div>
        )}

        {/* STEP 3: Capacity & Rooms Steppers */}
        {step === 3 && (
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              Share some basics about your place
            </h1>
            <p className="text-sm text-neutral-500 mt-1 mb-7">
              Set maximum guest capacity and room counts so travelers can filter accurately.
            </p>

            <div className="divide-y divide-neutral-200 max-w-xl">
              {[
                { key: 'maxGuests', label: 'Guests', sub: 'Maximum guests allowed per stay', min: 1, max: 20, step: 1 },
                { key: 'bedrooms', label: 'Bedrooms', sub: 'Private sleeping rooms', min: 0, max: 15, step: 1 },
                { key: 'beds', label: 'Beds', sub: 'Total beds available', min: 1, max: 25, step: 1 },
                { key: 'bathrooms', label: 'Bathrooms', sub: 'Full and half baths', min: 0.5, max: 15, step: 0.5 }
              ].map((item) => (
                <div key={item.key} className="py-5 flex items-center justify-between">
                  <div>
                    <div className="text-base font-bold text-neutral-900">{item.label}</div>
                    <div className="text-xs text-neutral-500">{item.sub}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => updateField(item.key, Math.max(item.min, formData[item.key] - item.step))}
                      disabled={formData[item.key] <= item.min}
                      className="w-9 h-9 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 disabled:opacity-30 cursor-pointer"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center text-base font-bold text-neutral-900">
                      {formData[item.key]}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateField(item.key, Math.min(item.max, formData[item.key] + item.step))}
                      disabled={formData[item.key] >= item.max}
                      className="w-9 h-9 rounded-full border border-neutral-300 flex items-center justify-center hover:border-neutral-900 disabled:opacity-30 cursor-pointer"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Amenities Visual Cards */}
        {step === 4 && (
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              Tell guests what your place has to offer
            </h1>
            <p className="text-sm text-neutral-500 mt-1 mb-7">
              Select all amenities guests can enjoy during their stay.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {AMENITY_CARDS.map((am) => {
                const Icon = am.icon;
                const selected = formData.amenities.includes(am.name);
                return (
                  <button
                    type="button"
                    key={am.name}
                    onClick={() => toggleAmenity(am.name)}
                    className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer flex flex-col gap-2.5 ${
                      selected
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <Icon size={22} className={selected ? 'text-[#FF385C]' : 'text-neutral-700'} />
                    <span className="text-sm font-bold text-neutral-900">{am.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Drag-and-Drop Photo Uploader */}
        {step === 5 && (
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">Add photos of your property</h1>
            <p className="text-sm text-neutral-500 mt-1 mb-6">
              Upload up to 8 high-resolution photos (connected to <code>/api/upload</code>) or add image URLs.
            </p>

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFilesUpload(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${
                dragActive
                  ? 'border-[#FF385C] bg-rose-50/50'
                  : 'border-neutral-300 hover:border-neutral-500 bg-neutral-50/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFilesUpload(e.target.files)}
              />
              <UploadCloud size={38} className="mx-auto text-[#FF385C] mb-3" />
              <p className="text-sm font-bold text-neutral-900">
                {uploading ? 'Uploading photos...' : 'Drag & drop photos here, or click to browse'}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                JPG, PNG, or WEBP up to 5MB each ({formData.images.length}/8 uploaded)
              </p>
            </div>

            {/* Optional Paste URL */}
            <div className="flex gap-2 mt-4">
              <div className="relative flex-1">
                <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste an image URL (e.g. https://images.unsplash.com/...)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 text-sm outline-none focus:border-neutral-900"
                />
              </div>
              <button
                type="button"
                onClick={addImageByUrl}
                className="px-4 py-2.5 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-black cursor-pointer shrink-0"
              >
                Add URL
              </button>
            </div>

            {/* Previews Grid */}
            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                {formData.images.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative group aspect-square rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100"
                  >
                    <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-neutral-900/80 text-white text-[10px] font-bold">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-rose-600 opacity-0 group-hover:opacity-100 transition shadow cursor-pointer"
                      aria-label="Remove image"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 6: Title, Description, Pricing & Review Summary */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
                Finish up and publish
              </h1>
              <p className="text-sm text-neutral-500 mt-1">
                Give your stay a memorable title, write your story, and set your nightly pricing.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">Property Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. Sunlit Mediterranean Villa with Private Pool"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">Description *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe the atmosphere, views, neighborhood, and what makes your property unforgettable..."
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                    Price per night (USD $) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.pricePerNight}
                    onChange={(e) => updateField('pricePerNight', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-base font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                    Cleaning fee (USD $)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.cleaningFee}
                    onChange={(e) => updateField('cleaningFee', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-neutral-900 outline-none text-base font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Listing Preview Summary */}
            <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                <CheckCircle2 size={14} className="text-emerald-600" />
                <span>Listing Summary Preview</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <img
                  src={
                    formData.images[0] ||
                    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80'
                  }
                  alt="Cover preview"
                  className="w-full sm:w-36 h-28 rounded-xl object-cover bg-neutral-200 shrink-0"
                />
                <div className="space-y-1 text-sm">
                  <div className="font-bold text-neutral-900 text-base">
                    {formData.title || 'Untitled Property'}
                  </div>
                  <div className="text-neutral-600">
                    {formData.propertyType} · {[formData.city, formData.country].filter(Boolean).join(', ')}
                  </div>
                  <div className="text-xs text-neutral-500">
                    {formData.maxGuests} guests · {formData.bedrooms} bedrooms · {formData.beds} beds ·{' '}
                    {formData.bathrooms} baths · {formData.amenities.length} amenities
                  </div>
                  <div className="pt-1 font-bold text-neutral-900">
                    ${formData.pricePerNight || 0} / night{' '}
                    <span className="text-xs font-normal text-neutral-500">
                      (+${formData.cleaningFee || 0} cleaning fee)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-10 pt-6 border-t border-neutral-200 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-800 hover:border-neutral-900 disabled:opacity-30 cursor-pointer"
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-neutral-900 hover:bg-black text-white text-sm font-semibold transition cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handlePublish}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#FF385C] to-[#E61E4D] hover:brightness-105 text-white text-sm font-bold shadow-md transition disabled:opacity-60 cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Saving...'
                  : editingListing
                    ? 'Save Changes'
                    : 'Publish Property'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
