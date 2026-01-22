import React, { useEffect, useState, useRef } from 'react';
import { getInventory, getStorageUrl } from '../services/supabaseService';
import { Vehicle, Language, VehicleDocument } from '../types';
import { DICTIONARY } from '../constants';
import { 
    ArrowUpRight, Gauge, Timer, Zap, Tag, X, ChevronLeft, ChevronRight, 
    Maximize2, Minimize2, CheckCircle2, Shield, Calendar, Move,
    Palette, Layers, Package, Play, Image as ImageIcon, Heart, Trash2,
    FileText, Download, Eye, Loader2, HardDrive, Printer,
    ZoomIn, ZoomOut, RotateCcw, Hand, MousePointer2
} from 'lucide-react';

interface FavoriteItem {
  id: string;
  url: string;
  vehicleName: string;
  vehicleId: string;
}

interface InventoryProps {
  lang: Language;
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1562426522-54a85664326d?q=80&w=2000&auto=format&fit=crop";

const Inventory: React.FC<InventoryProps> = ({ lang }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  
  // Gallery & Zoom & Media Tab State
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [modalImageLoaded, setModalImageLoaded] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<'gallery' | 'video' | 'document'>('gallery');
  const [activeDocument, setActiveDocument] = useState<VehicleDocument | null>(null);
  const [isDocLoading, setIsDocLoading] = useState(false);
  const [currentImageMeta, setCurrentImageMeta] = useState({ resolution: '---', size: '---' });
  const [isDocInteractive, setIsDocInteractive] = useState(false);
  
  // Image Retry State
  const [imageRetryStates, setImageRetryStates] = useState<Record<string, { count: number; failed: boolean }>>({});
  
  // Panning & Magnification State
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const imgRef = useRef<HTMLImageElement>(null);
  const lastTouchRef = useRef<number>(0);
  const t = DICTIONARY[lang];
  const isRTL = lang === 'he';

  useEffect(() => {
    const fetchVehicles = async () => {
      setLoading(true);
      // Artificial delay to ensure skeleton is visible and improve perceived value
      const minLoaderTime = new Promise(resolve => setTimeout(resolve, 1500));
      const [data] = await Promise.all([getInventory(), minLoaderTime]);
      setVehicles(data);
      setLoading(false);
    };
    fetchVehicles();

    // Load favorites from local storage
    const savedFavs = localStorage.getItem('gem-motors-favorites');
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {
        console.error("Failed to parse favorites", e);
      }
    }
  }, []);

