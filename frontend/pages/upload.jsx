import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload as UploadIcon, 
  File, 
  Cube, 
  X, 
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

const Upload = () => {
  const [uploadQueue, setUploadQueue] = useState([]);
  const [activeTab, setActiveTab] = useState('3d');

  const onDrop = useCallback((acceptedFiles) => {
    const newFiles = acceptedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      progress: 0,
      status: 'uploading',
      type: activeTab
    }));

    setUploadQueue(prev => [...prev, ...newFiles]);

    // Simulate upload progress
    newFiles.forEach((fileObj, index) => {
      simulateUpload(fileObj.id);
    });
  }, [activeTab]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: activeTab === '3d' 
      ? { 'model/stl': ['.stl'], 'model/obj': ['.obj'] }
      : { 'application/pdf': ['.pdf'] },
    multiple: true
  });

  const simulateUpload = (fileId) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        setUploadQueue(prev => prev.map(item => 
          item.id === fileId 
            ? { ...item, progress: 100, status: 'analyzing' }
            : item
        ));

        // Simulate analysis completion
        setTimeout(() => {
          setUploadQueue(prev => prev.map(item => 
            item.id === fileId 
              ? { ...item, status: 'completed' }
              : item
          ));
        }, 2000);
      } else {
        setUploadQueue(prev => prev.map(item => 
          item.id === fileId 
            ? { ...item, progress: Math.min(progress, 90) }
            : item
        ));
      }
    }, 200);
  };

  const removeFromQueue = (fileId) => {
    setUploadQueue(prev => prev.filter(item => item.id !== fileId));
  };

  const processAll = () => {
    // Implement batch processing
    console.log('Processing all files');
  };

  const cancelAll = () => {
    setUploadQueue([]);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'analyzing':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'uploading':
        return <Clock className="w-4 h-4 text-amber-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-emerald-700 bg-emerald-100';
      case 'analyzing':
        return 'text-blue-700 bg-blue-100';
      case 'uploading':
        return 'text-amber-700 bg-amber-100';
      default:
        return 'text-slate-700 bg-slate-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Upload Files</h1>
        <p className="text-lg text-slate-600">
          Analyze 3D models and engineering documents with AI-powered insights
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex space-x-1 p-1 bg-slate-100 rounded-2xl w-fit mx-auto"
      >
        {['3d', 'documents'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
              activeTab === tab
                ? 'bg-white text-slate-800 shadow-lg'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <div className="flex items-center space-x-2">
              {tab === '3d' ? <Cube className="w-4 h-4" /> : <File className="w-4 h-4" />}
              <span>{tab === '3d' ? '3D Models' : 'Documents'}</span>
            </div>
          </button>
        ))}
      </motion.div>

      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        {...getRootProps()}
        className={`border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-300 ${
          isDragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-slate-300 bg-white hover:border-primary-400 hover:bg-primary-25'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <UploadIcon className="w-8 h-8 text-white" />
          </div>
          
          <h3 className="text-xl font-semibold text-slate-800 mb-2">
            {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
          </h3>
          
          <p className="text-slate-600 mb-4">
            or <span className="text-primary-600 font-medium">browse files</span> from your computer
          </p>
          
          <div className="text-sm text-slate-500 space-y-1">
            <p>
              {activeTab === '3d' 
                ? 'Supported formats: .stl, .obj'
                : 'Supported format: .pdf'
              }
            </p>
            <p>Maximum file size: 50MB</p>
          </div>
        </div>
      </motion.div>

      {/* Upload Queue */}
      {uploadQueue.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">
                Upload Queue ({uploadQueue.length} files)
              </h3>
              <div className="flex space-x-3">
                <button
                  onClick={cancelAll}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
                >
                  Cancel All
                </button>
                <button
                  onClick={processAll}
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                >
                  Process All
                </button>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-200">
            <AnimatePresence>
              {uploadQueue.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        item.type === '3d' 
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-emerald-100 text-emerald-600'
                      }`}>
                        {item.type === '3d' ? <Cube className="w-6 h-6" /> : <File className="w-6 h-6" />}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 truncate">
                          {item.file.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6">
                      {/* Progress Bar */}
                      <div className="w-32">
                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.progress}%` }}
                            className={`h-full rounded-full ${
                              item.status === 'completed' 
                                ? 'bg-emerald-500'
                                : item.status === 'analyzing'
                                ? 'bg-blue-500'
                                : 'bg-amber-500'
                            }`}
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1 text-center">
                          {Math.round(item.progress)}%
                        </p>
                      </div>

                      {/* Status */}
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(item.status)}
                          <span className="capitalize">{item.status}</span>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromQueue(item.id)}
                        className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Upload;