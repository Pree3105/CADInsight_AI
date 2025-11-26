from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.upload import router as upload_router
from routes.dashboard import router as dashboard_router
from routes.models import router as models_router
from routes.documents import router as documents_router
from routes.compare import router as compare_router

app = FastAPI(title="CADInsight AI API", version="1.0.0")

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "CADInsight AI API is running", "version": "1.0.0"}

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "message": "All systems operational"}

# Include all routers
app.include_router(upload_router, prefix="/api", tags=["Upload"])
app.include_router(dashboard_router, prefix="/api", tags=["Dashboard"])
app.include_router(models_router, prefix="/api", tags=["3D Models"])
app.include_router(documents_router, prefix="/api", tags=["Documents"])
app.include_router(compare_router, prefix="/api", tags=["Comparison"])