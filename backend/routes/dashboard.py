from fastapi import APIRouter, HTTPException
import os
from datetime import datetime
from services.mesh_processor import process_mesh
from services.doc_extractor import extract_from_pdf

router = APIRouter()

UPLOAD_DIR_3D = "uploads/3d"
UPLOAD_DIR_DOCS = "uploads/docs"

@router.get("/dashboard/stats")     #returns- total 3D files count, total documents count
async def get_dashboard_stats():
    try:
        # Count 3D files
        model_count = 0
        if os.path.exists(UPLOAD_DIR_3D):
            model_count = len([f for f in os.listdir(UPLOAD_DIR_3D) 
                             if f.lower().endswith(('.stl', '.obj'))])
        
        # Count document files
        doc_count = 0
        if os.path.exists(UPLOAD_DIR_DOCS):
            doc_count = len([f for f in os.listdir(UPLOAD_DIR_DOCS) 
                           if f.lower().endswith('.pdf')])  
        
        return {
            "total_3d_files": model_count,
            "total_documents": doc_count
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting stats: {str(e)}")

@router.get("/dashboard/recent-uploads")
async def get_recent_uploads():
    try:
        recent_files = []
        
        if os.path.exists(UPLOAD_DIR_3D):
            for filename in os.listdir(UPLOAD_DIR_3D):
                if filename.lower().endswith(('.stl', '.obj')):
                    file_path = os.path.join(UPLOAD_DIR_3D, filename)
                    file_stat = os.stat(file_path)
                    
                    recent_files.append({
                        "filename": filename,
                        "type": "3d", 
                        "display_name": filename,
                        "shape_type": "3D Model",
                        "face_count": 0, 
                        "volume": 0,
                        "bounding_box": [],
                        "upload_time": datetime.fromtimestamp(file_stat.st_mtime).isoformat(),
                        "size": file_stat.st_size
                    })
        
        if os.path.exists(UPLOAD_DIR_DOCS):
            for filename in os.listdir(UPLOAD_DIR_DOCS):
                if filename.lower().endswith('.pdf'):
                    file_path = os.path.join(UPLOAD_DIR_DOCS, filename)
                    file_stat = os.stat(file_path)
                    
                    recent_files.append({
                        "filename": filename,
                        "type": "document",
                        "display_name": filename, 
                        "doc_type": "PDF Document",
                        "pages": 0,  # Placeholder
                        "assembly_name": "Unknown",
                        "material": "Unknown",
                        "upload_time": datetime.fromtimestamp(file_stat.st_mtime).isoformat(),
                        "size": file_stat.st_size
                    })
        
        recent_files.sort(key=lambda x: x["upload_time"], reverse=True)
        recent_files = recent_files[:5]
        
        return {"recent_uploads": recent_files}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting recent uploads: {str(e)}")