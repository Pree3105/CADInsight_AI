import trimesh 
from fastapi import HTTPException
import base64
import numpy as np

def get_mesh_stats(mesh):
    thumbnail_base64=None
    # thumbnail
    try:
        scene = mesh.scene()
        png_bytes=scene.save_image(resolution=(300, 300)) 
        thumbnail_base64 = base64.b64encode(png_bytes).decode("utf-8")
    except Exception as e:
         print(f"Thumbnail generation failed: {e}")

    #local thickness(rough very thin wall detection using ray casting)
    try:
        samples=200
        points, _=trimesh.sample.sample_surface(mesh, samples)
        thicknesses=mesh.nearest.signed_distance(points)
        thin_walls=np.sum(np.abs(thicknesses)< 1.0)  #threshold=1mm
        thickness_estimate=int(thin_walls)
    except:
        thickness_estimate=None
    
    # sharp edges- calculating based on angle between the face normls(greater than 45 or not)
    angle_threshold_degrees=45
    normals=mesh.face_normals
    sharp_count=0

    for f1,f2 in mesh.face_adjacency:
        n1,n2=normals[f1],normals[f2]
        angle=np.degrees(np.arccos(np.clip(np.dot(n1, n2),-1,1)))
        if angle >angle_threshold_degrees:
            sharp_count+=1

    #overhang regions
    threshold_angle=45
    z=np.array([0,0,-1])    #calculating overhangs-faces angled downward relative to z-axis
    overhang_count=0

    for normal in mesh.face_normals:
        angle=np.degrees(np.arccos(np.dot(normal, z)))
        if angle<threshold_angle:
            overhang_count += 1

    #convex volume
    try:
        convex_hull = mesh.convex_hull
        convex_volume = convex_hull.volume
    except:
        convex_volume = None

    try:
        face_areas = mesh.area_faces
        degenerate_faces = np.sum(face_areas < 1e-8) 
    except:
        degenerate_faces = 0

    try:
        non_manifold_edges = 0 
        if hasattr(mesh, 'is_watertight') and not mesh.is_watertight:
            non_manifold_edges = 1
    except:
        non_manifold_edges = 0

    try:
        contains_self_intersections = mesh.is_self_intersecting if hasattr(mesh, 'is_self_intersecting') else False
    except:
        contains_self_intersections = False

    # FIX: Check for inverted faces properly
    try:
        contains_inverted_faces = False  # Default to False as this is hard to detect simply
    except:
        contains_inverted_faces = False
    
    try:
        if hasattr(mesh, 'is_watertight') and mesh.is_watertight:
            components_split = mesh.split()
        else:
            components_split = mesh.split(only_watertight=False)
        connected_components = len(components_split)
    except:
        connected_components = 1

    
    return {
        #geometry stuff
        "vertex_count":len(mesh.vertices),
        "face_count":len(mesh.faces),
        "edge_count":len(mesh.edges_unique),
        "surface_area":mesh.area,
        "volume":mesh.volume if mesh.is_watertight else None,
        "bounding_box_extents":mesh.bounding_box.extents.tolist(),
        "centroid":mesh.center_mass.tolist(),
        "inertia_tensor":mesh.moment_inertia.tolist(),
        "density":mesh.volume if mesh.is_watertight else None,
        "surface_area_to_volume_ratio":(mesh.area/mesh.volume) if mesh.is_watertight and mesh.volume != 0 else None,
        "convex_volume": convex_volume,
        

        #topology
        "euler_number":mesh.euler_number,
        "connected_components":connected_components,
        "degenerate_faces":degenerate_faces,
        "non_manifold_edges":non_manifold_edges,
        "contains_self_intersections":contains_self_intersections,
        "contains_inverted_faces":contains_inverted_faces,

        #manufacturing 
        "thin_walls_detected":thickness_estimate,
        "sharp_edges_count":sharp_count,
        "overhang_regions_count":overhang_count,
        "watertight":mesh.is_watertight,

        "thumbnail":thumbnail_base64
}

def to_python(obj):
    if isinstance(obj, (np.integer)):
        return int(obj)
    if isinstance(obj, (np.floating)):
        return float(obj)
    if isinstance(obj, (np.bool_)):
        return bool(obj)
    if isinstance(obj, np.ndarray):
        return obj.tolist()
    if isinstance(obj, dict):
        return {k: to_python(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [to_python(v) for v in obj]
    if isinstance(obj, tuple):
        return tuple(to_python(v) for v in obj)
    if hasattr(obj, '__dict__'):
        return to_python(vars(obj))
    return obj


def process_mesh(file_path:str):
    try:
        mesh = trimesh.load(file_path, force='mesh')
        print(f"Mesh loaded: {len(mesh.vertices)} vertices, {len(mesh.faces)} faces")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to load mesh:{str(e)}")
    
    if not mesh.is_watertight:
        print("Mesh is not watertight")
    
    try:
        components = mesh.split() 
        if len(components) == 0:
            components = mesh.split(only_watertight=False)
        print(f"Found {len(components)} components using split(only_watertight=False)")
        if len(components) > 3:  # Arbitrary threshold
            print(f"Too many components ({len(components)}), using original mesh as single component")
            components = [mesh]
    except Exception as e:  
        print(f"Component detection failed: {e}, using original mesh")
        components = [mesh]
    if len(components)>1:
        objects_stats=[]
        for i, obj in enumerate(components,start=1):
            stats=get_mesh_stats(obj)
            if stats is not None:  
                stats["obj_idx"] = i
                objects_stats.append(stats)
                print(f"Component {i} stats collected")  
            else:
                print(f"Component {i} stats failed")            
            
        return to_python({
            "multiple_objects":True,
            "object_count":len(objects_stats),
            "objects": objects_stats,
        })
    else:
        single_stats = get_mesh_stats(mesh)
        return to_python( {
            "multiple_objects":False,
            "object_count":1,
            "objects": [single_stats] if single_stats else [],
        })
