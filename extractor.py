import io
import re
import pypdf

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extracts plain text from a binary PDF file stream, cleans it, and returns it.
    """
    try:
        pdf_file = io.BytesIO(file_bytes)
        reader = pypdf.PdfReader(pdf_file)
        
        extracted_pages = []
        for page_num, page in enumerate(reader.pages):
            page_text = page.extract_text()
            if page_text:
                extracted_pages.append(page_text)
        
        full_text = "\n".join(extracted_pages)
        cleaned_text = clean_text(full_text)
        
        if not cleaned_text.strip():
            raise ValueError("The uploaded PDF appears to be empty or contains non-extractable scanned text.")
            
        return cleaned_text
    except Exception as e:
        if isinstance(e, ValueError):
            raise e
        raise ValueError(f"Invalid PDF file or format error: {str(e)}")

def clean_text(text: str) -> str:
    """
    Standardize spacing, remove strange non-printable ASCII elements, and return clean text.
    """
    # Replace multiple newlines or spaces with single whitespace
    text = re.sub(r'[\r\n\t]+', '\n', text)
    # Replace multiple inline spaces with single space
    text = re.sub(r'[ \t]+', ' ', text)
    # Remove control characters but keep common symbols & alphabets
    cleaned = "".join(ch for ch in text if ch.isprintable() or ch == '\n')
    
    # Strip leading/trailing whitespaces
    return cleaned.strip()
