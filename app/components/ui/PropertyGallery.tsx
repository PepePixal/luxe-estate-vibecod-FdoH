"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import type { Dictionary } from '../../i18n';

interface PropertyGalleryProps {
  images: string[];
  title: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  dictionary: Dictionary;
}

export default function PropertyGallery({ images, title, isFeatured, isNewArrival, dictionary }: PropertyGalleryProps) {
  const defaultMainImage = images && images.length > 0 ? images[0] : 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80';
  
  const thumbnails = Array(4).fill(defaultMainImage).map((defaultImg, index) => {
    return images && images[index] ? images[index] : defaultImg;
  });

  const [activeImage, setActiveImage] = useState(defaultMainImage);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="lg:col-span-8 space-y-4">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-sm group">
        <Image 
          alt={title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          src={activeImage}
          fill
          priority
        />
        <div className="absolute top-4 left-4 flex gap-2">
          {isFeatured && (
            <span className="bg-mosque text-white text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">{dictionary.property.featured}</span>
          )}
          {isNewArrival && (
            <span className="bg-white/90 backdrop-blur text-nordic text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">{dictionary.property.new}</span>
          )}
        </div>
        <button className="absolute bottom-4 right-4 bg-white/90 hover:bg-white text-nordic px-4 py-2 rounded-lg text-sm font-medium shadow-lg backdrop-blur transition-all flex items-center gap-2">
          <span className="material-icons text-sm">grid_view</span>
          {dictionary.property.viewAllPhotos}
        </button>
      </div>
      
      <div className="grid grid-cols-4 gap-2 sm:gap-4 pb-2">
        {thumbnails.map((imgUrl, i) => (
          <div 
            key={i} 
            onClick={() => {
              setActiveImage(imgUrl);
              setActiveIndex(i);
            }}
            className={`w-full aspect-[4/3] rounded-lg overflow-hidden cursor-pointer relative ${activeIndex === i ? 'ring-2 ring-mosque ring-offset-2 ring-offset-[#f8f9fa] opacity-100 z-10' : 'opacity-60 hover:opacity-100 transition-opacity'}`}
          >
            <Image alt={`Thumbnail ${i+1}`} fill className="object-cover" src={imgUrl} sizes="(max-width: 768px) 25vw, 20vw" />
          </div>
        ))}
      </div>
    </div>
  );
}
