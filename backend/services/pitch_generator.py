import os
import json
from typing import List, Optional, Dict, Any
from dotenv import load_dotenv
from google import genai
from pydantic import BaseModel

load_dotenv()


class GeminiPitchOutput(BaseModel):
    recommended_package: str
    detected_pain_points: List[str]
    value_propositions: List[str]
    whatsapp_pitch: str
    email_subject: str
    email_pitch: str
    instagram_dm_pitch: str
    cold_call_script: str


CATEGORY_EN_MAP: Dict[str, str] = {
    # Raw OSM tags
    "restaurant": "Restaurant & Dining",
    "cafe": "Cafe & Coffee Shop",
    "fast_food": "Fast Food & Takeout",
    "bakery": "Bakery",
    "pastry": "Pastry & Desserts",
    "bar": "Bar & Pub",
    "pub": "Pub & Nightlife",
    "ice_cream": "Ice Cream Shop",
    "coffee_shop": "Coffee Shop",
    "deli": "Deli & Specialty Foods",
    "confectionery": "Candy & Desserts",
    "hairdresser": "Hair Salon & Barber",
    "beauty": "Beauty & Skincare Studio",
    "barber": "Barber Shop",
    "spa": "Spa & Massage",
    "tattoo": "Tattoo & Piercing Studio",
    "cosmetics": "Cosmetics & Beauty Store",
    "perfumery": "Perfumery",
    "car_repair": "Auto Repair & Service",
    "car_wash": "Car Wash & Detailing",
    "car_parts": "Auto Parts Store",
    "tyres": "Tire & Wheel Service",
    "motorcycle_repair": "Motorcycle Repair",
    "fuel": "Gas Station",
    "car": "Auto Dealership",
    "supermarket": "Supermarket",
    "convenience": "Convenience Store",
    "clothes": "Clothing Boutique",
    "shoes": "Shoe Store",
    "jewelry": "Jewelry Store",
    "electronics": "Electronics & Mobile",
    "mobile_phone": "Mobile & Tech Store",
    "optician": "Optician & Eyewear",
    "florist": "Florist",
    "books": "Bookstore",
    "stationery": "Stationery & Office Supplies",
    "butcher": "Butcher & Deli",
    "greengrocer": "Produce Market",
    "pet": "Pet Shop",
    "hardware": "Hardware Store",
    "furniture": "Furniture & Home Decor",
    "pharmacy": "Pharmacy",
    "dentist": "Dental Clinic",
    "doctors": "Medical Practice",
    "clinic": "Clinic & Health Center",
    "veterinary": "Veterinary Clinic",
    "hospital": "Hospital & Medical Center",
    "medical_supply": "Medical Supplies",
    "estate_agent": "Real Estate Agency",
    "lawyer": "Law Firm",
    "accountant": "Accounting & Tax Office",
    "insurance": "Insurance Agency",
    "travel_agency": "Travel Agency",
    "dry_cleaning": "Dry Cleaning & Tailoring",
    "laundry": "Laundry & Dry Cleaning",
    "tailor": "Tailor",
    "copyshop": "Print & Copy Shop",
    "photographer": "Photography Studio",
    "architect": "Architecture & Engineering",
    "company": "Corporate Office",
    "it": "IT & Software Office",
    "advertising_agency": "Marketing & Digital Agency",
    "notary": "Notary Public",
    "electrician": "Electrical Services",
    "plumber": "Plumbing Services",
    "locksmith": "Locksmith",
    "carpenter": "Carpentry & Woodworking",
    "driving_school": "Driving School",
    "language_school": "Language School",
    "prep_school": "Tutoring & Test Prep",
    "fitness_centre": "Fitness & Gym",
    "gym": "Gym & Fitness",
    "hotel": "Hotel & Boutique Stay",
    "guest_house": "Guest House & B&B",
    "hostel": "Hostel",
    "motel": "Motel",
    "apart_hotel": "Aparthotel",
    "general": "Local Business",
    # Turkish labels from overpass.py
    "restoran & lokanta": "Restaurant & Dining",
    "kafe & kahve": "Cafe & Coffee Shop",
    "fast food / dürüm & burger": "Fast Food & Takeout",
    "fırın & unlu mamuller": "Bakery",
    "pastane & tatlı": "Pastry & Desserts",
    "bar & pub": "Bar & Pub",
    "pub / gece kulübü": "Pub & Nightlife",
    "dondurmacı": "Ice Cream Shop",
    "kahve dükkanı": "Coffee Shop",
    "şarküteri & meze": "Deli & Specialty Foods",
    "şekerleme & tatlıcı": "Candy & Desserts",
    "kuaför & berber": "Hair Salon & Barber",
    "güzellik & cilt bakım merkezi": "Beauty & Skincare Studio",
    "erkek berberi": "Barber Shop",
    "spa & masaj salonu": "Spa & Massage",
    "dövme & piercing stüdyosu": "Tattoo & Piercing Studio",
    "kozmetik & bakım mağazası": "Cosmetics & Beauty Store",
    "parfümeri": "Perfumery",
    "oto tamir & servis": "Auto Repair & Service",
    "oto yıkama & detailing": "Car Wash & Detailing",
    "oto yedek parça": "Auto Parts Store",
    "oto lastik & jant servisi": "Tire & Wheel Service",
    "motosiklet tamir & bakım": "Motorcycle Repair",
    "akaryakıt istasyonu": "Gas Station",
    "oto galeri & bayi": "Auto Dealership",
    "süpermarket": "Supermarket",
    "market & bakkal": "Convenience Store",
    "giyim & butik mağaza": "Clothing Boutique",
    "ayakkabı mağazası": "Shoe Store",
    "kuyumcu & mücevher": "Jewelry Store",
    "elektronik & telefon": "Electronics & Mobile",
    "telefon & teknoloji mağazası": "Mobile & Tech Store",
    "optik & gözlükçü": "Optician & Eyewear",
    "çiçekçi": "Florist",
    "kitabevi & sahaf": "Bookstore",
    "kırtasiye & ofis malzemeleri": "Stationery & Office Supplies",
    "kasap & şarküteri": "Butcher & Deli",
    "manav & organik pazar": "Produce Market",
    "petshop & akvaryum": "Pet Shop",
    "hırdavat & nalburiye": "Hardware Store",
    "mobilya & dekorasyon": "Furniture & Home Decor",
    "eczane": "Pharmacy",
    "diş kliniği / diş hekimi": "Dental Clinic",
    "doktor muayenehanesi / klinik": "Medical Practice",
    "poliklinik & tıp merkezi": "Clinic & Health Center",
    "veteriner kliniği": "Veterinary Clinic",
    "tıp merkezi & hastane": "Hospital & Medical Center",
    "medikal & ortopedi": "Medical Supplies",
    "emlak danışmanlığı / gayrimenkul": "Real Estate Agency",
    "hukuk & avukatlık bürosu": "Law Firm",
    "mali müşavir & muhasebe": "Accounting & Tax Office",
    "sigorta acentesi": "Insurance Agency",
    "turizm & seyahat acentesi": "Travel Agency",
    "kuru temizleme & terzi": "Dry Cleaning & Tailoring",
    "çamaşırhane & kuru temizleme": "Laundry & Dry Cleaning",
    "terzi & dikim evi": "Tailor",
    "baskı & kırtasiye merkezi": "Print & Copy Shop",
    "fotoğraf stüdyosu": "Photography Studio",
    "mimarlık & mühendislik ofisi": "Architecture & Engineering",
    "kurumsal şirket ofisi": "Corporate Office",
    "bilişim & yazılım ofisi": "IT & Software Office",
    "reklam & dijital ajans": "Marketing & Digital Agency",
    "noterlik": "Notary Public",
    "elektrik & teknik servis": "Electrical Services",
    "tesisat & sıhhi tesisat": "Plumbing Services",
    "çilingir & anahtarcı": "Locksmith",
    "marangoz & mobilya atölyesi": "Carpentry & Woodworking",
    "sürücü kursu": "Driving School",
    "dil kursu & eğitim merkezi": "Language School",
    "özel eğitim & etüt merkezi": "Tutoring & Test Prep",
    "fitness & spor salonu": "Fitness & Gym",
    "spor salonu / gym": "Gym & Fitness",
    "otel & butik konaklama": "Hotel & Boutique Stay",
    "butik otel & pansiyon": "Guest House & B&B",
    "hostel & konaklama": "Hostel",
    "motel & konaklama": "Motel",
    "apart otel": "Aparthotel",
    "yerel işletme": "Local Business",
    "genel": "General",
}


