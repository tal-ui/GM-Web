import { createClient } from '@supabase/supabase-js';
import { Vehicle } from '../types';

const SUPABASE_URL = 'https://qddcucpsftesnuhfblkm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkZGN1Y3BzZnRlc251aGZibGttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI5MzQ2NjEsImV4cCI6MjA2ODUxMDY2MX0.4W1Gfml0K8YRnH49edKycumEBzRHMhg61xY0jiUChG4';

let supabase: any = null;

try {
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (error) {
  console.warn('Supabase client initialization failed:', error);
}

/**
 * Checks the connection to Supabase and the existence of the vehicles table.
 */
export const checkConnection = async (): Promise<{ connected: boolean; message?: string }> => {
  if (!supabase) return { connected: false, message: 'Client not initialized' };
  try {
    // Perform a lightweight HEAD request to check table existence/connection
    const { error } = await supabase.from('vehicles_gem').select('count', { count: 'exact', head: true });
    
    if (error) {
      // If code is PGRST204, table might not exist, or connection issue
      return { connected: false, message: error.message };
    }
    
    return { connected: true };
  } catch (e: any) {
    return { connected: false, message: e.message || 'Unknown connection error' };
  }
};

/**
 * Resolves a storage path to a public URL.
 * If the input is already a URL, it returns it as is.
 */
export const getStorageUrl = (path: string, bucket: string = 'vehicles'): string => {
  if (!path) return '';
  
  // Clean string
  let cleanPath = path.trim();
  // Remove surrounding quotes if present (artifact of some CSV imports)
  if (cleanPath.startsWith('"') && cleanPath.endsWith('"')) {
      cleanPath = cleanPath.slice(1, -1);
  }
  
  if (cleanPath.startsWith('http')) return cleanPath;
  if (!supabase) return cleanPath;

  const { data } = supabase.storage.from(bucket).getPublicUrl(cleanPath);
  return data.publicUrl;
};

const MOCK_INVENTORY: Vehicle[] = [
  {
    id: '1',
    make: 'Ferrari',
    model: '296 GTB',
    year: 2024,
    price: 320000,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1592198084033-aade902d1aae?q=80&w=2940&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1592198084033-aade902d1aae?q=80&w=2940&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=2940&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1597687210386-a448d63ce3e5?q=80&w=2940&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1597007030739-5d23a7ce825c?q=80&w=2940&auto=format&fit=crop'
    ],
    video_url: 'https://www.youtube.com/embed/5U7O01zK8H4',
    documents: [
      { label: 'Technical Datasheet', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'pdf' },
      { label: 'Maintenance Records', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'pdf' }
    ],
    specs: {
      engine: '3.0L V6 Hybrid',
      horsepower: '819 hp',
      acceleration: '2.9s',
      transmission: '8-Speed DCT',
      exteriorColor: 'Rosso Corsa',
      interiorMaterial: 'Cuoio Alcantara',
      optionalPackages: ['Assetto Fiorano', 'Carbon Racing Seats', 'Front Lift']
    },
    available: true
  },
  {
    id: '2',
    make: 'Porsche',
    model: '911 GT3 RS',
    year: 2023,
    price: 385000,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2940&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2940&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=2940&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1611821064430-0d41049a6f5e?q=80&w=2940&auto=format&fit=crop'
    ],
    video_url: 'https://www.youtube.com/embed/S_mH67ST-q0',
    documents: [
      { label: 'Import Certification', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'pdf' },
      { label: 'Build Sheet', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'pdf' }
    ],
    specs: {
      engine: '4.0L Flat-6',
      horsepower: '518 hp',
      acceleration: '3.0s',
      transmission: 'PDK',
      exteriorColor: 'Shark Blue',
      interiorMaterial: 'Black Race-Tex w/ Blue Stitching',
      optionalPackages: ['Weissach Package', 'Magnesium Wheels', 'PCCB']
    },
    available: true
  },
  {
    id: '3',
    make: 'Rolls Royce',
    model: 'Cullinan',
    year: 2023,
    price: 450000,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1631295868223-6326585131f4?q=80&w=2940&auto=format&fit=crop',
    gallery: [
        'https://images.unsplash.com/photo-1631295868223-6326585131f4?q=80&w=2940&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2940&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1621503460838-89c5643a6d1d?q=80&w=2940&auto=format&fit=crop'
    ],
    video_url: 'https://www.youtube.com/embed/5Yf9O1m03p8',
    specs: {
      engine: '6.75L V12',
      horsepower: '563 hp',
      acceleration: '5.0s',
      transmission: 'Automatic',
      exteriorColor: 'Tempest Grey',
      interiorMaterial: 'Selby Grey Extended Leather',
      optionalPackages: ['Starlight Headliner', 'Picnic Tables', 'Immersive Seating']
    },
    available: true
  },
  {
    id: '4',
    make: 'Lamborghini',
    model: 'Revuelto',
    year: 2025,
    price: 608000,
    currency: 'USD',
    image_url: 'https://images.unsplash.com/photo-1621135802920-133df287f89c?q=80&w=2940&auto=format&fit=crop',
    gallery: [
        'https://images.unsplash.com/photo-1621135802920-133df287f89c?q=80&w=2940&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1519245659620-e859806a8d3b?q=80&w=2940&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?q=80&w=2940&auto=format&fit=crop'
    ],
    video_url: 'https://www.youtube.com/embed/v9CqA2D7P1U',
    specs: {
      engine: 'V12 Hybrid',
      horsepower: '1001 hp',
      acceleration: '2.5s',
      transmission: 'DCT',
      exteriorColor: 'Arancio Apodis',
      interiorMaterial: 'Unicolor Alcantara w/ Contrast Stitching',
      optionalPackages: ['Titanium Exhaust', 'High Gloss Black Style', 'Parking Pack']
    },
    available: true
  }
];