  // Persist favorites
  useEffect(() => {
    localStorage.setItem('gem-motors-favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Reset states when modal/image changes
  useEffect(() => {
    if (selectedVehicle) {
        setCurrentImageIndex(0);
        setModalImageLoaded(false);
        setActiveMediaTab('gallery');
        setActiveDocument(null);
        setIsDocInteractive(false);
        resetZoom();
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = 'unset';
        setIsZoomed(false);
    }
  }, [selectedVehicle]);

  // Reset zoom when tab changes
  useEffect(() => {
      resetZoom();
      if (activeMediaTab !== 'document') {
          setIsDocInteractive(false);
      }
  }, [activeMediaTab]);

  // Fetch Image Size Metadata
  useEffect(() => {
    if (!selectedVehicle || activeMediaTab !== 'gallery') return;
    
    const url = (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex];
    
    if (!url) {
        setCurrentImageMeta({ size: 'Unknown', resolution: '---' });
        return;
    }

    setCurrentImageMeta(prev => ({ ...prev, size: 'Calculating...', resolution: '---' }));

    // Mock size for demo if Unsplash (since CORS often blocks HEAD)
    if (url.includes('unsplash.com')) {
         // Generate a consistent random-looking size based on index for stability
         const sizes = ['2.4 MB', '3.1 MB', '1.8 MB', '4.2 MB', '2.9 MB'];
         const mockSize = sizes[currentImageIndex % sizes.length];
         // Delay slightly to simulate fetch
         setTimeout(() => {
             setCurrentImageMeta(prev => ({ ...prev, size: mockSize }));
         }, 200);
         return;
    }

    fetch(url, { method: 'HEAD' })
        .then(res => {
            const size = res.headers.get('content-length');
            if (size) {
                const bytes = parseInt(size);
                const units = ['B', 'KB', 'MB', 'GB'];
                let u = 0;
                let s = bytes;
                while (s >= 1024 && u < units.length - 1) {
                    s /= 1024;
                    u++;
                }
                setCurrentImageMeta(prev => ({ ...prev, size: `${s.toFixed(1)} ${units[u]}` }));
            } else {
                setCurrentImageMeta(prev => ({ ...prev, size: 'Unknown' }));
            }
        })
        .catch(() => setCurrentImageMeta(prev => ({ ...prev, size: 'Unknown' })));
  }, [selectedVehicle, currentImageIndex, activeMediaTab]);

  const resetZoom = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleZoomIn = () => {
      setScale(s => Math.min(s + 0.5, 5));
  };

  const handleZoomOut = () => {
      setScale(s => Math.max(s - 0.5, 1));
      if (scale <= 1.5) setOffset({ x: 0, y: 0 }); // Recenter if zooming out close to 1
  };

  const handleImageLoad = (id: string) => {
    setLoadedImages(prev => ({ ...prev, [id]: true }));
  };

  // Robust Image Retry Logic
  const getImageUrl = (originalUrl: string) => {
      if (!originalUrl) return FALLBACK_IMAGE;
      const state = imageRetryStates[originalUrl];
      
      if (state?.failed) {
          return FALLBACK_IMAGE;
      }
      
      if (state?.count && state.count > 0) {
          // Append retry parameter to bust cache or force reload
          const separator = originalUrl.includes('?') ? '&' : '?';
          return `${originalUrl}${separator}retry=${state.count}`;
      }
      
      return originalUrl;
  };

  const handleImageRetry = (e: React.SyntheticEvent<HTMLImageElement, Event>, originalUrl: string) => {
      // If the current src is already the fallback, stop (prevent infinite loop)
      if (e.currentTarget.src === FALLBACK_IMAGE) return;
      
      const MAX_RETRIES = 3;
      
      setImageRetryStates(prev => {
          const current = prev[originalUrl] || { count: 0, failed: false };
          
          if (current.failed) return prev;

          if (current.count < MAX_RETRIES) {
              const attempt = current.count + 1;
              console.warn(`[Inventory] Image load failed: ${originalUrl}. Retrying attempt ${attempt}/${MAX_RETRIES} in 1.5s...`);
              
              // Schedule the state update to trigger a re-render with new URL
              setTimeout(() => {
                  setImageRetryStates(curr => ({
                      ...curr,
                      [originalUrl]: { count: attempt, failed: false }
                  }));
              }, 1500);
              
              return prev; // No immediate state change
          } else {
              console.error(`[Inventory] Image load permanently failed after ${MAX_RETRIES} attempts: ${originalUrl}`);
              return {
                  ...prev,
                  [originalUrl]: { count: current.count, failed: true }
              };
          }
      });
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat(lang === 'he' ? 'he-IL' : 'en-US', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleNextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!selectedVehicle) return;
    setModalImageLoaded(false);
    resetZoom();
    const gallery = selectedVehicle.gallery || [selectedVehicle.image_url];
    setCurrentImageIndex((prev) => (prev + 1) % gallery.length);
  };

  const handlePrevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!selectedVehicle) return;
    setModalImageLoaded(false);
    resetZoom();
    const gallery = selectedVehicle.gallery || [selectedVehicle.image_url];
    setCurrentImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  // Zoom and Pan Handlers
  const toggleZoom = (clientX: number, clientY: number, target: HTMLElement) => {
      if (scale > 1) {
          resetZoom();
      } else {
          const rect = target.getBoundingClientRect();
          const xPos = clientX - rect.left - rect.width / 2;
          const yPos = clientY - rect.top - rect.height / 2;
          
          setScale(2.5);
          // Adjust offset to zoom towards the click point
          setOffset({ x: xPos * -1.5, y: yPos * -1.5 });
      }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleZoom(e.clientX, e.clientY, e.currentTarget as HTMLElement);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    // Handle Double Tap for Zoom
    const now = Date.now();
    if (now - lastTouchRef.current < 300) {
        const touch = e.touches[0];
        toggleZoom(touch.clientX, touch.clientY, e.currentTarget as HTMLElement);
        lastTouchRef.current = 0;
        return;
    }
    lastTouchRef.current = now;

    // Handle Drag Start
    if (scale <= 1 || e.touches.length !== 1) return;
    
    setIsDragging(true);
    const touch = e.touches[0];
    setDragStart({ x: touch.clientX - offset.x, y: touch.clientY - offset.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || scale <= 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setOffset({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    });
  };

  const openPreview = (e: React.MouseEvent, vehicle: Vehicle) => {
      e.stopPropagation();
      setIsZoomed(true);
      setSelectedVehicle(vehicle);
  };

  const openDetails = (e: React.MouseEvent, vehicle: Vehicle) => {
      e.stopPropagation(); // Prevent bubbling if container has click
      setIsZoomed(false);
      setSelectedVehicle(vehicle);
  };

  const toggleFavorite = (vehicle: Vehicle, imageUrl: string) => {
    const favId = `${vehicle.id}-${imageUrl}`;
    setFavorites(prev => {
      const exists = prev.find(f => f.id === favId);
      if (exists) {
        return prev.filter(f => f.id !== favId);
      } else {
        return [...prev, { 
          id: favId, 
          url: imageUrl, 
          vehicleName: `${vehicle.make} ${vehicle.model}`,
          vehicleId: vehicle.id 
        }];
      }
    });
  };

  const isFavorited = (vehicleId: string, imageUrl: string) => {
    return favorites.some(f => f.id === `${vehicleId}-${imageUrl}`);
  };

  const removeFavorite = (favId: string) => {
    setFavorites(prev => prev.filter(f => f.id !== favId));
  };

  const handleDocPreview = (doc: VehicleDocument) => {
    setIsDocLoading(true);
    setActiveDocument(doc);
    setActiveMediaTab('document');
  };

  const getDocViewerUrl = (doc: VehicleDocument) => {
    if (!doc.url || doc.url === '#') return null;
    if (doc.type === 'pdf') return doc.url;
    // For DOCX/DOC files, use Google Docs Viewer as a bridge
    return `https://docs.google.com/viewer?url=${encodeURIComponent(doc.url)}&embedded=true`;
  };

  const handleInquire = () => {
    setSelectedVehicle(null);
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      setTimeout(() => {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleSavePDF = () => {
      window.print();
  };

  const renderVideo = (url: string) => {
    const isDirectFile = url.match(/\.(mp4|webm|ogg|mov)$/i) || url.includes('/storage/v1/object/public/');
    
    if (isDirectFile) {
        return (
            <video 
                src={url}
                className="w-full h-full object-contain bg-black"
                controls
                autoPlay
                muted
                playsInline
                loop
            >
                Your browser does not support the video tag.
            </video>
        );
    }

    // Embed logic (YouTube, Vimeo, etc.)
    const separator = url.includes('?') ? '&' : '?';
    // Add autoplay=1, mute=1, controls=1, rel=0 (no related videos)
    const embedSrc = `${url}${separator}autoplay=1&mute=1&controls=1&rel=0`;

    return (
        <iframe 
            src={embedSrc}
            title="Vehicle Cinematic Video"
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
        />
    );
  };

  return (
    <section id="inventory" className="py-24 relative bg-[#08080C]">
        {/* Background Decorative Element */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        <div className="absolute right-0 top-1/4 w-1/3 h-1/3 bg-blue-900/5 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="container mx-auto px-6 relative z-10">
            <div className="mb-16 flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                    <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white">
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-gray-500">
                          {t.inventory.title}
                        </span>
                    </h2>
                    <p className="text-gray-400 max-w-xl text-lg font-light">
                        {t.inventory.subtitle}
                    </p>
                </div>
                <div className="w-full md:w-auto">
                    <button className="px-6 py-3 border border-white/20 hover:bg-white/5 rounded-full text-sm transition flex items-center gap-2">
                        View All Stock <ArrowUpRight size={16} />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="bg-[#0F0F13] border border-white/5 rounded-3xl overflow-hidden h-full flex flex-col relative group">
                            {/* Image Skeleton */}
                            <div className="h-[280px] bg-white/5 animate-pulse relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 translate-x-[-150%] animate-[shimmer_1.5s_infinite]"></div>
                                <div className="absolute top-4 left-4 w-16 h-6 bg-white/10 rounded-full"></div>
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F13] via-transparent to-transparent opacity-90"></div>
                            </div>
                            
                            {/* Content Skeleton */}
                            <div className="p-6 relative -mt-12 flex-1 flex flex-col">
                                <div className="flex justify-between items-end mb-6">
                                    <div className="space-y-2 w-2/3">
                                        <div className="h-6 w-3/4 bg-white/10 rounded animate-pulse"></div>
                                        <div className="h-4 w-1/2 bg-white/5 rounded animate-pulse"></div>
                                    </div>
                                    <div className="h-6 w-1/4 bg-blue-500/10 rounded animate-pulse"></div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-white/[0.03] rounded-2xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-white/5 rounded-lg animate-pulse"></div>
                                        <div className="space-y-1 flex-1">
                                            <div className="h-2 w-12 bg-white/5 rounded animate-pulse"></div>
                                            <div className="h-3 w-16 bg-white/10 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-white/5 rounded-lg animate-pulse"></div>
                                        <div className="space-y-1 flex-1">
                                            <div className="h-2 w-12 bg-white/5 rounded animate-pulse"></div>
                                            <div className="h-3 w-16 bg-white/10 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="h-12 w-full bg-white/10 rounded-xl animate-pulse mt-auto"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {vehicles.map((vehicle) => (
                        <div 
                            key={vehicle.id} 
                            onClick={(e) => openDetails(e, vehicle)}
                            className="group relative bg-[#0F0F13] border border-white/5 hover:border-white/20 rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-[0_10px_40px_rgba(0,0,0,0.5)] cursor-pointer"
                        >
                            <div 
                                className="relative h-[280px] overflow-hidden bg-white/5 cursor-zoom-in"
                                onClick={(e) => openPreview(e, vehicle)}
                            >
                                <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full border border-white/10 text-xs font-medium text-white flex items-center gap-1.5">
                                    <Tag size={12} className="text-blue-400" />
                                    {vehicle.year}
                                </div>
                                
                                {!loadedImages[vehicle.id] && (
                                    <div className="absolute inset-0 shimmer" />
                                )}

                                <img 
                                    src={getImageUrl(vehicle.image_url)} 
                                    alt={`${vehicle.make} ${vehicle.model} - Front Angle`}
                                    loading="lazy"
                                    decoding="async"
                                    onLoad={() => handleImageLoad(vehicle.id)}
                                    onError={(e) => handleImageRetry(e, vehicle.image_url)}
                                    className={`w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 ${loadedImages[vehicle.id] ? 'opacity-100' : 'opacity-0 scale-105 blur-sm'}`}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F13] via-transparent to-transparent opacity-90"></div>
                                
                                <div className="absolute bottom-4 right-4 bg-black/50 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm border border-white/10">
                                    <Maximize2 size={16} className="text-white" />
                                </div>
                            </div>

                            <div className="p-6 relative -mt-12">
                                <div className="flex justify-between items-end mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-white mb-1">
                                            {vehicle.make} {vehicle.model}
                                        </h3>
                                        <div className="text-blue-400 font-medium text-lg">
                                            {formatPrice(vehicle.price, vehicle.currency)}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-white/[0.03] rounded-2xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/5 rounded-lg text-gray-400">
                                            <Zap size={16} />
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-gray-500 uppercase tracking-wider">{t.inventory.engine}</div>
                                            <div className="text-sm font-medium text-gray-200">{vehicle.specs.horsepower}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/5 rounded-lg text-gray-400">
                                            <Timer size={16} />
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-gray-500 uppercase tracking-wider">{t.inventory.acceleration}</div>
                                            <div className="text-sm font-medium text-gray-200">{vehicle.specs.acceleration}</div>
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    onClick={(e) => openDetails(e, vehicle)}
                                    className="w-full py-3.5 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition flex items-center justify-center gap-2 group-hover:gap-3"
                                >
                                    {t.inventory.details}
                                    <ArrowUpRight size={18} className={`transition-transform duration-300 ${isRTL ? 'rotate-180' : ''}`} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Favorites Section */}
            {favorites.length > 0 && (
              <div className="mt-32 animate-fade-in">
                <div className="flex items-center gap-3 mb-12">
                  <div className="p-3 bg-red-500/10 rounded-2xl text-red-500">
                    <Heart size={24} fill="currentColor" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Your Collection</h3>
                    <p className="text-sm text-gray-500">Your personally curated gallery of automotive art.</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {favorites.map((fav) => (
                    <div key={fav.id} className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-white/5 border border-white/5 hover:border-red-500/30 transition-all duration-300">
                      <img 
                        src={getImageUrl(fav.url)} 
                        alt={`${fav.vehicleName} - Favorited Item`}
                        onError={(e) => handleImageRetry(e, fav.url)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                        <div className="text-[10px] text-white/60 font-medium truncate mb-1">{fav.vehicleName}</div>
                        <button 
                          onClick={() => removeFavorite(fav.id)}
                          className="w-full py-1.5 bg-red-500 text-white rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-red-600 transition"
                        >
                          <Trash2 size={10} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>

        {/* Detailed Modal */}
        {selectedVehicle && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6">
                <div 
                    className="absolute inset-0 bg-black/90 backdrop-blur-md" 
                    onClick={() => {
                        if (isZoomed) {
                            if (scale > 1) resetZoom();
                            else setIsZoomed(false);
                        }
                        else setSelectedVehicle(null);
                    }}
                />
                
                {/* Enhanced Zoom/Lightbox View */}
                {isZoomed && (
                     <div 
                        className="absolute inset-0 z-[60] flex items-center justify-center bg-black overflow-hidden select-none"
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleMouseUp}
                    >
                        {/* Lightbox Controls */}
                        <div className="absolute top-6 right-6 z-[70] flex items-center gap-3">
                            <div className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] text-white/50 uppercase tracking-widest font-bold border border-white/5">
                                <Move size={12} /> Double-click to zoom • Drag to pan
                            </div>
                            
                            <button 
                                onClick={(e) => { e.stopPropagation(); toggleFavorite(selectedVehicle, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex]); }}
                                className={`p-2 rounded-full transition-all duration-300 backdrop-blur-md border ${isFavorited(selectedVehicle.id, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex]) ? 'bg-red-500 text-white border-red-500' : 'bg-white/10 text-white/60 border-white/10 hover:bg-white/20'}`}
                            >
                                <Heart size={24} fill={isFavorited(selectedVehicle.id, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex]) ? "currentColor" : "none"} />
                            </button>

                            <button 
                                onClick={() => { setIsZoomed(false); resetZoom(); }}
                                className="text-white/50 hover:text-white p-2 transition bg-white/5 hover:bg-white/10 rounded-full"
                            >
                                <Minimize2 size={24} />
                            </button>
                            <button 
                                onClick={() => { setSelectedVehicle(null); setIsZoomed(false); }}
                                className="text-white/50 hover:text-white p-2 transition bg-white/5 hover:bg-white/10 rounded-full"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {!isDragging && (
                            <>
                                <button 
                                    onClick={handlePrevImage} 
                                    className="absolute left-6 z-[70] text-white/30 hover:text-white p-4 hover:bg-white/10 rounded-full transition"
                                >
                                    <ChevronLeft size={48} />
                                </button>
                                <button 
                                    onClick={handleNextImage} 
                                    className="absolute right-6 z-[70] text-white/30 hover:text-white p-4 hover:bg-white/10 rounded-full transition"
                                >
                                    <ChevronRight size={48} />
                                </button>
                            </>
                        )}

                        {/* Panning Container */}
                        <div 
                            className={`relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out ${isDragging ? 'cursor-grabbing' : (scale > 1 ? 'cursor-grab' : 'cursor-zoom-in')}`}
                            onMouseDown={handleMouseDown}
                            onTouchStart={handleTouchStart}
                            onDoubleClick={handleDoubleClick}
                            style={{
                                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                                transitionProperty: isDragging ? 'none' : 'transform',
                                touchAction: 'none'
                            }}
                        >
                            <img 
                                ref={imgRef}
                                src={getImageUrl((selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex])} 
                                alt={`${selectedVehicle.make} ${selectedVehicle.model} - Full Resolution View ${currentImageIndex + 1}`}
                                onError={(e) => handleImageRetry(e, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex])}
                                className="max-h-full max-w-full object-contain pointer-events-none select-none"
                            />
                        </div>
                     </div>
                )}

                {/* Main Modal Card */}
                {!isZoomed && (
                    <div className="relative w-full max-w-6xl h-full md:h-[85vh] bg-[#0F0F13] md:border border-white/10 md:rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl animate-fade-in">
                        
                        {/* Left Side: Media Stage */}
                        <div className="w-full md:w-[60%] bg-[#050507] relative flex flex-col group">
                            {/* Top Left Overlay: Photos Tab - Only visible in gallery mode */}
                            {activeMediaTab === 'gallery' && (
                                <div className="absolute top-6 left-6 z-20">
                                     <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-medium flex items-center gap-2 border border-white/10 shadow-lg">
                                        <ImageIcon size={16} /> Photos
                                     </div>
                                </div>
                            )}
                            
                            {/* Top Right Overlay: Heart/Like */}
                            <div className="absolute top-6 right-6 z-20">
                                 <button 
                                    onClick={(e) => { e.stopPropagation(); toggleFavorite(selectedVehicle, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex]); }}
                                    className={`p-3 rounded-full backdrop-blur-md border transition-all duration-300 shadow-lg ${isFavorited(selectedVehicle.id, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex]) ? 'bg-red-500 text-white border-red-500' : 'bg-black/30 text-white/70 border-white/10 hover:bg-black/50 hover:text-white'}`}
                                 >
                                    <Heart size={20} fill={isFavorited(selectedVehicle.id, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex]) ? "currentColor" : "none"} />
                                 </button>
                            </div>

                            {/* Main Image Area */}
                            <div className="flex-1 relative overflow-hidden flex items-center justify-center p-0 md:p-4 bg-[#050507]" onClick={() => setIsZoomed(true)}>
                                {activeMediaTab === 'gallery' ? (
                                    <>
                                        {!modalImageLoaded && (
                                            <div className="absolute inset-0 shimmer z-10" />
                                        )}
                                        <img 
                                            src={getImageUrl((selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex])} 
                                            alt={`${selectedVehicle.make} ${selectedVehicle.model} - Gallery Image ${currentImageIndex + 1}`}
                                            loading="eager"
                                            onLoad={(e) => {
                                                setModalImageLoaded(true);
                                                const img = e.currentTarget;
                                                setCurrentImageMeta(prev => ({
                                                    ...prev,
                                                    resolution: `${img.naturalWidth}x${img.naturalHeight}px`
                                                }));
                                            }}
                                            onError={(e) => {
                                                handleImageRetry(e, (selectedVehicle.gallery || [selectedVehicle.image_url])[currentImageIndex]);
                                                setModalImageLoaded(true);
                                            }}
                                            className={`max-w-full max-h-full object-contain transition-opacity duration-500 cursor-zoom-in ${modalImageLoaded ? 'opacity-100' : 'opacity-0'}`}
                                        />
                                        
                                        {/* Navigation Arrows */}
                                        <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <button onClick={handlePrevImage} className="p-3 bg-black/40 rounded-full hover:bg-black/80 hover:text-white text-white/70 transition backdrop-blur-sm pointer-events-auto border border-white/5">
                                                <ChevronLeft size={24} />
                                            </button>
                                            <button onClick={handleNextImage} className="p-3 bg-black/40 rounded-full hover:bg-black/80 hover:text-white text-white/70 transition backdrop-blur-sm pointer-events-auto border border-white/5">
                                                <ChevronRight size={24} />
                                            </button>
                                        </div>

                                        {/* Bottom Overlay Info (Resolution & Size) - Moved inside image container */}
                                        <div className="absolute bottom-4 left-4 z-20 flex gap-4 pointer-events-none">
                                            <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg text-white/70 text-xs font-mono border border-white/10 flex items-center gap-2">
                                                <Maximize2 size={12} /> {currentImageMeta.resolution}
                                                <span className="w-px h-3 bg-white/20 mx-1"/>
                                                <HardDrive size={12} /> {currentImageMeta.size}
                                            </div>
                                        </div>
                                    </>
                                ) : activeMediaTab === 'video' ? (
                                    <div className="w-full h-full flex items-center justify-center">
                                        {selectedVehicle.video_url ? renderVideo(selectedVehicle.video_url) : <div className="text-gray-500 flex flex-col items-center"><Play size={48} /><span className="mt-4">Video Unavailable</span></div>}
                                    </div>
                                ) : (
                                    <div 
                                        className="w-full h-full flex items-center justify-center bg-white text-black relative overflow-hidden"
                                        onMouseDown={handleMouseDown}
                                        onMouseMove={handleMouseMove}
                                        onMouseUp={handleMouseUp}
                                        onMouseLeave={handleMouseUp}
                                        onTouchStart={handleTouchStart}
                                        onTouchMove={handleTouchMove}
                                        onTouchEnd={handleMouseUp}
                                        onDoubleClick={handleDoubleClick}
                                        style={{ cursor: isDocInteractive ? 'default' : (isDragging ? 'grabbing' : (scale > 1 ? 'grab' : 'default')) }}
                                    >
                                        {/* Document Controls Toolbar */}
                                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-black/80 text-white px-3 py-1.5 rounded-full shadow-lg border border-white/10 backdrop-blur-md" onClick={e => e.stopPropagation()}>
                                            <button 
                                                onClick={handleZoomOut} 
                                                className="p-1.5 hover:bg-white/20 rounded-full transition text-gray-300 hover:text-white"
                                                title="Zoom Out"
                                            >
                                                <ZoomOut size={16} />
                                            </button>
                                            <span className="text-xs font-mono w-12 text-center select-none">{Math.round(scale * 100)}%</span>
                                            <button 
                                                onClick={handleZoomIn} 
                                                className="p-1.5 hover:bg-white/20 rounded-full transition text-gray-300 hover:text-white"
                                                title="Zoom In"
                                            >
                                                <ZoomIn size={16} />
                                            </button>
                                            <button 
                                                onClick={resetZoom} 
                                                className="p-1.5 hover:bg-white/20 rounded-full transition text-gray-300 hover:text-white ml-1"
                                                title="Reset Zoom"
                                            >
                                                <RotateCcw size={16} />
                                            </button>
                                            <div className="w-px h-4 bg-white/20 mx-1"></div>
                                            <button
                                                onClick={() => setIsDocInteractive(!isDocInteractive)}
                                                className={`p-1.5 rounded-full transition ${isDocInteractive ? 'bg-blue-500 text-white' : 'hover:bg-white/20 text-gray-300'}`}
                                                title={isDocInteractive ? "Interact Mode (Scroll)" : "View Mode (Pan)"}
                                            >
                                                {isDocInteractive ? <MousePointer2 size={16} /> : <Hand size={16} />}
                                            </button>
                                        </div>

                                        {isDocLoading && (
                                            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white">
                                                <Loader2 size={32} className="text-blue-600 animate-spin" />
                                            </div>
                                        )}
                                        
                                        {/* Zoom Container */}
                                        <div 
                                            style={{
                                                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                                                transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                                                width: '100%',
                                                height: '100%',
                                                transformOrigin: 'center center'
                                            }}
                                            className="relative"
                                        >
                                            {activeDocument && getDocViewerUrl(activeDocument) ? (
                                                <iframe 
                                                    src={getDocViewerUrl(activeDocument)!} 
                                                    className="w-full h-full border-none" 
                                                    title="Doc Viewer"
                                                    onLoad={() => setIsDocLoading(false)} 
                                                />
                                            ) : <div className="text-center absolute inset-0 flex flex-col items-center justify-center"><FileText size={48} className="mx-auto mb-2 text-gray-400"/><p>Preview Unavailable</p></div>}
                                            
                                            {/* Interaction Blocker - Enables Dragging when not in interactive mode */}
                                            {!isDocInteractive && (
                                                <div className="absolute inset-0 z-20 bg-transparent"></div>
                                            )}
                                        </div>
                                        
                                        {/* Close Button for Doc View */}
                                        <button 
                                            onClick={() => setActiveMediaTab('gallery')}
                                            className="absolute top-4 right-4 p-2 bg-black/10 hover:bg-black/20 rounded-full text-black transition z-20"
                                            title="Close Preview"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Bottom Right Overlay (View Full) */}
                            {activeMediaTab === 'gallery' && (
                                <div className="absolute bottom-24 right-6 z-20">
                                    <button 
                                        onClick={() => setIsZoomed(true)} 
                                        className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg text-white/90 text-xs flex items-center gap-2 border border-white/10 hover:bg-white/10 transition shadow-lg"
                                    >
                                        <Maximize2 size={14} /> View Full
                                    </button>
                                </div>
                            )}

                            {/* Thumbnails Strip */}
                            {activeMediaTab === 'gallery' && (
                                <div className="h-20 bg-[#050507] border-t border-white/5 p-2 flex gap-2 overflow-x-auto justify-center z-20">
                                    {(selectedVehicle.gallery || [selectedVehicle.image_url]).map((img, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                if (currentImageIndex !== idx) {
                                                    setModalImageLoaded(false);
                                                    setCurrentImageIndex(idx);
                                                    resetZoom();
                                                }
                                            }}
                                            className={`relative w-16 h-full rounded-md overflow-hidden shrink-0 border-2 transition-all ${currentImageIndex === idx ? 'border-blue-500 opacity-100 ring-2 ring-blue-500/20' : 'border-transparent opacity-50 hover:opacity-100'}`}
                                        >
                                            <img 
                                                src={getImageUrl(img)} 
                                                className="w-full h-full object-cover" 
                                                alt={`Thumb ${idx}`}
                                                onError={(e) => handleImageRetry(e, img)}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right Side: Details Panel */}
                        <div className="w-full md:w-[40%] bg-[#0F0F13] relative flex flex-col h-full border-l border-white/5">
                            {/* Close Button */}
                            <button 
                                onClick={() => setSelectedVehicle(null)} 
                                className="absolute top-6 right-6 z-30 p-2 text-gray-400 hover:text-white transition bg-white/5 rounded-full hover:bg-white/10"
                            >
                                <X size={20} />
                            </button>

                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                                {/* Title & Price */}
                                <h2 className="text-3xl font-bold mb-2 leading-tight pr-10">{selectedVehicle.make} <span className="font-light">{selectedVehicle.model}</span></h2>
                                <div className="text-2xl text-blue-500 font-medium mb-8">
                                    {formatPrice(selectedVehicle.price, selectedVehicle.currency)}
                                </div>

                                {/* Specifications Grid */}
                                <div className="mb-8">
                                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 border-b border-white/5 pb-2">Specifications</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex items-center gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                            <div className="p-2 bg-white/5 rounded-lg text-gray-400"><Calendar size={20} /></div>
                                            <div>
                                                <div className="text-[10px] text-gray-500 uppercase">Year</div>
                                                <div className="text-base font-bold text-white">{selectedVehicle.year}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                            <div className="p-2 bg-white/5 rounded-lg text-gray-400"><Zap size={20} /></div>
                                            <div>
                                                <div className="text-[10px] text-gray-500 uppercase">Horsepower</div>
                                                <div className="text-base font-bold text-white">{selectedVehicle.specs.horsepower}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                            <div className="p-2 bg-white/5 rounded-lg text-gray-400"><Timer size={20} /></div>
                                            <div>
                                                <div className="text-[10px] text-gray-500 uppercase">0-100 km/h</div>
                                                <div className="text-base font-bold text-white">{selectedVehicle.specs.acceleration}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                            <div className="p-2 bg-white/5 rounded-lg text-gray-400"><Gauge size={20} /></div>
                                            <div>
                                                <div className="text-[10px] text-gray-500 uppercase">Transmission</div>
                                                <div className="text-base font-bold text-white">{selectedVehicle.specs.transmission}</div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Warranty Row */}
                                    <div className="mt-4 flex items-center gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                        <div className="p-2 bg-white/5 rounded-lg text-gray-400"><Shield size={20} /></div>
                                        <div>
                                            <div className="text-[10px] text-gray-500 uppercase">Warranty</div>
                                            <div className="text-base font-bold text-white">Factory Valid</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Configuration Section */}
                                <div className="space-y-6 mb-8">
                                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-white/5 pb-2">Configuration</h3>
                                    <div className="space-y-4">
                                        {selectedVehicle.specs.exteriorColor && (
                                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                                <span className="text-sm text-gray-400 flex items-center gap-2"><Palette size={16}/> Exterior</span>
                                                <span className="text-sm font-medium">{selectedVehicle.specs.exteriorColor}</span>
                                            </div>
                                        )}
                                        {selectedVehicle.specs.interiorMaterial && (
                                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                                <span className="text-sm text-gray-400 flex items-center gap-2"><Layers size={16}/> Interior</span>
                                                <span className="text-sm font-medium">{selectedVehicle.specs.interiorMaterial}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Documents Section */}
                                {selectedVehicle.documents && selectedVehicle.documents.length > 0 && (
                                    <div className="space-y-6 mb-8">
                                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-white/5 pb-2">Documentation</h3>
                                        <div className="flex flex-col gap-3">
                                            {selectedVehicle.documents.map((doc, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.05] transition-colors group">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                                                            <FileText size={18} />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-white">{doc.label}</div>
                                                            <div className="text-[10px] text-gray-500 uppercase">{doc.type.toUpperCase()}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button 
                                                            onClick={() => handleDocPreview(doc)}
                                                            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                                                            title="Preview"
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        <a 
                                                            href={doc.url} 
                                                            target="_blank" 
                                                            rel="noreferrer"
                                                            className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition"
                                                            title="Download"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <Download size={16} />
                                                        </a>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Concierge Notes */}
                                <div className="bg-[#15151A] rounded-xl p-6 mb-8 border border-white/5 shadow-inner">
                                    <div className="flex items-center gap-2 mb-3 text-green-500 font-bold text-sm">
                                        <CheckCircle2 size={16} fill="currentColor" className="text-black" /> Concierge Notes
                                    </div>
                                    <p className="text-sm text-gray-400 leading-relaxed font-light">
                                        This vehicle is currently located in our partner showroom. 
                                        Price includes export handling. Tax optimization analysis available upon request.
                                    </p>
                                </div>
                            </div>

                            {/* Footer Actions */}
                            <div className="p-6 border-t border-white/5 bg-[#0F0F13] flex gap-4 sticky bottom-0 z-10">
                                <button 
                                    onClick={handleInquire} 
                                    className="flex-1 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                                >
                                    Inquire Now
                                </button>
                                <button 
                                    onClick={handleSavePDF} 
                                    className="px-6 py-4 border border-white/10 text-white font-bold rounded-xl hover:bg-white/5 transition flex items-center gap-2"
                                >
                                    <Printer size={18} /> Save as PDF
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}
    </section>
  );
};

export default Inventory;