from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from datetime import timedelta

import database, models, schemas, auth
from crypto_utils import utcnow, encrypt_secret, decrypt_secret
from services.overpass import search_merchants

router = APIRouter()


@router.get("/scan", response_model=List[schemas.MerchantBase])
async def scan_area(
    lat: float,
    lon: float,
    radius: int = 1000,
    category: str = "all",
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """
    Belirtilen koordinat ve yarıçap etrafındaki esnafları bulur.
    """
    merchants = await search_merchants(lat=lat, lon=lon, radius=radius, category=category)
    return merchants


@router.post("/audit", response_model=schemas.AuditResponse)
async def audit_merchant(
    request: schemas.AuditRequest,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from services.auditor import run_audit

    existing_merchant = db.query(models.Merchant).filter(models.Merchant.osm_id == request.osm_id).first()
    now = utcnow()

    if (
        not request.force_refresh
        and existing_merchant
        and existing_merchant.audit_data
        and isinstance(existing_merchant.audit_data, dict)
        and existing_merchant.audit_data.get("audit_schema_v") == 3
        and existing_merchant.audit_data.get("audit_lang", "tr") == request.lang
        and "sales_pitch_whatsapp" in existing_merchant.audit_data
        and "cms_platform" in existing_merchant.audit_data
        and "recommended_package" in existing_merchant.audit_data
        and existing_merchant.last_scanned_at
        and (now - existing_merchant.last_scanned_at) < timedelta(hours=24)
    ):
        return existing_merchant.audit_data

    plain_user_key = decrypt_secret(current_user.gemini_api_key)
    user_sender = (
        current_user.full_name
        or f"{current_user.first_name or ''} {current_user.last_name or ''}".strip()
        or None
    )
    user_agency = current_user.company_name or None
    audit_result = await run_audit(
        name=request.name,
        website=request.website,
        category=request.category,
        user_gemini_key=plain_user_key,
        sender_name=user_sender,
        agency_name=user_agency,
        phone=request.phone,
        lang=request.lang,
    )

    if existing_merchant:
        existing_merchant.audit_data = audit_result
        existing_merchant.last_scanned_at = now
        if audit_result.get("discovered_website"):
            existing_merchant.website = audit_result["discovered_website"]
        elif not request.website:
            existing_merchant.website = None
        if not existing_merchant.email and audit_result.get("scraped_emails"):
            existing_merchant.email = audit_result["scraped_emails"][0]
        if not existing_merchant.phone and audit_result.get("scraped_phones"):
            existing_merchant.phone = audit_result["scraped_phones"][0]
        db.commit()

    return audit_result


@router.get("/ai-status", response_model=schemas.AIStatusResponse)
def get_ai_status(
    current_user: models.User = Depends(auth.get_current_user)
):
    from services.pitch_generator import get_gemini_status
    plain_user_key = decrypt_secret(current_user.gemini_api_key)
    return get_gemini_status(user_key=plain_user_key)


@router.post("/ai-config", response_model=schemas.AIStatusResponse)
def update_ai_config(
    request: schemas.AIConfigRequest,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from services.pitch_generator import get_gemini_status

    clean_key = (request.api_key or "").strip()
    current_user.gemini_api_key = encrypt_secret(clean_key) if clean_key else None
    db.commit()
    db.refresh(current_user)
    plain_user_key = decrypt_secret(current_user.gemini_api_key)
    return get_gemini_status(user_key=plain_user_key)


@router.post("/generate-pitch", response_model=schemas.PitchGenerateResponse)
async def generate_custom_pitch(
    request: schemas.PitchGenerateRequest,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from services.pitch_generator import generate_personalized_pitch

    sender_name = request.sender_name
    if not sender_name:
        if current_user.full_name:
            sender_name = current_user.full_name
        elif current_user.first_name or current_user.last_name:
            sender_name = f"{current_user.first_name or ''} {current_user.last_name or ''}".strip()

    agency_name = request.agency_name or current_user.company_name or None

    plain_user_key = decrypt_secret(current_user.gemini_api_key)
    pitch_result = await generate_personalized_pitch(
        merchant_name=request.merchant_name,
        category=request.category,
        tone=request.tone,
        focus_service=request.focus_service,
        sender_name=sender_name,
        agency_name=agency_name,
        special_offer=request.special_offer,
        custom_instruction=request.custom_instruction,
        audit_context=request.audit_context if isinstance(request.audit_context, dict) else {},
        gemini_api_key=request.gemini_api_key,
        user_gemini_key=plain_user_key,
        lang=request.lang,
    )

    if request.osm_id:
        existing_merchant = db.query(models.Merchant).filter(models.Merchant.osm_id == request.osm_id).first()
        if existing_merchant and isinstance(existing_merchant.audit_data, dict):
            updated_audit = dict(existing_merchant.audit_data)
            updated_audit["ai_engine_used"] = pitch_result.get("engine_used", "smart_hybrid_ai")
            updated_audit["recommended_package"] = pitch_result.get("recommended_package")
            updated_audit["detected_pain_points"] = pitch_result.get("detected_pain_points", [])
            updated_audit["value_propositions"] = pitch_result.get("value_propositions", [])
            updated_audit["sales_pitch_whatsapp"] = pitch_result.get("whatsapp_pitch")
            updated_audit["email_subject"] = pitch_result.get("email_subject")
            updated_audit["sales_pitch_email"] = pitch_result.get("email_pitch")
            updated_audit["instagram_dm_pitch"] = pitch_result.get("instagram_dm_pitch")
            updated_audit["cold_call_script"] = pitch_result.get("cold_call_script")
            existing_merchant.audit_data = updated_audit
            db.commit()

    return pitch_result


@router.post("/export-pdf")
def export_audit_pdf(
    request: schemas.PdfExportRequest,
    current_user: models.User = Depends(auth.get_current_user)
):
    from fastapi.responses import Response
    from services.pdf_report import generate_audit_pdf_bytes

    pdf_bytes = generate_audit_pdf_bytes(request.model_dump())
    pdf_filename = "business_audit_report.pdf" if request.lang == "en" else "isletme_inceleme_raporu.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={pdf_filename}"
        }
    )


@router.post("/demo-site", response_model=schemas.DemoSiteResponse)
def generate_merchant_demo_site(
    request: schemas.DemoSiteRequest,
    current_user: models.User = Depends(auth.get_current_user)
):
    from services.demo_site import generate_demo_site_html

    html_content = generate_demo_site_html(request.model_dump())
    return {
        "merchant_name": request.merchant_name,
        "html_content": html_content,
    }
