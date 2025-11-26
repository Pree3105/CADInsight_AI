from groq import Groq
from dotenv import load_dotenv
import os
import json
load_dotenv()
client=Groq(api_key=os.getenv("GROQ_API_KEY"))

print(os.getenv("GROQ_API_KEY"))


def generate_mesh_insights(mesh_stats, ml_class):
    prompt = f"""
You are an expert CAD/CAM engineer, 3D mesh analyst, and mechanical designer.

Analyze the 3D model strictly using:
- the mesh statistics (numerical features only)
- the predicted shape type from an ML classifier

Do NOT infer geometry details that cannot be derived from the stats.
If some information is missing, say so.

---

### Mesh Statistics
{json.dumps(mesh_stats, indent=2)}

### Predicted Shape Type
{ml_class}

---

### Your Tasks
Produce *precise, engineering-grade insights* in four areas:

1. **summary**
   - Short, technical summary
   - Mention complexity (faces/vertices), watertightness, volume, bounding-box extents
   - Relate findings to the predicted part type

2. **quality_issues**
   - List only real detectable issues, such as:
     - non_manifold_edges
     - degenerate_faces
     - self intersections
     - disconnected components
     - thin walls
     - overhang regions
     - sharp edges
   - Each issue should be concise and factual

3. **recommendations**
   - Clear, actionable steps for repair or optimization
   - Mention specific workflows/tools (MeshLab, Blender, Fusion 360, Materialise, Meshmixer)
   - Include manufacturing prep suggestions if relevant (wall thickness, smoothing, tolerance fixes)

4. **manufacturing_notes**
   - Add notes for:
     - 3D printing
     - CNC machining
     - Injection molding (drafts, uniform walls)
     - Surface-area/volume ratio concerns
   - Only comment on things justified by the numerical data

---

### Output Rules
- **Return ONLY valid JSON**
- No extra text, no explanations outside the JSON
- Use lists where required
- Keep statements concise but engineering accurate
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",   # or llama3-8b for faster responses
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
        response_format={"type": "json_object"},
    )

    raw = response.choices[0].message.content

    try:
        return json.loads(raw)
    except:
        return {
            "summary": raw,
            "quality_issues": [],
            "recommendations": [],
            "manufacturing_notes": []
        }
    
def generate_doc_insights(extracted_data):
    text_preview = extracted_data.get('text', '')[:1500]  # Limit text length
    
    prompt = f"""
You are an expert CAD/CAM engineer analyzing technical documents.

EXTRACTED DOCUMENT DATA:
- Pages: {len(extracted_data.get('pages', []))}
- Assembly: {extracted_data.get('assembly_name', 'Not specified')}
- Material: {extracted_data.get('material', 'Not specified')}
- Dimensions: {extracted_data.get('dimensions', [])}
- Tolerances: {extracted_data.get('tolerances', [])}
- Key Text: {text_preview}

Provide concise engineering analysis in this EXACT JSON format:
{{
  "document_type": "string",
  "key_findings": ["item1", "item2", "item3"],
  "manufacturing_needs": ["process1", "process2"],
  "quality_checks": ["check1", "check2"],
  "recommendations": ["rec1", "rec2"]
}}

Rules:
- Use ONLY arrays of strings, no nested objects
- Keep each item brief (under 10 words)
- Maximum 5 items per array
- Focus on engineering and manufacturing aspects
- If data is missing, note it in recommendations
"""

    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.1,
            max_tokens=500,  # Limit response length
            response_format={"type": "json_object"},
        )

        raw = response.choices[0].message.content
        return json.loads(raw)
        
    except Exception as e:
        print(f"AI insights error: {e}")
        return {
            "document_type": "Analysis failed",
            "key_findings": ["Could not analyze document"],
            "manufacturing_needs": [],
            "quality_checks": [],
            "recommendations": ["Try a different document or check extraction"]
        }