def translate_category_to_en(category: Optional[str]) -> str:
    if not category or not category.strip():
        return "Local Business"
    raw = category.strip()
    key = raw.replace("İ", "i").replace("I", "ı").lower()
    if key in CATEGORY_EN_MAP:
        return CATEGORY_EN_MAP[key]
    if key.startswith("yerel işletme (") and raw.endswith(")"):
        inner = raw[len("Yerel İşletme ("):-1].strip()
        inner_key = inner.replace("İ", "i").replace("I", "ı").lower()
        return f"Local Business ({CATEGORY_EN_MAP.get(inner_key, inner)})"
    return raw


def get_gemini_api_key(user_key: Optional[str] = None, override_key: Optional[str] = None) -> Optional[str]:
    if override_key and override_key.strip():
        return override_key.strip()
    if user_key and user_key.strip():
        return user_key.strip()
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    return env_key if env_key else None


def get_gemini_status(user_key: Optional[str] = None) -> Dict[str, Any]:
    key = get_gemini_api_key(user_key=user_key)
    masked = None
    if key and len(key) > 8:
        masked = f"{key[:6]}...{key[-4:]}"
    elif key:
        masked = "Tanımlı"
    return {
        "configured": bool(key),
        "masked_key": masked,
        "model": "gemini-2.5-flash"
    }


