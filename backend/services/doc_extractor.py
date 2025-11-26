import pdfplumber
import fastapi
from pdf2image import convert_from_path
import re
import pytesseract 
from PIL import Image

def extract_text(page:str):
    text=""
    extracted_text=page.extract_text(layout=False)
    if extracted_text:
        text+=extracted_text+"\n"
    text = re.sub(r"±\s*","+/-", text) #to normalize tolerances like ±0.2 to +/-0.2
    return text.strip()


def is_scanned(page,text):       #if not scanned-text exists in page, else if scanned-only img in page
    if text:
        return False
    if len(page.images)>0: #just a fallback
        return True
    return True

def ocr_page(pdf_path,page_num):
    imgs=convert_from_path(pdf_path,dpi=300,first_page=page_num,last_page=page_num)
    if not imgs:
        return ""
    if len(imgs)==1:
        img=imgs[0]
    else:                   #if multiple images in page
        w=max(i.width for i in imgs)
        h=sum(i.height for i in imgs)   #merge imgs into tall img
        merged=Image.new("RGB", (w,h),"white")
        y=0
        for i in imgs:
            merged.paste(i,(y,0))
            y+=i.height
        img=merged
    text=pytesseract.image_to_string(img)
    text = re.sub(r"±\s*", "+/-", text)
    return text

def extract_tables(page):
    tables=page.extract_tables()
    cleaned_tables=[]       #to convert tables into a list of dicts
    for table in tables:
        if not table or len(table)<2:
            continue
        header=table[0]
        rows=table[1:]
        dict_rows=[]
        for row in rows:
            row_dict={}
            for i,cell in enumerate(row):
                if i<len(header):
                    row_dict[header[i] or f"col_{i}"]=cell
            dict_rows.append(row_dict)
        cleaned_tables.append(dict_rows)
    return cleaned_tables

def extract_titles(page,text):
    try:
        chars=page.chars
        if chars:               #largest text in the page or the 1st non empty line
            largest_size=max(c["size"] for c in chars)
            titles=[c["text"] for c in chars if c["size"]>=largest_size-0.5]    #selecting all chars with font size equal to the max one
            if titles:  
                return "".join(titles).strip()
    except:
        pass
    if text.strip():
        return text.split("\n")[0].strip()
    return None

def extract_assembly_name(text):
    patterns = [
        r"(assembly|assy|asm|part)\s*[:\-]\s*([^\n,\.]+)",
        r"(drawing|part)\s*#?\s*[:\-]\s*([^\n,\.]+)"
    ]
    
    for pattern in patterns:
        m = re.search(pattern, text, re.IGNORECASE)
        if m:
            name = m.group(2).strip()
            if len(name) > 2:  
                return name
    return None

def extract_dimensions(text):
    dims=re.findall(r"(\d+\.?\d*\s*(mm|cm|m|in|°|deg))", text, re.IGNORECASE)
    dims += re.findall(r"(\d+\.\d+)", text)
    return list(set([d[0].strip() for d in dims if d[0].strip()]))

def extract_material(text):
    m = re.search(r"(material|matl)\s*[:\-]\s*([^\n,\.]+)", text, re.IGNORECASE)
    if m:
        material = m.group(2).strip()
        if len(material) > 3 and not material.isdigit():
            return material
    common_materials = ["steel", "aluminum", "aluminium", "plastic", "abs", "pla", "nylon", "carbon", "brass", "copper"]
    
    for material in common_materials:
        if material in text.lower():
            return material
    return None

def extract_tolerances(text):
    tol = re.findall(r"(\+\/\-\s*\d+\.?\d*\s*(mm|cm|m|in)?)", text)
    tol += re.findall(r"(±\s*\d+\.?\d*\s*(mm|cm|m|in)?)", text)
    return [t[0].strip() for t in tol]


def extract_from_pdf(file_path:str):
    results={
        "text":"",
        "pages":[],
        "tables":[],
        "titles":[],
        "scanned_pages":[],
        "assembly_name":None,
        "dimensions":[],
        "material":None,
        "tolerances":[]
    }
    with pdfplumber.open(file_path) as pdf:
        for i,page in enumerate(pdf.pages, start=1):
            text=extract_text(page)
            scanned= is_scanned(page,text)
            if scanned:        #then we need to extract text from scanned(imgs)pages using OCR
                ocr_text=ocr_page(file_path,i)
                text=ocr_text
                results["scanned_pages"].append(i)
            tables=extract_tables(page)
            titles=extract_titles(page,text)
            assembly_name=extract_assembly_name(text)
            dimensions=extract_dimensions(text)
            material=extract_material(text)
            tolerances=extract_tolerances(text)
            results["pages"].append({
                "text":text,
                "page":i,
                "tables":tables,
                "titles":titles,
                "scanned_pages":scanned,
                "assembly_name":assembly_name,
                "dimensions":dimensions,
                "material":material,
                "tolerances":tolerances
            })
            if tables:
                results["tables"].extend(tables)
            if titles:
                results["titles"].append(titles)
            results["text"]+=text+"\n"
        return results

            

