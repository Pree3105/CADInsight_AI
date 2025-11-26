from fastapi import APIRouter, HTTPException
import os
from datetime import datetime
from routes.upload import get_recent_3dfiles

router = APIRouter()

UPLOAD_DIR_3D = "uploads/3d"

@router.get("/models")          #list of all 3d files with the basic stats from the deque
async def list_3d_models():
    try:
        recent_files=get_recent_3dfiles()
        if not recent_files:
            return {"models": []}
        models = []
        
        for item in recent_files:
            filename = item["filename"]
            file_path = os.path.join(UPLOAD_DIR_3D, filename)
            
            if not os.path.exists(file_path):
                continue

            file_stat = os.stat(file_path)
            mesh_stats = item["mesh_stats"]
            
            is_multi = mesh_stats.get("multiple_objects", False)

            if is_multi:
                objects_list = mesh_stats.get("objects", [])
                first_obj = objects_list[0] if objects_list else {}
                face_count = sum(obj.get("face_count", 0) for obj in objects_list)
                vertex_count = sum(obj.get("vertex_count", 0) for obj in objects_list)
                shape_type = "multi_part"
            else:
                first_obj = mesh_stats.get("objects", [{}])[0]
                face_count = first_obj.get("face_count", 0)
                vertex_count = first_obj.get("vertex_count", 0)
                shape_type = "single_part"

            models.append({
                "filename": filename,
                "upload_time": datetime.fromtimestamp(file_stat.st_mtime).isoformat(),
                "size": file_stat.st_size,
                "face_count": face_count,
                "vertex_count": vertex_count,
                "shape_type": shape_type,
                "watertight": first_obj.get("watertight", False),
                "volume": first_obj.get("volume", 0),
            })

        return {"models": models}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing models: {str(e)}")

@router.get("/models/{filename}")          #return everything about a model
async def get_model_analysis(filename: str):
    try:
        recent_files = get_recent_3dfiles()
        for item in recent_files:
            if item["filename"] == filename:
                file_path = os.path.join(UPLOAD_DIR_3D, filename)
                if not os.path.exists(file_path):
                    raise HTTPException(status_code=404, detail="File not found")

                file_stat = os.stat(file_path)

                return {
                    "filename": filename,
                    "upload_time": datetime.fromtimestamp(file_stat.st_mtime).isoformat(),
                    "size": file_stat.st_size,
                    "mesh_stats": item["mesh_stats"],
                    "ml_class": item["ml_class"],
                    "ai_insights": item["ai_insights"]  
                }
        
        raise HTTPException(status_code=404, detail="Model analysis not found in recent files")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing model: {str(e)}")