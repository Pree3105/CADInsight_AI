from fastapi import UploadFile,APIRouter, HTTPException
import os
from services.mesh_processor import process_mesh, to_python
from services.doc_extractor import extract_from_pdf
from services.ai_suggestions import generate_mesh_insights,generate_doc_insights
router=APIRouter()
import joblib
from collections import deque

try:
    model = joblib.load("ml/enhanced_shape_classifier.joblib")
    le = joblib.load("ml/enhanced_label_encoder.joblib") 
    scaler = joblib.load("ml/enhanced_feature_scaler.joblib")
    feature_columns = joblib.load("ml/feature_columns.joblib")
except Exception as e:
    print(f"Warning: Could not load models: {e}")
    model = None
    scaler = None
    le = None

recent_3dfiles=deque(maxlen=5)
recent_docs=deque(maxlen=5)

UPLOAD_DIR1="uploads/3d"
@router.post("/upload3d")
async def create_upload_3dfile(file: UploadFile):
    extension=os.path.splitext(file.filename)[1].lower()
    if extension!='.stl' and extension!='.obj':
        raise HTTPException(status_code=400, detail="Invalid file type")
    
    file_path=os.path.join(UPLOAD_DIR1, file.filename)
    content=await file.read()
    with open(file_path,"wb") as f:
        f.write(content)

    mesh_stats=process_mesh(file_path)

    is_multi = mesh_stats.get("multiple_objects") == True

    if is_multi:
        objects_list = mesh_stats.get("objects", [])
        if not objects_list:
            raise HTTPException(status_code=500, detail="Mesh processing error: objects list is empty.")
        first_obj = objects_list[0]
        source = first_obj
    else:
        objects_list = mesh_stats.get("objects", [])
        if objects_list:
            source = objects_list[0]
        else:
            source = mesh_stats
    surface_area = source.get("surface_area", 0)
    volume = source.get("volume") or 0
    num_faces = source.get("face_count", 0)
    num_edges = source.get("edge_count", 0)
    num_vertices = source.get("vertex_count", 0)
    watertight = int(source.get("watertight", False))
    euler_number = source.get("euler_number", 0)

    bbox = source.get("bounding_box_extents", [1, 1, 1]) 
    length, width, height = bbox[0], bbox[1], bbox[2]
    bbox_volume = length * width * height
    bbox_area = 2 * (length*width + length*height + width*height)
    convex_volume = source.get("convex_volume", 0)

    # Aspect ratios
    sorted_dims = sorted([length, width, height])
    aspect_ratio_max = sorted_dims[2] / sorted_dims[0] if sorted_dims[0] > 0 else 1
    aspect_ratio_mid = sorted_dims[2] / sorted_dims[1] if sorted_dims[1] > 0 else 1
    compactness = volume / bbox_volume if bbox_volume > 0 and volume > 0 else 0

    # Shape descriptors
    sphericity = (3.14159 ** (1/3) * (6 * volume) ** (2/3)) / surface_area if surface_area > 0 and volume > 0 else 0
    sa_vol_ratio = surface_area / volume if volume > 0 else 0
    convexity_ratio = volume / convex_volume if convex_volume > 0 and volume > 0 else 0
    X = [
        surface_area, volume, num_faces, num_edges, num_vertices,
        bbox_volume, bbox_area, convex_volume, watertight, euler_number,
        aspect_ratio_max, aspect_ratio_mid, compactness, sa_vol_ratio,
        convexity_ratio
    ]
    if model is not None and scaler is not None and le is not None:
        try:
            X_scaled = scaler.transform([X])
            ml_class_numeric = model.predict(X_scaled)[0]
            if hasattr(model, 'decision_function'):
                decision_scores = model.decision_function(X_scaled)[0]
                print("Decision scores:", dict(zip(le.classes_, decision_scores)))
            shape_name = le.inverse_transform([ml_class_numeric])[0]
            print(f"Predicted shape: {shape_name}")
        except Exception as e:
            print(f"Prediction failed: {e}")
            shape_name = "unknown"
    else:
        shape_name = "unknown"
    
    insights = generate_mesh_insights(mesh_stats, shape_name) 
    file_data={"filename": file.filename,"mesh_stats":mesh_stats,"ml_class":shape_name, "ai_insights":insights}
    recent_3dfiles.append(file_data)
    return to_python({ "3d file saved": file.filename, "mesh_stats":mesh_stats,"ml_class":shape_name, "ai_insights":insights})

UPLOAD_DIR2="uploads/docs"
@router.post("/uploaddocs")
async def create_upload_doc(file: UploadFile):
    extension=os.path.splitext(file.filename)[1].lower()
    if extension!=".pdf":
        raise HTTPException(status_code=400, detail="Only pdf files allowed")
    
    file_path=os.path.join(UPLOAD_DIR2,file.filename)
    content=await file.read()
    with open(file_path,"wb") as f:
        f.write(content)
    extracted=extract_from_pdf(file_path)
    doc_insights = generate_doc_insights(extracted)
    doc_data={"filename":file.filename, "extracted_data":extracted, "ai_insights": doc_insights}
    recent_docs.append(doc_data)
    return {"pdf saved":file.filename, "extracted_data":extracted, "ai_insights": doc_insights}

def get_recent_3dfiles():
    return list(recent_3dfiles)

def get_recent_docs():
    return list(recent_docs)



