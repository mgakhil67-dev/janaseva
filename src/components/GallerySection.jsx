'use client';

import { useState } from 'react';
import { Image as ImageIcon, X, ZoomIn } from 'lucide-react';
import { GALLERY_CATEGORY_NAMES } from '@/lib/validation';

export default function GallerySection({ items = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const categories = ['All', ...GALLERY_CATEGORY_NAMES];
  const filtered =
    selectedCategory === 'All'
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <section id="gallery" className="bg-[#FAF8F3] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
              Photo Gallery
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#1F2421] sm:text-4xl">
              Moments from Our Ashrama Community
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#525B56]">
              All photographs are published with appropriate consent while
              upholding strict child privacy standards.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-[#1B4332] text-white shadow-sm'
                    : 'border border-[#DCD4C0] bg-white text-[#1F2421] hover:bg-[#F2EDE2]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid or Empty State */}
        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D3C9B2] bg-[#F2EDE2]/60 px-6 py-16 text-center">
            <ImageIcon className="h-10 w-10 text-[#1B4332]/60" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-[#1F2421]">
              {items.length === 0
                ? 'Ashrama Photographs Coming Soon'
                : `No Photographs in "${selectedCategory}" Yet`}
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#525B56]">
              {items.length === 0
                ? 'Verified Ashrama activity and community photographs can be uploaded directly by administrators via the Admin Dashboard.'
                : 'Select another category above to explore available community photos.'}
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group relative overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#F2EDE2]">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[#133024]/30 opacity-0 transition group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B4332]">
                      <ZoomIn className="h-3.5 w-3.5" />
                      View Photo
                    </span>
                  </div>
                  <span className="absolute left-3 top-3 rounded-full bg-[#FAF8F3]/95 px-3 py-1 text-[11px] font-semibold text-[#1B4332]">
                    {item.category}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-xl font-bold text-[#1F2421]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#525B56]">
                      {item.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#FAF8F3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="bg-black">
              <img
                src={lightboxItem.image_url}
                alt={lightboxItem.title}
                className="mx-auto max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="p-5">
              <span className="inline-block rounded-full bg-[#F2EDE2] px-3 py-1 text-xs font-semibold text-[#1B4332]">
                {lightboxItem.category}
              </span>
              <h3 className="mt-2 font-serif text-2xl font-bold text-[#1F2421]">
                {lightboxItem.title}
              </h3>
              {lightboxItem.description && (
                <p className="mt-1 text-sm text-[#525B56]">
                  {lightboxItem.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