def _extract_pain_points_from_audit(
    name: str,
    category: Optional[str],
    audit: Dict[str, Any],
    lang: str = "tr",
) -> List[str]:
    points: List[str] = []
    has_website = bool(audit.get("has_website"))
    if lang == "en":
        if not has_website:
            points.append("No active website is listed for this business")
            points.append("People searching on Google often end up choosing nearby competitors instead")
            points.append("There is no quick mobile-friendly page for bookings, orders, or inquiries")
            return points

        if not audit.get("ssl_valid"):
            points.append("The site lacks a secure connection padlock and shows a 'Not Secure' browser warning")
        if not audit.get("mobile_ready"):
            points.append("The layout isn't optimized for phones or tablets, making it hard to read on mobile")
        if audit.get("response_time_ms") and int(audit["response_time_ms"]) > 2200:
            points.append(f"The site loads slowly ({audit['response_time_ms']} ms), causing visitors to leave early")
        if not audit.get("has_title") or not audit.get("has_meta_description"):
            points.append("Key Google search title and summary text are missing")
        if not audit.get("has_h1"):
            points.append("The homepage is missing a clear main headline stating what the business offers")
        if not audit.get("has_schema"):
            points.append("Structured business listing details for Google Search and Maps are missing")
        if not audit.get("has_og_tags"):
            points.append("Links shared on WhatsApp or social media don't display a clean image preview")
        if not audit.get("has_analytics"):
            points.append("There is no visitor tracking in place to measure daily website traffic")
        if not audit.get("has_pixel"):
            points.append("Ad retargeting isn't set up to reach past visitors on Instagram or Facebook")

        if not points:
            points.append("The website covers the basics well; targeted local ads can bring in even more customers")
        return points

    if not has_website:
        points.append("İşletmenin internette aktif bir web sitesi bulunmuyor")
        points.append("Google'da arama yapan müşteriler doğrudan rakip işletmelere yöneliyor")
        points.append("Müşterilerin telefondan hızlıca sipariş veya randevu verebileceği bir sayfa yok")
        return points

    if not audit.get("ssl_valid"):
        points.append("Sitede güvenli bağlantı (kilit simgesi) yok; giren kişilere 'Güvenli Değil' uyarısı çıkıyor")
    if not audit.get("mobile_ready"):
        points.append("Site cep telefonu ve tablet ekranlarına uyumlu değil, okuması zor görünüyor")
    if audit.get("response_time_ms") and int(audit["response_time_ms"]) > 2200:
        points.append(f"Site yavaş açılıyor ({audit['response_time_ms']} ms); müşteriler beklemeyip çıkabiliyor")
    if not audit.get("has_title") or not audit.get("has_meta_description"):
        points.append("Google aramalarında üst sırada çıkmayı sağlayan başlık ve tanıtım yazıları eksik")
    if not audit.get("has_h1"):
        points.append("Ana sayfada işletmenin ne iş yaptığını öne çıkaran ana başlık eksik")
    if not audit.get("has_schema"):
        points.append("Google Harita ve arama sonuçlarında adres/telefon bilgisini öne çıkaran kayıt eksik")
    if not audit.get("has_og_tags"):
        points.append("Site bağlantısı WhatsApp veya sosyal medyada paylaşıldığında resimli önizleme çıkmıyor")
    if not audit.get("has_analytics"):
        points.append("Siteye günde kaç kişinin girdiği takip edilmiyor")
    if not audit.get("has_pixel"):
        points.append("Siteye giren kişilere Instagram ve Facebook'ta tekrar reklam gösterilemiyor")

    if not points:
        points.append("Sitenin temel yapısı hazır; bölgesel reklamlarla müşteri sayısı artırılabilir")
    return points


