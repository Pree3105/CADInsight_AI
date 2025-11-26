import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import {
  Upload, FileUp, FolderUp, X, CheckCircle,
  AlertCircle, Box, FileText, Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom'; 

export const UploadInterface = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('3d');
  const [uploadQueue, setUploadQueue] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
    e.target.value = ''; // Reset input
  };

  const handleFiles = (files) => {
    const validExtensions = activeTab === '3d' ? ['.stl', '.obj'] : ['.pdf'];
    const maxSize = 50 * 1024 * 1024; // 50MB

    const newFiles = files.map(file => {
      const extension = '.' + file.name.split('.').pop().toLowerCase();
      const isValidExtension = validExtensions.includes(extension);
      const isValidSize = file.size <= maxSize;

      return {
        file,
        name: file.name,
        size: file.size,
        progress: 0,
        status: 'pending',
        error: !isValidExtension ? 'Invalid file type' : !isValidSize ? 'File too large' : null
      };
    });

    setUploadQueue(prev => [...prev, ...newFiles]);
    
    // Auto-upload valid files
    newFiles.forEach(fileItem => {
      if (!fileItem.error) {
        uploadFile(fileItem);
      }
    });
  };

  const uploadFile = async (fileItem) => {
    const formData = new FormData();
    formData.append('file', fileItem.file);

    setUploadQueue(prev => prev.map(item =>
      item.name === fileItem.name ? { ...item, status: 'uploading', progress: 30 } : item
    ));

    try {
      const uploadApi = activeTab === '3d' ? api.upload3D : api.uploadDocument;
      await uploadApi(formData);

      setUploadQueue(prev => prev.map(item =>
        item.name === fileItem.name ? { ...item, status: 'completed', progress: 100 } : item
      ));
      setTimeout(() => {
        navigate(activeTab === '3d' ? '/models' : '/documents');
      }, 1000);
    } catch (error) {
      setUploadQueue(prev => prev.map(item =>
        item.name === fileItem.name ? { ...item, status: 'error', error: error.message } : item
      ));
    }
  };

  const removeFromQueue = (filename) => {
    setUploadQueue(prev => prev.filter(item => item.name !== filename));
  };

  const processAll = () => {
    uploadQueue
      .filter(item => item.status === 'pending' && !item.error)
      .forEach(uploadFile);
  };

  const cancelAll = () => {
    setUploadQueue([]);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'error':
        return <AlertCircle className="text-red-500" size={16} />;
      case 'uploading':
        return <LoadingSpinner size="sm" />;
      default:
        return <Clock className="text-gray-400" size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'uploading': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Files</h1>
        <p className="text-gray-600">Upload 3D models and documents for AI analysis</p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center"
      >
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-1 border-2 border-gray-200">
          <button
            onClick={() => setActiveTab('3d')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === '3d'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Box size={18} />
              3D Models
            </div>
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'documents'
                ? 'bg-green-600 text-white shadow-lg'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText size={18} />
              Documents
            </div>
          </button>
        </div>
      </motion.div>

      {/* Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-4xl mx-auto"
      >
        <div
          className={`relative border-4 border-dashed rounded-3xl p-12 text-center transition-all ${
            dragActive
              ? 'border-blue-400 bg-blue-50/50'
              : 'border-gray-300 bg-white/50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={activeTab === '3d' ? '.stl,.obj' : '.pdf'}
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          
          <div className="space-y-4">
            <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto">
              <Upload className="text-blue-600" size={32} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Drag & drop your files here
              </h3>
              <p className="text-gray-600 mb-4">
                or <span className="text-blue-600 font-medium">browse files</span>
              </p>
              <p className="text-sm text-gray-500">
                Supported: {activeTab === '3d' ? '.stl, .obj' : '.pdf'} (Max 50MB per file)
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Upload Queue */}
      <AnimatePresence>
        {uploadQueue.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FolderUp size={20} />
                  Upload Queue ({uploadQueue.length} files)
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={processAll}
                    disabled={!uploadQueue.some(item => item.status === 'pending' && !item.error)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700"
                  >
                    Process All
                  </button>
                  <button
                    onClick={cancelAll}
                    className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50"
                  >
                    Cancel All
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {uploadQueue.map((fileItem, index) => (
                  <motion.div
                    key={fileItem.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(fileItem.status)}
                        <span className={`font-medium ${getStatusColor(fileItem.status)}`}>
                          {fileItem.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          ({(fileItem.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>

                      {fileItem.error ? (
                        <p className="text-sm text-red-600">{fileItem.error}</p>
                      ) : (
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${fileItem.progress}%` }}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => removeFromQueue(fileItem.name)}
                      className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border-2 border-gray-200 text-center">
          <div className="text-2xl font-bold text-blue-600 mb-1">
            {uploadQueue.filter(item => item.status === 'completed').length}
          </div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border-2 border-gray-200 text-center">
          <div className="text-2xl font-bold text-yellow-600 mb-1">
            {uploadQueue.filter(item => item.status === 'uploading').length}
          </div>
          <div className="text-sm text-gray-600">Processing</div>
        </div>
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border-2 border-gray-200 text-center">
          <div className="text-2xl font-bold text-gray-600 mb-1">
            {uploadQueue.filter(item => item.status === 'pending').length}
          </div>
          <div className="text-sm text-gray-600">Pending</div>
        </div>
      </motion.div>
    </div>
  );
};