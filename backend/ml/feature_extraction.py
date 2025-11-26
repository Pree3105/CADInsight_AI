import trimesh
import pandas as pd
import os
import numpy as np
from scipy import stats

def extract_advanced_features(path):
    try:
        mesh = trimesh.load(path, force='mesh')
    except Exception as e:
        print(f"Error loading {path}: {e}")
        return None

    features = {
        'filename': os.path.basename(path),
    }
    
    bbox_extents = mesh.bounding_box.extents
    length, width, height = bbox_extents
    
    features.update({
        'surface_area': mesh.area,
        'volume': mesh.volume if mesh.is_volume else 0,
        'num_faces': len(mesh.faces),
        'num_edges': len(mesh.edges),
        'num_vertices': len(mesh.vertices),
        'bbox_volume': mesh.bounding_box.volume,
        'bbox_area': mesh.bounding_box.area,
        'convex_volume': mesh.convex_hull.volume,
        'watertight': int(mesh.is_watertight),
        'euler_number': mesh.euler_number,
    })
    
    #aspect ratios n proportions
    sorted_dims = sorted([length, width, height])
    features.update({
        'aspect_ratio_max': sorted_dims[2] / sorted_dims[0] if sorted_dims[0] > 0 else 1,
        'aspect_ratio_mid': sorted_dims[2] / sorted_dims[1] if sorted_dims[1] > 0 else 1,
        'compactness': features['volume'] / features['bbox_volume'] if features['bbox_volume'] > 0 and features['volume'] > 0 else 0,
    })
    
    # Shape descriptors
    if features['volume'] > 0 and features['surface_area'] > 0:
        features['sphericity'] = (np.pi ** (1/3) * (6 * features['volume']) ** (2/3)) / features['surface_area']
        features['sa_vol_ratio'] = features['surface_area'] / features['volume']
    else:
        features['sphericity'] = 0
        features['sa_vol_ratio'] = 0
    
    # Convexity
    if features['volume'] > 0 and features['convex_volume'] > 0:
        features['convexity_ratio'] = features['volume'] / features['convex_volume']
    else:
        features['convexity_ratio'] = 0
    
    # Face statistics
    try:
        face_areas = mesh.area_faces
        face_normals = mesh.face_normals
        
        features.update({
            'face_area_mean': np.mean(face_areas),
            'face_area_std': np.std(face_areas),
            'face_area_skew': stats.skew(face_areas) if len(face_areas) > 1 else 0,
            'degenerate_faces': np.sum(face_areas < 1e-8),
        })
        
        # Normal distribution features
        if len(face_normals) > 1:
            normal_magnitudes = np.linalg.norm(face_normals, axis=1)
            features['normal_std'] = np.std(normal_magnitudes)
        else:
            features['normal_std'] = 0
            
    except Exception as e:
        print(f"Face stats error for {path}: {e}")
        features.update({
            'face_area_mean': 0, 'face_area_std': 0, 'face_area_skew': 0,
            'degenerate_faces': 0, 'normal_std': 0
        })
    
    # Curvature approximation
    try:
        # Use face adjacency angles as curvature proxy
        if hasattr(mesh, 'face_adjacency_angles'):
            angles = mesh.face_adjacency_angles
            features['curvature_mean'] = np.mean(angles)
            features['curvature_std'] = np.std(angles)
        else:
            features['curvature_mean'] = 0
            features['curvature_std'] = 0
    except:
        features['curvature_mean'] = 0
        features['curvature_std'] = 0
    
    # Symmetry features (simplified)
    features['symmetry_x'] = abs(length - width) / max(length, width) if max(length, width) > 0 else 1
    features['symmetry_y'] = abs(width - height) / max(width, height) if max(width, height) > 0 else 1
    
    # Complexity metrics
    features['face_density'] = features['num_faces'] / features['bbox_volume'] if features['bbox_volume'] > 0 else 0
    features['vertex_density'] = features['num_vertices'] / features['bbox_volume'] if features['bbox_volume'] > 0 else 0
    
    return features

#extracting features
print("Extracting advanced features...")
rows = []
root = r"ml/enhanced_meshes"

for category in os.listdir(root):
    category_path = os.path.join(root, category)
    if os.path.isdir(category_path):
        print(f"Processing {category}...")
        
        for filename in os.listdir(category_path):
            if filename.endswith('.stl'):
                filepath = os.path.join(category_path, filename)
                features = extract_advanced_features(filepath)
                
                if features is not None:
                    features['label'] = category
                    rows.append(features)
                    print(f"  ✓ {filename}")

df = pd.DataFrame(rows)
df = df.fillna(0)
df = df.replace([np.inf, -np.inf], 0)

print(f"Feature extraction done")
print(f"Dataset shape: {df.shape}")
print(f"Classes: {df['label'].value_counts().to_dict()}")

df.to_csv("enhanced_features.csv", index=False)
print("Saved to enhanced_features.csv")