def _build_dynamic_fallback_pitch_en(
    merchant_name: str,
    category: Optional[str],
    tone: str,
    focus_service: str,
    sender_name: Optional[str],
    agency_name: Optional[str],
    special_offer: Optional[str],
    custom_instruction: Optional[str],
    audit: Dict[str, Any],
) -> Dict[str, Any]:
    cat_label = translate_category_to_en(category)
    has_website = bool(audit.get("has_website"))
    website_url = audit.get("discovered_website") or ""

    pain_points = _extract_pain_points_from_audit(merchant_name, cat_label, audit, lang="en")

    focus_map = {
        "web_tasarim": "Mobile-Friendly Website Launch Package",
        "yerel_seo": "Google Maps & Local Search Growth Package",
        "performans_reklam": "Instagram & Google Local Ads Package",
        "e_ticaret": "Online Ordering, Booking & WhatsApp Sales Package",
    }
    if focus_service in focus_map:
        recommended_package = focus_map[focus_service]
    else:
        if not has_website:
            recommended_package = f"Mobile-Friendly Website & Google Maps Package for {cat_label}"
        elif not audit.get("ssl_valid") or not audit.get("mobile_ready"):
            recommended_package = "Website Refresh, Security & Mobile Optimization Package"
        elif not audit.get("has_meta_description") or not audit.get("has_schema"):
            recommended_package = "Google Search Visibility & Maps Optimization Package"
        else:
            recommended_package = "Instagram / Google Ads & Customer Growth Package"

    value_propositions = [
        f"Help local customers searching for {cat_label.lower()} find you first instead of nearby competitors",
        "Let visitors message you on WhatsApp, book, or get directions in a single tap",
        "Present a more trustworthy, polished brand across Google Search and social media",
    ]

    if sender_name and agency_name:
        sender_signature = f"{sender_name} — {agency_name}"
    elif sender_name:
        sender_signature = sender_name
    elif agency_name:
        sender_signature = agency_name
    else:
        sender_signature = "Web & Local Growth Team"

    offer_sentence = f" As a special offer this week: {special_offer.strip()}." if (special_offer and special_offer.strip()) else ""
    offer_block_email = f"\nSpecial Offer: {special_offer.strip()}\n" if (special_offer and special_offer.strip()) else ""
    extra_note = f" ({custom_instruction.strip()})" if (custom_instruction and custom_instruction.strip()) else ""
    main_issue_short = pain_points[0] if pain_points else "a few online visibility gaps"

    if tone == "samimi":
        greeting = f"Hi {merchant_name} team! Hope business is going great."
        closing = f"If you have 5 minutes, I'd love to show you a quick sample we put together for you.{offer_sentence} Best, {sender_signature}"
        greeting_email = f"Hi {merchant_name} team,"
    elif tone == "ikna_edici":
        greeting = f"Hello {merchant_name} team,"
        closing = f"We're ready to put a simple plan in place so local customers find you before competitors.{offer_sentence} Would a quick 5-minute chat today work? — {sender_signature}"
        greeting_email = f"Hello {merchant_name} management,"
    elif tone == "kisa_net":
        greeting = f"Hello {merchant_name} team,"
        closing = f"Would you like me to share the quick preview and pricing?{offer_sentence} — {sender_signature}"
        greeting_email = f"Hello {merchant_name} team,"
    else:
        greeting = f"Hello {merchant_name} team, hope you're having a great week."
        closing = f"Would you be open to us sharing the brief review and sample concept we prepared for your business?{offer_sentence} Kind regards, {sender_signature}"
        greeting_email = f"Dear {merchant_name} team,"

    if not has_website:
        whatsapp_pitch = (
            f"{greeting} While reviewing local {cat_label.lower()} businesses in your area, we noticed "
            f"{merchant_name} doesn't have an active website yet. We can launch a clean, mobile-friendly "
            f"site so people searching on Google can view your services and reach you in one tap.{extra_note} {closing}"
        )
        email_subject = f"{merchant_name} — New Website & Local Customer Growth Idea"
        email_pitch = (
            f"Subject: {email_subject}\n\n"
            f"{greeting_email}\n\n"
            f"While reviewing {cat_label.lower()} businesses in your neighborhood, we saw that {merchant_name} "
            f"is listed on the map without an active website for customers to browse.\n\n"
            f"Key Opportunities We Spotted:\n"
            + "\n".join([f"- {p}" for p in pain_points])
            + f"\n\nRecommended Solution: {recommended_package}\n"
            + "\n".join([f"* {v}" for v in value_propositions])
            + f"{offer_block_email}\n"
            f"We'd be glad to walk you through a tailored sample concept on a brief call whenever it suits you.\n\n"
            f"Best regards,\n{sender_signature}"
        )
        instagram_dm_pitch = (
            f"Hi {merchant_name}! We came across your profile and put together a clean sample website "
            f"so people finding you on Google or Instagram can book, order, or message you in one tap.{offer_sentence} "
            f"Mind if we send the preview here?"
        )
        cold_call_script = (
            f"1. OPENER: 'Hi, am I speaking with the owner or manager of {merchant_name}? This is {sender_signature}. Do you have a quick minute?'\n"
            f"2. CONTEXT: 'We were looking at {cat_label.lower()} businesses nearby and noticed you're on the map without an active website.'\n"
            f"3. SOLUTION: 'Our {recommended_package} helps local Google searchers reach your phone or WhatsApp directly.{offer_sentence}'\n"
            f"4. CLOSE: 'Can I send a quick visual preview to your WhatsApp so you can take a look?'"
        )
    else:
        whatsapp_pitch = (
            f"{greeting} We took a quick look at your website ({website_url}) for {merchant_name}. "
            f"The site is live, though we spotted a quick win that could stop lost leads: {main_issue_short.lower()}.{extra_note} {closing}"
        )
        email_subject = f"{merchant_name} ({website_url}) — Quick Website Review Notes"
        email_pitch = (
            f"Subject: {email_subject}\n\n"
            f"{greeting_email}\n\n"
            f"We reviewed your website ({website_url}) for {merchant_name} and spotted a few straightforward "
            f"improvements that can help turn more local visitors into paying customers.\n\n"
            f"Areas Worth Improving:\n"
            + "\n".join([f"- {p}" for p in pain_points])
            + f"\n\nRecommended Solution: {recommended_package}\n"
            + "\n".join([f"* {v}" for v in value_propositions])
            + f"{offer_block_email}\n"
            f"Simply reply to this email if you'd like us to send over the one-page summary.\n\n"
            f"Best regards,\n{sender_signature}"
        )
        instagram_dm_pitch = (
            f"Hi {merchant_name}! We checked out {website_url} and noticed a quick improvement ({main_issue_short.lower()}) "
            f"that could bring in more local inquiries from Google and Instagram.{offer_sentence} Want us to share the short note?"
        )
        cold_call_script = (
            f"1. OPENER: 'Hi, am I speaking with the team at {merchant_name}? This is {sender_signature}.'\n"
            f"2. CONTEXT: 'We reviewed your site at {website_url} and noticed that {main_issue_short.lower()}.'\n"
            f"3. SOLUTION: 'With our {recommended_package}, we make your site fast, mobile-ready, and easier to find on Google.{offer_sentence}'\n"
            f"4. CLOSE: 'Can I send the one-page review summary over on WhatsApp?'"
        )

    return {
        "engine_used": "smart_hybrid_ai",
        "model_name": "Built-in Proposal Builder",
        "recommended_package": recommended_package,
        "detected_pain_points": pain_points,
        "value_propositions": value_propositions,
        "whatsapp_pitch": whatsapp_pitch,
        "email_subject": email_subject,
        "email_pitch": email_pitch,
        "instagram_dm_pitch": instagram_dm_pitch,
        "cold_call_script": cold_call_script,
    }


