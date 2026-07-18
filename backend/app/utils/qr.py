import qrcode
import os
from backend.app.core.config import settings

def generate_qr_code(url: str, filename: str) -> str:
    """
    Generates a QR code for the given URL and saves it to static/qr directory.
    Returns the public path or filename.
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    
    # Ensure directory exists
    os.makedirs(settings.QR_DIR, exist_ok=True)
    
    file_path = os.path.join(settings.QR_DIR, filename)
    img.save(file_path)
    
    return f"/static/qr/{filename}"
