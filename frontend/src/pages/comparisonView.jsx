import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { 
  Plus, Trash2, Download, Box, FileText,
  CheckCircle, XCircle, AlertTriangle
} from 'lucide-react';

export const ComparisonView = () => {
  const { data: modelsData } = useApi(api.getModels);
  const { data: docsData } = useApi(api.getDocuments);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAddFile = (file, type) => {
    if (selectedFiles.length >= 4) return;
    if (selectedFiles.find(f => f.filename === file.filename)) return;
    
    setSelectedFiles(prev => [...prev, { ...file, type }]);
  };

  const handleRemoveFile = (filename) => {
    setSelectedFiles(prev => prev.filter(f => f.filename !== filename));
  };

  const handleCompare = async () => {
    if (selectedFiles.length < 2) return;
    
    setLoading(true);
    try {
      const filenames = selectedFiles.map(f => f.filename);
      const result = await api.compareFiles(filenames);
      setComparisonData(result);
    } catch (error) {
      console.error('Comparison error:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setSelectedFiles([]);
    setComparisonData(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Model Comparison</h1>
          <p className="text-gray-600">Compare multiple 3D models and documents</p>
        </div>
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearAll}
            className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50"
          >
            Clear All
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCompare}
            disabled={selectedFiles.length < 2 || loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700"
          >
            {loading ? <LoadingSpinner size="sm" /> : 'Compare Files'}
          </motion.button>
        </div>
      </motion.div>

      {/* File Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Available Files */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-6"
        >
          {/* 3D Models */}
          <div className="bg-white rounded-2xl p-4 border-2 border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Box className="text-blue-600" size={18} />
              3D Models
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {modelsData?.models?.map(model => (
                <FileOption
                  key={model.filename}
                  file={model}
                  type="3d"
                  onAdd={() => handleAddFile(model, '3d')}
                  disabled={selectedFiles.length >= 4 || selectedFiles.find(f => f.filename === model.filename)}
                />
              ))}
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-2xl p-4 border-2 border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FileText className="text-green-600" size={18} />
              Documents
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {docsData?.documents?.map(doc => (
                <FileOption
                  key={doc.filename}
                  file={doc}
                  type="document"
                  onAdd={() => handleAddFile(doc, 'document')}
                  disabled={selectedFiles.length >= 4 || selectedFiles.find(f => f.filename === doc.filename)}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Comparison Grid */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3"
        >
          {comparisonData ? (
            <div className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden">
              <div className="grid grid-cols-4 gap-0">
                {comparisonData.comparison.map((file, index) => (
                  <ComparisonColumn key={file.filename} file={file} index={index} />
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white/50 rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
              <Box className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500 text-lg mb-2">Select files to compare</p>
              <p className="text-gray-400">Choose 2-4 files from the left panel</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 rounded-2xl p-4 border-2 border-blue-200"
        >
          <h3 className="font-semibold text-gray-900 mb-3">Selected Files ({selectedFiles.length}/4)</h3>
          <div className="flex flex-wrap gap-2">
            {selectedFiles.map(file => (
              <motion.div
                key={file.filename}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-300"
              >
                {file.type === '3d' ? <Box size={16} /> : <FileText size={16} />}
                <span className="text-sm font-medium">{file.filename}</span>
                <button
                  onClick={() => handleRemoveFile(file.filename)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

const FileOption = ({ file, type, onAdd, disabled }) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.02 }}
    whileTap={{ scale: disabled ? 1 : 0.98 }}
    onClick={onAdd}
    disabled={disabled}
    className="w-full flex items-center gap-2 p-2 rounded-lg text-left hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900 truncate">{file.filename}</p>
      <p className="text-xs text-gray-500">
        {type === '3d' ? `${file.face_count} faces` : `${file.pages} pages`}
      </p>
    </div>
    <Plus size={16} className="text-gray-400" />
  </motion.button>
);

const ComparisonColumn = ({ file, index }) => {
  const getStatusIcon = (condition) => 
    condition ? <CheckCircle className="text-green-500" size={16} /> : <XCircle className="text-red-500" size={16} />;

  return (
    <div className={`p-4 ${index > 0 ? 'border-l border-gray-200' : ''}`}>
      <div className="text-center mb-4">
        <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-2">
          {file.type === '3d' ? <Box size={24} /> : <FileText size={24} />}
        </div>
        <h4 className="font-semibold text-gray-900 text-sm truncate">{file.filename}</h4>
        <p className="text-xs text-gray-500 capitalize">{file.type}</p>
      </div>

      <div className="space-y-3 text-sm">
        {file.type === '3d' && (
          <>
            <div className="text-center">
              <p className="text-gray-500">Shape</p>
              <p className="font-semibold">{file.shape || 'Unknown'}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500">Faces</p>
              <p className="font-semibold">{file.faces?.toLocaleString()}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500">Volume</p>
              <p className="font-semibold">{file.volume ? `${file.volume.toFixed(2)} mm³` : 'N/A'}</p>
            </div>
            <div className="flex items-center justify-center gap-1">
              <span className="text-gray-500">Watertight</span>
              {getStatusIcon(file.watertight)}
            </div>
            {file.issues && file.issues.length > 0 && (
              <div className="text-center">
                <p className="text-gray-500">Issues</p>
                <div className="flex flex-wrap gap-1 justify-center">
                  {file.issues.map((issue, i) => (
                    <span key={i} className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
                      {issue}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {file.type === 'document' && (
          <>
            {file.assembly && (
              <div className="text-center">
                <p className="text-gray-500">Assembly</p>
                <p className="font-semibold truncate">{file.assembly}</p>
              </div>
            )}
            {file.material && (
              <div className="text-center">
                <p className="text-gray-500">Material</p>
                <p className="font-semibold">{file.material}</p>
              </div>
            )}
            {file.dimensions && file.dimensions.length > 0 && (
              <div className="text-center">
                <p className="text-gray-500">Dimensions</p>
                <p className="font-semibold text-xs">{file.dimensions.slice(0, 2).join(', ')}</p>
              </div>
            )}
            <div className="text-center">
              <p className="text-gray-500">Pages</p>
              <p className="font-semibold">{file.pages}</p>
            </div>
            {file.missing_info && file.missing_info.length > 0 && (
              <div className="text-center">
                <p className="text-gray-500">Missing</p>
                <div className="flex flex-wrap gap-1 justify-center">
                  {file.missing_info.map((info, i) => (
                    <span key={i} className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs">
                      {info}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};