def _build_dynamic_fallback_pitch(
    merchant_name: str,
    category: Optional[str],
    tone: str,
    focus_service: str,
    sender_name: Optional[str],
    agency_name: Optional[str],
    special_offer: Optional[str],
    custom_instruction: Optional[str],
    audit: Dict[str, Any],
    lang: str = "tr",
) -> Dict[str, Any]:
    if lang == "en":
        return _build_dynamic_fallback_pitch_en(
            merchant_name=merchant_name,
            category=category,
            tone=tone,
            focus_service=focus_service,
            sender_name=sender_name,
            agency_name=agency_name,
            special_offer=special_offer,
            custom_instruction=custom_instruction,
            audit=audit,
        )

    cat_label = category or "Yerel İşletme"
    has_website = bool(audit.get("has_website"))
    website_url = audit.get("discovered_website") or ""

    pain_points = _extract_pain_points_from_audit(merchant_name, cat_label, audit, lang="tr")

    focus_map = {
        "web_tasarim": "Telefon Uyumlu Yeni Web Sitesi Paketi",
        "yerel_seo": "Google Harita ve Arama Üst Sıra Paketi",
        "performans_reklam": "Instagram ve Google Müşteri Kazandırma Reklam Paketi",
        "e_ticaret": "Online Sipariş, Randevu ve WhatsApp Satış Paketi"
    }
    if focus_service in focus_map:
        recommended_package = focus_map[focus_service]
    else:
        if not has_website:
            recommended_package = f"{cat_label} İçin Telefon Uyumlu Web Sitesi ve Google Harita Paketi"
        elif not audit.get("ssl_valid") or not audit.get("mobile_ready"):
            recommended_package = "Web Sitesi Yenileme, Güvenli Bağlantı ve Telefon Uyumu Paketi"
        elif not audit.get("has_meta_description") or not audit.get("has_schema"):
            recommended_package = "Google Aramalarında Üst Sıraya Çıkma ve Harita Düzenleme Paketi"
        else:
            recommended_package = "Instagram / Google Reklam ve Yeni Müşteri Kazanım Paketi"

    value_propositions = [
        f"Bölgenizde '{cat_label}' arayan müşterilerin rakipler yerine doğrudan size ulaşması",
        "Müşterilerin telefondan tek tuşla WhatsApp siparişi, randevu veya yol tarifi alabilmesi",
        "Google ve sosyal medyada daha güvenilir ve özenli bir işletme görünümü kazanılması"
    ]

    sender_signature = ""
    if sender_name and agency_name:
        sender_signature = f"{sender_name} - {agency_name}"
    elif sender_name:
        sender_signature = sender_name
    elif agency_name:
        sender_signature = agency_name
    else:
        sender_signature = "Web ve Tanıtım Ekibi"

    offer_sentence_wa = f" Ayrıca bu haftaya özel fırsatımız: {special_offer.strip()}." if (special_offer and special_offer.strip()) else ""
    offer_block_email = f"\nSize Özel Fırsat: {special_offer.strip()}\n" if (special_offer and special_offer.strip()) else ""
    extra_note = f" ({custom_instruction.strip()})" if (custom_instruction and custom_instruction.strip()) else ""

    main_issue_short = pain_points[0] if pain_points else "internet görünürlüğü eksikleri"

    if tone == "samimi":
        greeting_wa = f"Merhaba {merchant_name} ailesi, hayırlı işler ve bol kazançlar dileriz!"
        closing_wa = f"Müsait olduğunuzda 5 dakika görüşüp hazırladığımız örnek çalışmayı göstermek isteriz.{offer_sentence_wa} Selamlar, {sender_signature}"
        greeting_email = f"Merhaba Değerli {merchant_name} Yetkilisi,"
    elif tone == "ikna_edici":
        greeting_wa = f"Merhaba {merchant_name} Yetkilisi,"
        closing_wa = f"Bölgenizdeki müşterileri rakiplerinize kaptırmamak için hazırladığımız çalışmayı hemen başlatabiliriz.{offer_sentence_wa} Bugün 5 dakika görüşebilir miyiz? ({sender_signature})"
        greeting_email = f"Sayın {merchant_name} Yönetimi,"
    elif tone == "kisa_net":
        greeting_wa = f"Merhaba {merchant_name} Yetkilisi,"
        closing_wa = f"Hazırladığımız örnek çalışmayı ve fiyat bilgisini göndermemi ister misiniz?{offer_sentence_wa} ({sender_signature})"
        greeting_email = f"Sayın {merchant_name} Yetkilisi,"
    else:
        greeting_wa = f"Merhaba {merchant_name} Yetkilisi, iyi çalışmalar dileriz."
        closing_wa = f"İşletmeniz için hazırladığımız örnek çalışmayı ve kısa inceleme raporunu paylaşmamızı ister misiniz?{offer_sentence_wa} Saygılarımızla, {sender_signature}"
        greeting_email = f"Sayın {merchant_name} Yetkilisi,"

    if not has_website:
        whatsapp_pitch = (
            f"{greeting_wa} Bölgenizdeki {cat_label.lower()} işletmelerini incelerken {merchant_name} "
            f"için aktif bir internet sitesi olmadığını gördük. Google'da sizi arayan müşterilerin "
            f"hizmetlerinizi görmesi ve tek tuşla WhatsApp'tan size ulaşması için telefona uyumlu "
            f"web sitenizi hemen kurabiliriz.{extra_note} {closing_wa}"
        )
        email_subject = f"{merchant_name} - Yeni Web Sitesi ve Müşteri Kazanımı Önerisi"
        email_pitch = (
            f"Konu: {email_subject}\n\n"
            f"{greeting_email}\n\n"
            f"Bölgenizdeki {cat_label.lower()} işletmelerini incelerken {merchant_name} işletmenizin "
            f"haritada yer aldığını ancak müşterilerin inceleyebileceği bir internet sitesinin "
            f"olmadığını gördük.\n\n"
            f"Tespit Ettiğimiz Eksikler:\n"
            + "\n".join([f"- {p}" for p in pain_points])
            + f"\n\nÖnerdiğimiz Çözüm: {recommended_package}\n"
            + "\n".join([f"* {v}" for v in value_propositions])
            + f"{offer_block_email}\n"
            f"İşletmenize özel hazırladığımız örnek çalışmayı kısa bir görüşmede göstermekten "
            f"memnuniyet duyarız.\n\n"
            f"İyi çalışmalar dileriz,\n{sender_signature}"
        )
        instagram_dm_pitch = (
            f"Merhaba {merchant_name}! Sayfanızı inceledik. Google'da aranan müşterilerin size daha kolay "
            f"ulaşması ve Instagram'dan gelenlerin tek tuşla sipariş/randevu verebilmesi için size özel "
            f"bir web sitesi örneği hazırladık.{offer_sentence_wa} Örneği buradan göndermemi ister misiniz?"
        )
        cold_call_script = (
            f"1. AÇILIŞ: 'Merhaba, {merchant_name} yetkilisi ile mi görüşüyorum? Ben {sender_signature} ekibinden arıyorum, "
            f"1 dakikanız var mı?'\n"
            f"2. DURUM: 'Bölgenizdeki {cat_label.lower()} işletmelerine bakıyorduk. Haritada kaydınız var "
            f"fakat müşterilerin girebileceği bir internet siteniz görünmüyor.'\n"
            f"3. ÇÖZÜM: 'Google'dan arayan müşterilerin doğrudan WhatsApp hattınıza veya telefonunuza "
            f"ulaşmasını sağlayan {recommended_package} çalışmamız var.{offer_sentence_wa}'\n"
            f"4. KAPANIŞ: 'Hazırladığımız örnek görünümü incelemeniz için WhatsApp numaranıza gönderebilir miyim?'"
        )
    else:
        whatsapp_pitch = (
            f"{greeting_wa} {merchant_name} internet sitenizi ({website_url}) inceledik. "
            f"Siteniz açık ancak '{main_issue_short.lower()}' gibi müşteri kaybına yol açabilecek "
            f"bazı eksikler gördük.{extra_note} {closing_wa}"
        )
        email_subject = f"{merchant_name} ({website_url}) - Web Sitesi İnceleme ve İyileştirme Notları"
        email_pitch = (
            f"Konu: {email_subject}\n\n"
            f"{greeting_email}\n\n"
            f"{merchant_name} işletmenize ait ({website_url}) internet sitesini incelediğimizde, "
            f"daha fazla müşteri kazanmanızı sağlayacak bazı önemli noktalar tespit ettik.\n\n"
            f"Web Sitenizde Gördüğümüz Eksikler:\n"
            + "\n".join([f"- {p}" for p in pain_points])
            + f"\n\nÖnerdiğimiz Çözüm: {recommended_package}\n"
            + "\n".join([f"* {v}" for v in value_propositions])
            + f"{offer_block_email}\n"
            f"Bu eksikleri kısa sürede düzelterek sitenizden çok daha fazla müşteri gelmesini "
            f"sağlayabiliriz. Hazırladığımız inceleme raporunu paylaşmamız için bu e-postayı yanıtlamanız yeterlidir.\n\n"
            f"İyi çalışmalar dileriz,\n{sender_signature}"
        )
        instagram_dm_pitch = (
            f"Merhaba {merchant_name}! İnternet sitenizi ({website_url}) inceledik; {main_issue_short.lower()} "
            f"konusunda yapacağımız küçük bir düzenleme ile Google ve Instagram'dan gelen müşterilerinizi "
            f"artırabiliriz.{offer_sentence_wa} Kısa inceleme notumuzu buradan göndermemi ister misiniz?"
        )
        cold_call_script = (
            f"1. AÇILIŞ: 'Merhaba, {merchant_name} yetkilisi ile mi görüşüyorum? Ben {sender_signature} ekibinden arıyorum.'\n"
            f"2. DURUM: 'İşletmenizin {website_url} internet sitesini inceledik. Siteniz açık "
            f"ancak {main_issue_short.lower()} durumu yeni müşterilerin size ulaşmasını zorlaştırıyor.'\n"
            f"3. ÇÖZÜM: '{recommended_package} ile sitenizi telefona tam uyumlu, hızlı ve Google'da "
            f"üst sıralarda çıkacak hale getiriyoruz.{offer_sentence_wa}'\n"
            f"4. KAPANIŞ: 'Siteniz için çıkardığımız 1 sayfalık inceleme raporunu WhatsApp'tan size gönderebilir miyim?'"
        )

    return {
        "engine_used": "smart_hybrid_ai",
        "model_name": "Hazır Teklif Oluşturucu",
        "recommended_package": recommended_package,
        "detected_pain_points": pain_points,
        "value_propositions": value_propositions,
        "whatsapp_pitch": whatsapp_pitch,
        "email_subject": email_subject,
        "email_pitch": email_pitch,
        "instagram_dm_pitch": instagram_dm_pitch,
        "cold_call_script": cold_call_script,
    }


