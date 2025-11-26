import { useState } from 'react';
import { motion } from 'framer-motion';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { FileCard } from '../components/UI/FileCard';
import { 
  ArrowLeft, Download, Share, FileText, 
  Package, Ruler, CheckCircle, AlertTriangle,
  Factory, Settings, Table 
} from 'lucide-react';

export const DocumentAnalysis = () => {
  const { data: docsData, loading: docsLoading } = useApi(api.getDocuments);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  const handleDocSelect = async (filename) => {
    setLoadingAnalysis(true);
    try {
      const analysis = await api.getDocumentAnalysis(filename);
      setAnalysisData(analysis);
      setSelectedDoc(filename);
    } catch (error) {
      console.error('Error loading analysis:', error);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  if (docsLoading) {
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
            <h1 className="text-2xl font-bold text-gray-900">Document Analysis</h1>
            <p className="text-gray-600">PDF extraction and manufacturing insights</p>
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
        {/* Document List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-4"
        >
          <h3 className="text-lg font-semibold text-gray-900">Available Documents</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {docsData?.documents?.map((doc, index) => (
              <motion.div
                key={doc.filename}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <FileCard
                  file={doc}
                  type="document"
                  onClick={() => handleDocSelect(doc.filename)}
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
              {/* Document Header */}
              <div className="bg-white rounded-2xl p-6 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">{analysisData.filename}</h2>
                  <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full">
                    <FileText size={16} />
                    <span className="font-medium">{analysisData.extracted_data?.document_type || 'Document'}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">File Size</p>
                    <p className="font-semibold">{(analysisData.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Pages</p>
                    <p className="font-semibold">{analysisData.extracted_data?.pages?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Upload Date</p>
                    <p className="font-semibold">{new Date(analysisData.upload_time).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Tables Found</p>
                    <p className="font-semibold">{analysisData.extracted_data?.tables?.length || 0}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Extracted Data */}
                <div className="bg-white rounded-2xl p-6 border-2 border-gray-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="text-blue-600" size={20} />
                    <h3 className="text-lg font-semibold">Extracted Data</h3>
                  </div>
                  <div className="space-y-4">
                    {analysisData.extracted_data?.assembly_name && (
                      <DataItem label="Assembly" value={analysisData.extracted_data.assembly_name} />
                    )}
                    {analysisData.extracted_data?.material && (
                      <DataItem label="Material" value={analysisData.extracted_data.material} />
                    )}
                    {analysisData.extracted_data?.dimensions && analysisData.extracted_data.dimensions.length > 0 && (
                      <DataItem 
                        label="Dimensions" 
                        value={analysisData.extracted_data.dimensions.join(', ')} 
                      />
                    )}
                    {analysisData.extracted_data?.tolerances && analysisData.extracted_data.tolerances.length > 0 && (
                      <DataItem 
                        label="Tolerances" 
                        value={analysisData.extracted_data.tolerances.join(', ')} 
                      />
                    )}
                    {analysisData.extracted_data?.tables && analysisData.extracted_data.tables.length > 0 && (
                      <div className="flex items-center gap-2 text-sm">
                        <Table className="text-gray-400" size={16} />
                        <span className="text-gray-600">{analysisData.extracted_data.tables.length} tables extracted</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Insights */}
                <div className="bg-white rounded-2xl p-6 border-2 border-gray-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Factory className="text-purple-600" size={20} />
                    <h3 className="text-lg font-semibold">AI Document Insights</h3>
                  </div>
                  {analysisData.ai_insights && (
                    <div className="space-y-4">
                      <InsightSection 
                        title="Document Type" 
                        type="success"
                        content={analysisData.ai_insights.document_type}
                      />
                      <InsightSection 
                        title="Key Findings" 
                        type="info"
                        content={analysisData.ai_insights.key_findings}
                      />
                      <InsightSection 
                        title="Manufacturing Needs" 
                        type="warning"
                        content={analysisData.ai_insights.manufacturing_needs}
                      />
                      <InsightSection 
                        title="Quality Checks" 
                        type="success"
                        content={analysisData.ai_insights.quality_checks}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-96 bg-white/50 rounded-2xl border-2 border-dashed border-gray-300">
              <div className="text-center">
                <FileText className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-500 text-lg">Select a document to view analysis</p>
                <p className="text-gray-400">Choose from the available documents on the left</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const DataItem = ({ label, value }) => (
  <div>
    <p className="text-sm text-gray-500 mb-1">{label}</p>
    <p className="font-semibold text-gray-900">{value}</p>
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
      {Array.isArray(content) ? (
        <ul className="space-y-1">
          {content.map((item, index) => (
            <li key={index} className="text-sm text-gray-700">• {item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-700">{content}</p>
      )}
    </div>
  );
};