export const getInventory = async (): Promise<Vehicle[]> => {
  if (!supabase) {
    return MOCK_INVENTORY;
  }

  try {
    const { data, error } = await supabase
      .from('vehicles_gem')
      .select('*')
      .eq('available', true);

    if (error) throw error;
    
    if (!data || data.length === 0) {
        return MOCK_INVENTORY;
    }

    // Resolve storage paths for all media and documents
    return data.map((v: any) => {
      let imageUrl = v.image_url;
      let gallery = v.gallery;

      // Sanitization: Handle stringified JSON arrays (common in CSV imports)
      // Example: '["url1", "url2"]' -> "url1"
      if (typeof imageUrl === 'string' && imageUrl.trim().startsWith('[') && imageUrl.trim().endsWith(']')) {
          try {
              const parsed = JSON.parse(imageUrl);
              if (Array.isArray(parsed) && parsed.length > 0) {
                  imageUrl = parsed[0];
              }
          } catch (e) {
              console.warn('Failed to parse image_url JSON:', imageUrl);
          }
      }

      // Sanitization: Handle gallery as stringified JSON
      if (typeof gallery === 'string' && gallery.trim().startsWith('[') && gallery.trim().endsWith(']')) {
          try {
              const parsed = JSON.parse(gallery);
              if (Array.isArray(parsed)) {
                  gallery = parsed;
              }
          } catch (e) {
              console.warn('Failed to parse gallery JSON:', gallery);
              gallery = [];
          }
      } else if (typeof gallery === 'string') {
          // Single string in gallery field
          gallery = [gallery];
      }

      // Sanitization: Remove suffix '$0' sometimes found in raw data
      if (typeof imageUrl === 'string' && imageUrl.endsWith('$0')) {
          imageUrl = imageUrl.replace(/\$0$/, '');
      }
      if (Array.isArray(gallery)) {
          gallery = gallery.map((img: string) => 
            typeof img === 'string' && img.endsWith('$0') ? img.replace(/\$0$/, '') : img
          );
      }

      // Filter out invalid placeholder URLs to prevent 404s
      const isInvalidUrl = (url: string) => !url || url.includes('example.com') || url.trim() === '';
      
      if (isInvalidUrl(imageUrl)) {
          // If main image is bad, try to grab one from gallery
          if (Array.isArray(gallery) && gallery.length > 0 && !isInvalidUrl(gallery[0])) {
              imageUrl = gallery[0];
          } else {
              imageUrl = ''; // Will trigger fallback in component
          }
      }

      const cleanGallery = Array.isArray(gallery) 
        ? gallery.filter((img: string) => !isInvalidUrl(img)).map((img: string) => getStorageUrl(img)) 
        : [];

      return {
        ...v,
        image_url: getStorageUrl(imageUrl),
        gallery: cleanGallery,
        documents: v.documents?.map((doc: any) => ({
          ...doc,
          url: getStorageUrl(doc.url, 'documents')
        }))
      };
    }) as Vehicle[];
  } catch (error: any) {
    console.warn('Supabase fetch failed, falling back to mock data:', error.message || error);
    return MOCK_INVENTORY;
  }
};