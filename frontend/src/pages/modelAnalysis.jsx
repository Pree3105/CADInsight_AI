import { useState } from 'react';
import { motion } from 'framer-motion';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { FileCard } from '../components/UI/FileCard';
import { 
  ArrowLeft, Download, Share, FileText, 
  Box, Ruler, CheckCircle, XCircle, 
  AlertTriangle, Factory, Settings 
} from 'lucide-react';

export const ModelAnalysis = () => {
  const { data: modelsData, loading: modelsLoading } = useApi(api.getModels);
  const [selectedModel, setSelectedModel] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  const handleModelSelect = async (filename) => {
    setLoadingAnalysis(true);
    try {
      const analysis = await api.getModelAnalysis(filename);
      setAnalysisData(analysis);
      setSelectedModel(filename);
    } catch (error) {
      console.error('Error loading analysis:', error);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  if (modelsLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">3D Model Analysis</h1>
            <p className="text-gray-600">Detailed mesh analysis and manufacturing insights</p>
          </div>
        </div>
        <div className="flex gap-2">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="p-2 rounded-lg hover:bg-gray-100">
            <Download size={20} />
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="p-2 rounded-lg hover:bg-gray-100">
            <Share size={20} />
          </motion.button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-4"
        >
          <h3 className="text-lg font-semibold text-gray-900">Available Models</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {modelsData?.models?.map((model, index) => (
              <motion.div
                key={model.filename}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <FileCard
                  file={model}
                  type="3d"
                  onClick={() => handleModelSelect(model.filename)}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Analysis View */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          {loadingAnalysis ? (
            <div className="flex items-center justify-center h-96">
              <LoadingSpinner size="lg" />
            </div>
          ) : analysisData ? (
            <div className="space-y-6">
              {/* Model Header */}
              <div className="bg-white rounded-2xl p-6 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">{analysisData.filename}</h2>
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                    <Box size={16} />
                    <span className="font-medium">{analysisData.ml_class}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">File Size</p>
                    <p className="font-semibold">{(analysisData.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Upload Date</p>
                    <p className="font-semibold">{new Date(analysisData.upload_time).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Watertight</p>
                    <div className="flex items-center gap-1">
                      {analysisData.mesh_stats?.objects?.[0]?.watertight ? (
                        <CheckCircle className="text-green-500" size={16} />
                      ) : (
                        <XCircle className="text-red-500" size={16} />
                      )}
                      <span className="font-semibold">
                        {analysisData.mesh_stats?.objects?.[0]?.watertight ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-500">Shape Type</p>
                    <p className="font-semibold">{analysisData.ml_class}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Mesh Statistics */}
                <div className="bg-white rounded-2xl p-6 border-2 border-gray-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Ruler className="text-blue-600" size={20} />
                    <h3 className="text-lg font-semibold">Mesh Statistics</h3>
                  </div>
                  <div className="space-y-3">
                    {analysisData.mesh_stats?.objects?.[0] && (
                      <>
                        <StatItem label="Vertices" value={analysisData.mesh_stats.objects[0].vertex_count?.toLocaleString()} />
                        <StatItem label="Faces" value={analysisData.mesh_stats.objects[0].face_count?.toLocaleString()} />
                        <StatItem label="Volume" value={`${analysisData.mesh_stats.objects[0].volume?.toFixed(2)} mm³`} />
                        <StatItem label="Surface Area" value={`${analysisData.mesh_stats.objects[0].surface_area?.toFixed(2)} mm²`} />
                        <StatItem 
                          label="Bounding Box" 
                          value={`${analysisData.mesh_stats.objects[0].bounding_box_extents?.join(' × ')} mm`} 
                        />
                      </>
                    )}
                  </div>
                </div>

                {/* AI Insights */}
                <div className="bg-white rounded-2xl p-6 border-2 border-gray-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Factory className="text-green-600" size={20} />
                    <h3 className="text-lg font-semibold">AI Manufacturing Insights</h3>
                  </div>
                  {analysisData.ai_insights && (
                    <div className="space-y-4">
                      <InsightSection 
                        title="Summary" 
                        type="success"
                        content={analysisData.ai_insights.summary}
                      />
                      <InsightSection 
                        title="Quality Issues" 
                        type="warning"
                        content={analysisData.ai_insights.quality_issues}
                      />
                      <InsightSection 
                        title="Recommendations" 
                        type="info"
                        content={analysisData.ai_insights.recommendations}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-96 bg-white/50 rounded-2xl border-2 border-dashed border-gray-300">
              <div className="text-center">
                <Box className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-500 text-lg">Select a model to view analysis</p>
                <p className="text-gray-400">Choose from the available models on the left</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const StatItem = ({ label, value }) => (
  <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
    <span className="text-gray-600">{label}</span>
    <span className="font-semibold text-gray-900">{value}</span>
  </div>
);

const InsightSection = ({ title, type, content }) => {
  const typeStyles = {
    success: 'border-green-200 bg-green-50',
    warning: 'border-yellow-200 bg-yellow-50',
    info: 'border-blue-200 bg-blue-50'
  };

  return (
    <div className={`border-2 rounded-xl p-4 ${typeStyles[type]}`}>
      <h4 className="font-semibold text-gray-900 mb-2">{title}</h4>
      {typeof content === 'object' && !Array.isArray(content) ? (
        <div className="space-y-1 text-sm text-gray-700">
          {Object.entries(content).map(([key, value]) => (
            <div key={key}>
              <span className="font-medium">{key}:</span> {String(value)}
            </div>
          ))}
        </div>
      ) : Array.isArray(content) ? (
         <ul className="space-y-1">
          {content.map((item, index) => (
            <li key={index} className="text-sm text-gray-700">
              • {typeof item === 'object' ? JSON.stringify(item) : String(item)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-700">{String(content)}</p>
      )}
    </div>
  );
};