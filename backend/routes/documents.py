from fastapi import APIRouter, HTTPException
import os
from datetime import datetime
from routes.upload import get_recent_docs  

router = APIRouter()

UPLOAD_DIR_DOCS = "uploads/docs"

@router.get("/documents")           #list of all docs with basic stats from deque
async def list_documents():
    try:
        recent_files = get_recent_docs()
        if not recent_files:
            return {"documents": []}
            
        documents = []
        
        for item in recent_files:
            filename = item["filename"]
            file_path = os.path.join(UPLOAD_DIR_DOCS, filename)
            
            if not os.path.exists(file_path):
                continue

            file_stat = os.stat(file_path)
            extracted = item["extracted_data"]
            pages = len(extracted.get("pages", []))
            
            documents.append({
                "filename": filename,
                "upload_time": datetime.fromtimestamp(file_stat.st_mtime).isoformat(),
                "size": file_stat.st_size,
                "pages": pages,
                "document_type": extracted.get("document_type", "unknown"),
                "has_tables": len(extracted.get("tables", [])) > 0,
                "assembly_name": extracted.get("assembly_name"),
                "material": extracted.get("material")
            })

        return {"documents": documents}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing documents: {str(e)}")

@router.get("/documents/{filename}")        #returns everything about doc from deque
async def get_document_analysis(filename: str):
    try:
        recent_files = get_recent_docs()
        for item in recent_files:
            if item["filename"] == filename:
                file_path = os.path.join(UPLOAD_DIR_DOCS, filename)
                if not os.path.exists(file_path):
                    raise HTTPException(status_code=404, detail="File not found")

                file_stat = os.stat(file_path)

                return {
                    "filename": filename,
                    "upload_time": datetime.fromtimestamp(file_stat.st_mtime).isoformat(),
                    "size": file_stat.st_size,
                    "extracted_data": item["extracted_data"],
                    "ai_insights": item["ai_insights"]  
                }
        
        raise HTTPException(status_code=404, detail="Doc analysis not found in recent files")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing document: {str(e)}")