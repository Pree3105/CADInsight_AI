import trimesh
import numpy as np
import os
from trimesh.creation import box, cylinder, icosphere, cone
from trimesh import transformations
import random


np.random.seed(42)
random.seed(42)

ROOT = "enhanced_meshes"
os.makedirs(ROOT, exist_ok=True)

def add_realistic_noise(mesh, scale=0.005):
    """Add subtle noise to make meshes more realistic"""
    mesh.vertices += np.random.normal(scale=scale, size=mesh.vertices.shape)
    return mesh

def create_complex_shape(base_shape, complexity=1):
    """Create more complex variations of base shapes"""
    mesh = base_shape.copy()
    if complexity >= 1:
        scale_factors = np.random.uniform(0.8, 1.2, 3)
        mesh.vertices *= scale_factors
    
    if complexity >= 2:
        mesh = add_realistic_noise(mesh, 0.003 * complexity)
    
    if complexity >= 3:
        mesh = mesh.subdivide() #for more faces
    
    return mesh

SHAPE_CATEGORIES = {
    'cube': {'count': 20, 'generator': lambda: box(extents=np.random.uniform(10, 50, 3))},
    'cuboid': {'count': 20, 'generator': lambda: box(extents=np.random.uniform(10, 80, 3))},
    'cylinder': {'count': 25, 'generator': lambda: cylinder(
        radius=np.random.uniform(5, 25), 
        height=np.random.uniform(20, 100),
        sections=np.random.choice([24, 32, 48])
    )},
    'sphere': {'count': 20, 'generator': lambda: icosphere(
        subdivisions=np.random.choice([2, 3]),
        radius=np.random.uniform(8, 30)
    )},
    'cone': {'count': 20, 'generator': lambda: cone(
        radius=np.random.uniform(5, 20),
        height=np.random.uniform(15, 60),
        sections=np.random.choice([16, 24, 32])
    )},
    
    'bracket': {'count': 15, 'generator': lambda: create_bracket()},
    'flange': {'count': 15, 'generator': lambda: create_flange()},
    'housing': {'count': 15, 'generator': lambda: create_housing()},
    'mount': {'count': 15, 'generator': lambda: create_mount()},
    
    'i_beam': {'count': 15, 'generator': lambda: create_i_beam()},
    'l_bracket': {'count': 15, 'generator': lambda: create_l_bracket()},
    'u_channel': {'count': 15, 'generator': lambda: create_u_channel()},
    
    'toroid': {'count': 10, 'generator': lambda: create_toroid()},
    'helical': {'count': 10, 'generator': lambda: create_helical()},
    'organic': {'count': 15, 'generator': lambda: create_organic()},
}

def create_bracket():
    base = box(extents=[40, 10, 60])
    arm = box(extents=[10, 40, 60])
    arm.vertices += [30, 0, 0]
    return base.union(arm)

def create_flange():
    base = cylinder(radius=25, height=8, sections=32)
    #Add bolt holes
    for angle in np.linspace(0, 2*np.pi, 6):
        hole = cylinder(radius=2, height=10, sections=16)
        hole_pos = [20 * np.cos(angle), 20 * np.sin(angle), -1]
        hole.vertices += hole_pos
        base = base.difference(hole)
    return base

def create_housing():
    base = box(extents=[60, 40, 30])
    # Add cutout
    cutout = box(extents=[40, 30, 20])
    cutout.vertices += [0, 0, 5]
    base = base.difference(cutout)
    return base

def create_mount():
    base = box(extents=[50, 50, 8])
    # Add mounting holes
    for x in [-15, 15]:
        for y in [-15, 15]:
            hole = cylinder(radius=3, height=10, sections=16)
            hole.vertices += [x, y, -1]
            base = base.difference(hole)
    return base

def create_i_beam():
    web = box(extents=[800, 10, 100])
    # flanges
    top_flange = box(extents=[800, 100, 10])
    top_flange.vertices += [0, 0, 45]
    bottom_flange = box(extents=[800, 100, 10])
    bottom_flange.vertices += [0, 0, -45]
    return web.union(top_flange).union(bottom_flange)

def create_l_bracket():
    vertical = box(extents=[10, 50, 80])
    horizontal = box(extents=[50, 10, 80])
    horizontal.vertices += [20, 0, 0]
    return vertical.union(horizontal)

def create_u_channel():
    base = box(extents=[200, 100, 10])
    left_side = box(extents=[10, 100, 80])
    left_side.vertices += [-95, 0, 35]
    right_side = box(extents=[10, 100, 80])
    right_side.vertices += [95, 0, 35]
    return base.union(left_side).union(right_side)

def create_toroid():
    outer = cylinder(radius=20, height=15, sections=32)
    inner = cylinder(radius=12, height=18, sections=32)
    return outer.difference(inner)

def create_helical():
    base = cylinder(radius=3, height=40, sections=16)
    base.vertices = base.vertices @ transformations.rotation_matrix(np.pi/4, [1,0,0])[:3,:3].T
    return base

def create_organic():
    base = icosphere(subdivisions=3, radius=15)
    # Add multiple noise layers
    for _ in range(3):
        base.vertices += np.random.normal(scale=2, size=base.vertices.shape)
    return base

def save(mesh, name, category):
    folder = os.path.join(ROOT, category)
    os.makedirs(folder, exist_ok=True)
    mesh = add_realistic_noise(mesh, 0.002)
    if mesh.is_watertight and len(mesh.faces) > 0:
        mesh.export(os.path.join(folder, f"{name}.stl"))
        return True
    return False

print("Generating enhanced mesh dataset...")
total_count = 0

for category, config in SHAPE_CATEGORIES.items():
    print(f"Generating {config['count']} {category} models...")
    success_count = 0
    
    for i in range(config['count']):
        try:
            mesh = config['generator']()
            
           
            complexity = random.randint(1, 3)
            mesh = create_complex_shape(mesh, complexity)
            
            if save(mesh, f"{category}_{i:03d}", category):
                success_count += 1
                total_count += 1
                
        except Exception as e:
            print(f"Error generating {category}_{i}: {e}")
            continue
    
    print(f"  → Successfully generated {success_count}/{config['count']} {category} models")

print(f"\n Dataset generation complete!")
print(f"Total models: {total_count}")
print(f"Categories: {list(SHAPE_CATEGORIES.keys())}")