async def generate_personalized_pitch(
    merchant_name: str,
    category: Optional[str] = None,
    tone: str = "kurumsal",
    focus_service: str = "auto",
    sender_name: Optional[str] = None,
    agency_name: Optional[str] = None,
    special_offer: Optional[str] = None,
    custom_instruction: Optional[str] = None,
    audit_context: Optional[Dict[str, Any]] = None,
    gemini_api_key: Optional[str] = None,
    user_gemini_key: Optional[str] = None,
    lang: str = "tr",
) -> Dict[str, Any]:
    audit = audit_context or {}

    fallback_result = _build_dynamic_fallback_pitch(
        merchant_name=merchant_name,
        category=category,
        tone=tone,
        focus_service=focus_service,
        sender_name=sender_name,
        agency_name=agency_name,
        special_offer=special_offer,
        custom_instruction=custom_instruction,
        audit=audit,
        lang=lang,
    )

    active_api_key = get_gemini_api_key(user_key=user_gemini_key, override_key=gemini_api_key)
    if not active_api_key:
        return fallback_result

    if lang == "en":
        tone_descriptions_en = {
            "kurumsal": "Professional, respectful, and clear business tone",
            "samimi": "Warm, approachable, and friendly small-business tone",
            "ikna_edici": "Persuasive, results-driven tone focused on revenue and new customers",
            "kisa_net": "Short, direct, and to the point",
        }
        focus_descriptions_en = {
            "auto": "The most practical web and local visibility package based on the business's gaps",
            "web_tasarim": "Mobile-Friendly New Website Setup",
            "yerel_seo": "Google Maps & Local Search Visibility",
            "performans_reklam": "Instagram & Google Local Lead Ads",
            "e_ticaret": "Online Ordering, Booking & WhatsApp Sales Setup",
        }
        prompt = f"""
You are a friendly local-business growth consultant helping small businesses with websites, Google Maps visibility, and social ads.
IMPORTANT RULE: Write everything in natural, fluent business English. NEVER use technical jargon (SEO, SSL, HTTPS, Viewport, Schema.org, JSON-LD, OpenGraph, Meta Pixel, GTM, CRO, CMS, etc.).
Use everyday language a busy shop owner understands right away ("secure padlock", "phone-friendly layout", "ranking higher on Google", "visitor counter", "Instagram ad tracking").

[BUSINESS DETAILS]
- Business Name: {merchant_name}
- Industry: {translate_category_to_en(category)}
- Website: {'Active (' + str(audit.get('discovered_website') or 'Live') + ')' if audit.get('has_website') else 'NONE'}
- Secure Padlock: {'Yes' if audit.get('ssl_valid') else 'No'}
- Mobile & Tablet Friendly: {'Yes' if audit.get('mobile_ready') else 'No'}
- Google Search Title & Summary: {'Present' if (audit.get('has_title') and audit.get('has_meta_description')) else 'Missing'}
- Visitor Counter & Ad Tracking: {'Installed' if (audit.get('has_analytics') or audit.get('has_pixel')) else 'Not installed'}

[MESSAGE SETTINGS]
- Tone: {tone_descriptions_en.get(tone, tone_descriptions_en['kurumsal'])}
- Focus Service: {focus_descriptions_en.get(focus_service, focus_descriptions_en['auto'])}
- Sender Name: {sender_name or 'Local Growth Consultant'}
- Company / Team: {agency_name or 'Digital Solutions Team'}
- Special Offer: {special_offer or 'Complimentary quick review and sample preview'}
- Extra Note: {custom_instruction or 'None'}

Fill all fields clearly in natural English:
1. recommended_package: Clear, jargon-free package name.
2. detected_pain_points: 3-4 concrete online visibility gaps.
3. value_propositions: 3 concrete business benefits.
4. whatsapp_pitch: Concise, easy-to-read outreach message.
5. email_subject: Clear email subject line.
6. email_pitch: Plain-language outreach email explaining the gaps and solution.
7. instagram_dm_pitch: Short, friendly Instagram DM.
8. cold_call_script: 4-step phone script.
"""
    else:
        tone_descriptions = {
            "kurumsal": "Saygılı, güven veren ve anlaşılır iş dili",
            "samimi": "Sıcak, samimi, esnaf dostu ve içten konuşma dili",
            "ikna_edici": "Müşteri artışına ve kazanca odaklanan ikna edici dil",
            "kisa_net": "Çok kısa, net, doğrudan sonuca odaklanan dil",
        }
        focus_descriptions = {
            "auto": "İşletmenin eksiklerine göre en faydalı web ve tanıtım paketi",
            "web_tasarim": "Telefon Uyumlu Yeni Web Sitesi Kurulumu",
            "yerel_seo": "Google Harita ve Aramalarında Üst Sıraya Çıkma Çalışması",
            "performans_reklam": "Instagram ve Google Müşteri Kazandırma Reklamları",
            "e_ticaret": "Online Sipariş, Randevu ve WhatsApp Satış Sistemi",
        }

        prompt = f"""
Sen Türkiye'deki yerel esnaf ve işletmelere web sitesi, Google harita kaydı ve sosyal medya reklamı sunan bir danışmansın.
ÖNEMLİ KURAL: Yazacağın metinlerde ASLA yabancı veya karmaşık teknik terimler (SEO, SSL, HTTPS, Viewport, Schema.org, JSON-LD, OpenGraph, Meta Pixel, GTM, CRO, CMS vb.) KULLANMA.
Bunların yerine bir esnafın ilk okuyuşta anlayacağı günlük, sade ifadeler kullan ("güvenli bağlantı kilidi", "telefon uyumu", "Google'da üst sırada çıkma", "ziyaretçi sayacı", "Instagram reklam takibi" gibi).

[İŞLETME BİLGİLERİ]
- İşletme Adı: {merchant_name}
- Sektör: {category or 'Yerel İşletme'}
- Web Sitesi: {'Var (' + str(audit.get('discovered_website') or 'Mevcut') + ')' if audit.get('has_website') else 'YOK'}
- Güvenli Bağlantı (Kilit Simgesi): {'Var' if audit.get('ssl_valid') else 'Yok'}
- Telefon ve Tablet Uyumu: {'Uyumlu' if audit.get('mobile_ready') else 'Uyumsuz / Yok'}
- Google Başlık ve Tanıtım Yazısı: {'Tam' if (audit.get('has_title') and audit.get('has_meta_description')) else 'Eksik'}
- Ziyaretçi Sayacı ve Reklam Takibi: {'Kurulu' if (audit.get('has_analytics') or audit.get('has_pixel')) else 'Kurulu Değil'}

[TEKLİF AYARLARI]
- Konuşma Dili: {tone_descriptions.get(tone, tone_descriptions['kurumsal'])}
- Önerilecek Hizmet: {focus_descriptions.get(focus_service, focus_descriptions['auto'])}
- Gönderen Kişi: {sender_name or 'Web ve Tanıtım Danışmanı'}
- Firma Adı: {agency_name or 'Dijital Çözüm Ekibi'}
- Özel İndirim / Kampanya: {special_offer or 'Ücretsiz ön inceleme ve örnek çalışma sunumu'}
- Ek Not: {custom_instruction or 'Yok'}

Lütfen tüm alanları sade, samimi ve kavramlara boğmayan duru bir Türkçe ile doldur:
1. recommended_package: İşletmeye önerilen anlaşılır paket adı.
2. detected_pain_points: İşletmenin internet görünürlüğündeki 3-4 somut eksik (teknik terim olmadan).
3. value_propositions: Bu çalışmanın işletmeye kazandıracağı 3 somut fayda.
4. whatsapp_pitch: WhatsApp'tan gönderilecek, kolay okunan teklif mesajı.
5. email_subject: Sade ve anlaşılır e-posta konu başlığı.
6. email_pitch: Eksikleri ve çözümü sade bir dille anlatan e-posta metni.
7. instagram_dm_pitch: Instagram'dan gönderilecek kısa ve net mesaj.
8. cold_call_script: Telefonla arandığında adım adım söylenecek 4 maddelik konuşma metni.
"""

    for model_name in ("gemini-2.5-flash", "gemini-2.0-flash"):
        try:
            client = genai.Client(api_key=active_api_key)
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config={
                    "response_mime_type": "application/json",
                    "response_schema": GeminiPitchOutput,
                },
            )
            data = json.loads(response.text)
            return {
                "engine_used": "google_gemini",
                "model_name": model_name,
                "recommended_package": data.get("recommended_package") or fallback_result["recommended_package"],
                "detected_pain_points": data.get("detected_pain_points") or fallback_result["detected_pain_points"],
                "value_propositions": data.get("value_propositions") or fallback_result["value_propositions"],
                "whatsapp_pitch": data.get("whatsapp_pitch") or fallback_result["whatsapp_pitch"],
                "email_subject": data.get("email_subject") or fallback_result["email_subject"],
                "email_pitch": data.get("email_pitch") or fallback_result["email_pitch"],
                "instagram_dm_pitch": data.get("instagram_dm_pitch") or fallback_result["instagram_dm_pitch"],
                "cold_call_script": data.get("cold_call_script") or fallback_result["cold_call_script"],
            }
        except Exception:
            continue

    return fallback_result
