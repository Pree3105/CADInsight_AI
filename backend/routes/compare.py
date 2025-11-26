from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
from services.mesh_processor import process_mesh
from services.doc_extractor import extract_from_pdf

router = APIRouter()

class CompareRequest(BaseModel):
    files: list[str]

@router.post("/compare")        #to compare 3d models and docs
async def compare_files(request: CompareRequest):
    try:
        comparison_results = []
        
        for filename in request.files:
            file_info = {}
            
            if filename.lower().endswith(('.stl', '.obj')):
                file_path = os.path.join("uploads/3d", filename)
                if not os.path.exists(file_path):
                    file_info = {
                        "filename": filename,
                        "type": "3d",
                        "error": "File not found"
                    }
                else:
                    mesh_stats = process_mesh(file_path)
                    is_multi = mesh_stats.get("multiple_objects", False)
                    
                    if is_multi:
                        first_obj = mesh_stats.get("objects", [{}])[0]
                        face_count = sum(obj.get("face_count", 0) for obj in mesh_stats.get("objects", []))
                        volume = sum(obj.get("volume", 0) for obj in mesh_stats.get("objects", []))
                    else:
                        first_obj = mesh_stats.get("objects", [{}])[0]
                        face_count = first_obj.get("face_count", 0)
                        volume = first_obj.get("volume", 0)
                    
                    # Extract issues
                    issues = []
                    if first_obj.get("sharp_edges_count", 0) > 10:
                        issues.append("sharp_edges")
                    if first_obj.get("overhang_regions_count", 0) > 5:
                        issues.append("overhangs")
                    if not first_obj.get("watertight", False):
                        issues.append("non_watertight")
                    
                    file_info = {
                        "filename": filename,
                        "type": "3d",
                        "shape": "multi_part" if is_multi else "single",
                        "faces": face_count,
                        "volume": volume,
                        "watertight": first_obj.get("watertight", False),
                        "issues": issues,
                        "bounding_box": first_obj.get("bounding_box_extents", [])
                    }
            
            # Check if it's a document
            elif filename.lower().endswith('.pdf'):
                file_path = os.path.join("uploads/docs", filename)
                if not os.path.exists(file_path):
                    file_info = {
                        "filename": filename,
                        "type": "document", 
                        "error": "File not found"
                    }
                else:
                    extracted = extract_from_pdf(file_path)
                    
                    missing_info = []
                    if not extracted.get("assembly_name"):
                        missing_info.append("assembly_name")
                    if not extracted.get("material"):
                        missing_info.append("material") 
                    if not extracted.get("dimensions"):
                        missing_info.append("dimensions")
                    
                    file_info = {
                        "filename": filename,
                        "type": "document",
                        "assembly": extracted.get("assembly_name"),
                        "material": extracted.get("material"),
                        "dimensions": extracted.get("dimensions", []),
                        "pages": len(extracted.get("pages", [])),
                        "missing_info": missing_info,
                        "has_tables": len(extracted.get("tables", [])) > 0
                    }
            
            else:
                file_info = {
                    "filename": filename,
                    "type": "unknown",
                    "error": "Unsupported file type"
                }
            
            comparison_results.append(file_info)
        
        return {"comparison": comparison_results}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error comparing files: {str(e)}")