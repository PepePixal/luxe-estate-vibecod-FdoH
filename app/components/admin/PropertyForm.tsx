"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "../../lib/supabase"; 
import { Property } from "../../lib/properties";
import DynamicMap from "../ui/DynamicMap";

type Props = {
  dictionary: any;
  initialData?: Property | null;
};

export default function PropertyForm({ dictionary, initialData }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    price: initialData?.price || "",
    status: initialData?.status || "for-sale",
    type: initialData?.type || "Apartment",
    description: initialData?.description || "",
    location: initialData?.location || "",
    latitude: initialData?.latitude || "",
    longitude: initialData?.longitude || "",
    area: initialData?.area || "",
    year_built: initialData?.yearBuilt || "",
    bedrooms: initialData?.bedrooms || 0,
    bathrooms: initialData?.bathrooms || 0,
    parking: initialData?.parking || 0,
    amenities: initialData?.amenities || ["Garden"],
  });

  const amenitiesOptions = [
    { value: "Swimming Pool", label: dictionary.admin.properties.form.amenityOptions["Swimming Pool"] },
    { value: "Garden", label: dictionary.admin.properties.form.amenityOptions["Garden"] },
    { value: "Air Conditioning", label: dictionary.admin.properties.form.amenityOptions["Air Conditioning"] },
    { value: "Smart Home", label: dictionary.admin.properties.form.amenityOptions["Smart Home"] },
  ];

  const handleInputChange = (e: any) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleCheckbox = (value: string) => {
    setFormData((prev) => {
      const isSelected = prev.amenities.includes(value);
      if (isSelected) {
        return { ...prev, amenities: prev.amenities.filter((a) => a !== value) };
      } else {
        return { ...prev, amenities: [...prev.amenities, value] };
      }
    });
  };

  const handleIncrement = (field: "bedrooms" | "bathrooms" | "parking", delta: number) => {
    setFormData((prev) => {
      const newVal = parseInt(prev[field] as any) + delta;
      return { ...prev, [field]: Math.max(0, newVal) };
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = Array.from(e.target.files);
    
    setUploading(true);
    const newImageUrls: string[] = [];

    for (const file of files) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { data, error } = await supabase.storage
        .from('property-images')
        .upload(filePath, file);

      if (error) {
        console.error('Error uploading image:', error);
      } else if (data) {
        const { data: { publicUrl } } = supabase.storage
          .from('property-images')
          .getPublicUrl(data.path);
        newImageUrls.push(publicUrl);
      }
    }

    setImages(prev => [...prev, ...newImageUrls]);
    setUploading(false);
    
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages(images.filter((_, i) => i !== indexToRemove));
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substring(2, 6);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
        let parsedLat = parseFloat(String(formData.latitude).replace(',', '.'));
        let parsedLng = parseFloat(String(formData.longitude).replace(',', '.'));

        const payload = {
          title: formData.title,
          price: Number(formData.price),
          status: formData.status,
          type: formData.type,
          description: formData.description,
          location: formData.location,
          latitude: isNaN(parsedLat) ? 0 : parsedLat,
          longitude: isNaN(parsedLng) ? 0 : parsedLng,
        area: formData.area ? Number(formData.area) : null,
        year_built: formData.year_built ? Number(formData.year_built) : null,
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        parking: Number(formData.parking),
        amenities: formData.amenities,
        images: images.length > 0 ? images : ['/placeholder-property.svg'],
      };

      if (initialData?.id) {
         // Update
         const { error } = await supabase.from('properties')
           .update(payload)
           .eq('id', initialData.id);
           
         if (!error) {
           router.push('/admin/properties');
           router.refresh();
         } else {
           console.error("Supabase Error:", error);
           alert(`Error guardando: ${JSON.stringify(error)} - ${error.message} - Hint: ${error.hint} - Details: ${error.details}`);
         }
      } else {
         // Insert
         const { error } = await supabase.from('properties')
           .insert({
             ...payload,
             slug: generateSlug(formData.title)
           });
           
         if (!error) {
           router.push('/admin/properties');
           router.refresh();
         } else {
           console.error("Supabase Error:", error);
           alert(`Error creando propiedad: ${JSON.stringify(error)} | ${error.message} | Detalles: ${error.details}`);
         }
      }
    } catch (err: any) {
      console.error("Error in onSubmit:", err);
      alert(`Ocurrió un error inesperado: ${err?.message || JSON.stringify(err)}`);
    } finally {
      setLoading(false);
    }
  };

  const dict = dictionary.admin.properties.form;

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start w-full">
      {/* Col Span 8 */}
      <div className="xl:col-span-8 space-y-8">
         {/* Basic Info Block */}
         <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
               <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                  <span className="material-icons text-lg">info</span>
               </div>
               <h2 className="text-xl font-bold text-nordic">{dict.basicInfo}</h2>
            </div>
            <div className="p-8 space-y-6">
               <div className="group">
                  <label htmlFor="title" className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro">
                    {dict.propertyTitle} <span className="text-red-500">*</span>
                  </label>
                  <input id="title" type="text" required value={formData.title} onChange={handleInputChange} placeholder={dict.titlePlaceholder} className="w-full text-base px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro" />
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro">{dict.price} <span className="text-red-500">*</span></label>
                    <div className="relative">
                       <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-sf-pro text-sm">{dictionary.currency.symbol}</span>
                       <input id="price" type="number" required value={formData.price} onChange={handleInputChange} placeholder={dict.pricePlaceholder} className="w-full pl-7 pr-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-medium font-sf-pro" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro">{dict.status}</label>
                    <select id="status" value={formData.status} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer">
                      <option value="for-sale">{dict.statusOptions["for-sale"]}</option>
                      <option value="for-rent">{dict.statusOptions["for-rent"]}</option>
                      <option value="sold">{dict.statusOptions["sold"]}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="type" className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro">{dict.propertyType}</label>
                    <select id="type" value={formData.type} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer">
                      <option value="Apartment">{dict.typeOptions.Apartment}</option>
                      <option value="House">{dict.typeOptions.House}</option>
                      <option value="Villa">{dict.typeOptions.Villa}</option>
                      <option value="Penthouse">{dict.typeOptions.Penthouse}</option>
                      <option value="Commercial">{dict.typeOptions.commercial || "Commercial"}</option>
                    </select>
                  </div>
               </div>
            </div>
         </div>

         {/* Description */}
         <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
               <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                  <span className="material-icons text-lg">description</span>
               </div>
               <h2 className="text-xl font-bold text-nordic">{dict.description}</h2>
            </div>
            <div className="p-8">
               <div className="mb-3 flex gap-2 border-b border-gray-100 pb-2">
                 <button type="button" className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 rounded transition-colors"><span className="material-icons text-lg">format_bold</span></button>
                 <button type="button" className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 rounded transition-colors"><span className="material-icons text-lg">format_italic</span></button>
                 <button type="button" className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 rounded transition-colors"><span className="material-icons text-lg">format_list_bulleted</span></button>
               </div>
               <textarea id="description" value={formData.description} onChange={handleInputChange} placeholder={dict.descriptionPlaceholder} className="w-full px-4 py-3 rounded-md border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro leading-relaxed resize-y min-h-[200px]" />
               <div className="mt-2 text-right text-xs text-gray-400 font-sf-pro">
                  {formData.description.length} / 2000 {dict.characters}
               </div>
            </div>
         </div>

         {/* Gallery */}
         <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-hint-green/30 flex justify-between items-center bg-gradient-to-r from-hint-green/10 to-transparent">
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                     <span className="material-icons text-lg">image</span>
                  </div>
                  <h2 className="text-xl font-bold text-nordic">{dict.gallery}</h2>
               </div>
               <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded font-sf-pro">{dict.galleryFormats}</span>
            </div>
            <div className="p-8">
               <div className="relative border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50 p-10 text-center hover:bg-hint-green/10 hover:border-mosque/40 transition-colors cursor-pointer group">
                  <input type="file" multiple ref={fileInputRef} onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className="flex flex-col items-center justify-center space-y-3">
                     <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-mosque group-hover:scale-110 transition-transform duration-300">
                        {uploading ? <span className="material-icons text-2xl animate-spin">refresh</span> : <span className="material-icons text-2xl">cloud_upload</span>}
                     </div>
                     <div className="space-y-1">
                        <p className="text-base font-medium text-nordic font-sf-pro">{dict.uploadDrag}</p>
                        <p className="text-xs text-gray-400 font-sf-pro">{dict.uploadMax}</p>
                     </div>
                  </div>
               </div>
               <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                  {images.map((img, i) => (
                    <div key={i} className="aspect-square rounded-lg overflow-hidden relative group shadow-sm">
                      <Image src={img} alt="Gallery" fill sizes="(max-width: 640px) 50vw, 25vw" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-nordic/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                         <button type="button" onClick={() => handleRemoveImage(i)} className="w-8 h-8 rounded-full bg-white text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors"><span className="material-icons text-sm">delete</span></button>
                      </div>
                      {i === 0 && <span className="absolute top-2 left-2 bg-mosque text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm font-sf-pro uppercase tracking-wider">{dict.mainImage}</span>}
                    </div>
                  ))}
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:text-mosque hover:border-mosque hover:bg-hint-green/20 transition-all group">
                     <span className="material-icons group-hover:scale-110 transition-transform">add</span>
                     <span className="text-xs mt-1 font-medium font-sf-pro">{dict.addMore}</span>
                  </button>
               </div>
            </div>
         </div>
      </div>

      {/* Col Span 4 */}
      <div className="xl:col-span-4 space-y-8">
         {/* Location */}
         <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
               <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                  <span className="material-icons text-lg">place</span>
               </div>
               <h2 className="text-lg font-bold text-nordic">{dict.location}</h2>
            </div>
            <div className="p-6 space-y-4">
               <div>
                  <label htmlFor="location" className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro">{dict.address}</label>
                  <input id="location" value={formData.location} onChange={handleInputChange} type="text" placeholder={dict.addressPlaceholder} className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="latitude" className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro">{dict.latitude}</label>
                    <input id="latitude" value={formData.latitude} onChange={handleInputChange} type="text" placeholder={dict.latitudePlaceholder} className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" />
                  </div>
                  <div>
                    <label htmlFor="longitude" className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro">{dict.longitude}</label>
                    <input id="longitude" value={formData.longitude} onChange={handleInputChange} type="text" placeholder={dict.longitudePlaceholder} className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" />
                  </div>
               </div>
               <div className="relative min-h-[300px] w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200 group">
                  {(!isNaN(parseFloat(String(formData.latitude).replace(',', '.'))) && !isNaN(parseFloat(String(formData.longitude).replace(',', '.'))) && (parseFloat(String(formData.latitude).replace(',', '.')) !== 0 || parseFloat(String(formData.longitude).replace(',', '.')) !== 0)) ? (
                     <div className="w-full h-full" style={{ isolation: 'isolate' }}>
                        <DynamicMap latitude={parseFloat(String(formData.latitude).replace(',', '.'))} longitude={parseFloat(String(formData.longitude).replace(',', '.'))} title={formData.title || "Propiedad"} />
                     </div>
                  ) : (
                     <>
                        <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuAS55FY7gfArnlTpNsdabJk9nBO5uQJgOwIsl8beO34JRZ9dMmjLoIkTuTUO72Y9L5tUmQqTReQWebUWadAWwLusGmRQiIict5sqY--yRaOxuYpTzfR4vv4RKh1ex6oxY64e0kbSeMudNO6pv-gG0WzVWs-pDfvQm5IoTQ1mT-tAV49LDkXAHZl317M1-D7eZw3N8o2ExKWTgg6oMAXOFVnkApIqnb7TZHekwSw8pWQxpJV2EKI8EQKQbQXJaSbjN8gB1n8b-ueWj8" alt="Map View" fill sizes="(max-width: 1280px) 100vw, 33vw" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                           <span className="bg-white/90 text-nordic px-3 py-1.5 rounded shadow-sm backdrop-blur-sm text-xs font-bold font-sf-pro flex items-center gap-1">
                              <span className="material-icons text-sm text-mosque">map</span> {dict.mapPreview}
                           </span>
                        </div>
                     </>
                  )}
               </div>
            </div>
         </div>

         {/* Details */}
         <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
            <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
               <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                  <span className="material-icons text-lg">straighten</span>
               </div>
               <h2 className="text-lg font-bold text-nordic">{dict.details}</h2>
            </div>
            <div className="p-6 space-y-6">
               <div className="grid grid-cols-2 gap-4">
                  <div className="group">
                     <label htmlFor="area" className="text-xs text-gray-500 font-medium font-sf-pro mb-1 block">{dict.area}</label>
                     <input id="area" value={formData.area} onChange={handleInputChange} type="number" placeholder={dict.areaPlaceholder} className="w-full text-left px-3 py-2 rounded border-gray-200 bg-gray-50 text-nordic focus:bg-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm" />
                  </div>
                  <div className="group">
                     <label htmlFor="year_built" className="text-xs text-gray-500 font-medium font-sf-pro mb-1 block">{dict.yearBuilt}</label>
                     <input id="year_built" value={formData.year_built} onChange={handleInputChange} type="number" placeholder={dict.yearPlaceholder} className="w-full text-left px-3 py-2 rounded border-gray-200 bg-gray-50 text-nordic focus:bg-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm" />
                  </div>
               </div>
               <hr className="border-gray-100" />
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <label className="text-sm font-medium text-nordic font-sf-pro flex items-center gap-2">
                        <span className="material-icons text-gray-400 text-sm">bed</span> {dict.bedrooms}
                     </label>
                     <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                        <button type="button" onClick={() => handleIncrement("bedrooms", -1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100">-</button>
                        <input type="text" readOnly value={formData.bedrooms} className="w-10 text-center border-none bg-transparent text-nordic p-0 focus:ring-0 text-sm font-medium font-sf-pro" />
                        <button type="button" onClick={() => handleIncrement("bedrooms", 1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100">+</button>
                     </div>
                  </div>
                  <div className="flex items-center justify-between">
                     <label className="text-sm font-medium text-nordic font-sf-pro flex items-center gap-2">
                        <span className="material-icons text-gray-400 text-sm">shower</span> {dict.bathrooms}
                     </label>
                     <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                        <button type="button" onClick={() => handleIncrement("bathrooms", -1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100">-</button>
                        <input type="text" readOnly value={formData.bathrooms} className="w-10 text-center border-none bg-transparent text-nordic p-0 focus:ring-0 text-sm font-medium font-sf-pro" />
                        <button type="button" onClick={() => handleIncrement("bathrooms", 1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100">+</button>
                     </div>
                  </div>
                  <div className="flex items-center justify-between">
                     <label className="text-sm font-medium text-nordic font-sf-pro flex items-center gap-2">
                        <span className="material-icons text-gray-400 text-sm">directions_car</span> {dict.parking}
                     </label>
                     <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                        <button type="button" onClick={() => handleIncrement("parking", -1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100">-</button>
                        <input type="text" readOnly value={formData.parking} className="w-10 text-center border-none bg-transparent text-nordic p-0 focus:ring-0 text-sm font-medium font-sf-pro" />
                        <button type="button" onClick={() => handleIncrement("parking", 1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100">+</button>
                     </div>
                  </div>
               </div>
               <hr className="border-gray-100" />
               <div>
                  <h3 className="text-sm font-bold text-nordic mb-3 font-sf-pro uppercase tracking-wider text-xs text-gray-500">{dict.amenities}</h3>
                  <div className="space-y-2">
                     {amenitiesOptions.map((opt) => (
                       <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                          <input type="checkbox" checked={formData.amenities.includes(opt.value)} onChange={() => handleCheckbox(opt.value)} className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque" />
                          <span className="text-sm text-gray-700 font-sf-pro group-hover:text-nordic transition-colors">{opt.label}</span>
                       </label>
                     ))}
                  </div>
               </div>
               
               {/* Desktop Save Area */}
               <div className="pt-6 mt-6 border-t border-gray-100 hidden md:flex flex-col gap-3">
                   <button type="button" onClick={() => router.back()} className="w-full py-3 rounded-lg border border-gray-300 bg-white text-nordic font-medium font-sf-pro hover:bg-gray-50 transition-colors">
                      {dict.cancel}
                   </button>
                   <button type="submit" disabled={loading} className="w-full py-3 rounded-lg bg-mosque hover:bg-nordic text-white font-medium shadow-md transition-all duration-200 flex items-center justify-center gap-2 font-sf-pro">
                      <span className="material-icons text-sm">save</span>
                      {loading ? "..." : (initialData ? dict.save : dict.saveProperty)}
                   </button>
               </div>
            </div>
         </div>
      </div>
      
      {/* Mobile Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-xl md:hidden z-40 flex gap-3">
         <button type="button" onClick={() => router.back()} className="flex-1 py-3 rounded-lg border border-gray-300 bg-white text-nordic font-medium font-sf-pro">
            {dict.cancel}
         </button>
         <button type="submit" disabled={loading} className="flex-1 py-3 rounded-lg bg-mosque text-white font-medium font-sf-pro flex justify-center items-center gap-2">
            {loading ? "..." : (initialData ? dict.save : dict.saveProperty)}
         </button>
      </div>
    </form>
  );
}
