import { Translations } from './types';

export const DICTIONARY: Record<'en' | 'he', Translations> = {
  en: {
    nav: {
      home: "Home",
      inventory: "Inventory",
      services: "Services",
      process: "Process",
      consultation: "Consultation"
    },
    hero: {
      title: "The Art of Automotive Import",
      subtitle: "Exclusive Import & Sales of Premium Vehicles",
      startBtn: "Start Journey",
      matchBtn: "Find My Match"
    },
    inventory: {
      title: "Exclusive Inventory",
      subtitle: "Curated selection of immediate delivery vehicles from our global showrooms.",
      details: "View Details",
      price: "Export Price",
      engine: "Engine",
      acceleration: "0-100 km/h",
      inquire: "Inquire"
    },
    services: {
      title: "Concierge Services",
      sourcing: "Global Sourcing",
      sourcingDesc: "Access to exclusive auctions and private dealerships worldwide.",
      logistics: "White-Glove Logistics",
      logisticsDesc: "Secure, insured, and tracked transportation by sea or air.",
      tax: "Tax Optimization",
      taxDesc: "Expert handling of customs, VAT, and purchase tax reduction strategies.",
      vip: "VIP Handover",
      vipDesc: "Detailing, registration, and doorstep delivery ready to drive."
    },
    process: {
      title: "The Journey",
      step1: "Consultation",
      step1Desc: "We define your exact specifications and budget.",
      step2: "Sourcing",
      step2Desc: "Our global network finds the perfect chassis.",
      step3: "Logistics & Bureaucracy",
      step3Desc: "We handle shipping, homologation, and customs.",
      step4: "Delivery",
      step4Desc: "Keys in hand, fully registered and pristine."
    },
    contact: {
      title: "Get in Touch",
      namePlaceholder: "Your Name",
      emailPlaceholder: "Your Email",
      messagePlaceholder: "Tell us what you're looking for...",
      aiPolishBtn: "AI Polish (Professional)",
      sendBtn: "Send Inquiry",
      or: "Or contact via"
    },
    matchmaker: {
      modalTitle: "AI Car Matchmaker",
      modalSubtitle: "Describe your lifestyle, needs, and dreams. We'll find the metal.",
      inputPlaceholder: "e.g., I have 3 kids, live in the city but love weekend off-roading. Budget is around $80k...",
      analyzeBtn: "Analyze Profile",
      closeBtn: "Close",
      analyzing: "Analyzing lifestyle metrics..."
    },
    chat: {
      placeholder: "Ask about imports...",
      welcome: "Welcome to Gem Motors. I am your AI concierge. How can I assist with your import journey?"
    }
  },
  he: {
    nav: {
      home: "בית",
      inventory: "מלאי",
      services: "שירותים",
      process: "תהליך",
      consultation: "ייעוץ"
    },
    hero: {
      title: "אומנות יבוא הרכב",
      subtitle: "יבוא ומכירה בלעדיים של רכבי יוקרה",
      startBtn: "התחל מסע",
      matchBtn: "מצא את ההתאמה שלי"
    },
    inventory: {
      title: "מלאי בלעדי",
      subtitle: "מבחר כלי רכב לאספקה מיידית מאולמות התצוגה שלנו בעולם.",
      details: "פרטים נוספים",
      price: "מחיר יצוא",
      engine: "מנוע",
      acceleration: "0-100 קמ\"ש",
      inquire: "לפנייה"
    },
    services: {
      title: "שירותי קונסיירז'",
      sourcing: "איתור גלובלי",
      sourcingDesc: "גישה למכרזים בלעדיים וסוכנויות פרטיות ברחבי העולם.",
      logistics: "לוגיסטיקה עילית",
      logisticsDesc: "הובלה מאובטחת, מבוטחת ומנוטרת בים או באוויר.",
      tax: "אופטימיזציית מס",
      taxDesc: "טיפול מומחה במכס, מע\"מ ואסטרטגיות להפחתת מס קניה.",
      vip: "מסירה VIP",
      vipDesc: "דיטיילינג, רישוי ומסירה עד פתח הבית מוכן לנסיעה."
    },
    process: {
      title: "המסע",
      step1: "ייעוץ",
      step1Desc: "אנו מגדירים את המפרט והתקציב המדויקים שלך.",
      step2: "איתור",
      step2Desc: "הרשת הגלובלית שלנו מוצאת את השלדה המושלמת.",
      step3: "לוגיסטיקה ובירוקרטיה",
      step3Desc: "אנו מטפלים במשלוח, תקינה ומכס.",
      step4: "מסירה",
      step4Desc: "מפתחות ביד, רשום מלא ונקי."
    },
    contact: {
      title: "צור קשר",
      namePlaceholder: "שמך",
      emailPlaceholder: "האימייל שלך",
      messagePlaceholder: "ספר לנו מה אתה מחפש...",
      aiPolishBtn: "שפר בעזרת AI",
      sendBtn: "שלח פנייה",
      or: "או צור קשר דרך"
    },
    matchmaker: {
      modalTitle: "התאמת רכב חכמה",
      modalSubtitle: "תאר את סגנון החיים, הצרכים והחלומות שלך.",
      inputPlaceholder: "לדוגמה: יש לי 3 ילדים, גר בעיר אבל אוהב שטח בסופ\"ש. התקציב הוא כ-300 אלף ש\"ח...",
      analyzeBtn: "נתח פרופיל",
      closeBtn: "סגור",
      analyzing: "מנתח נתוני לייף-סטייל..."
    },
    chat: {
      placeholder: "שאל על יבוא...",
      welcome: "ברוכים הבאים לג'ם מוטורס. אני הקונסיירז' הדיגיטלי שלך. כיצד אוכל לעזור?"
    }
  }
};