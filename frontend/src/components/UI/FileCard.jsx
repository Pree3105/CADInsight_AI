import { motion } from 'framer-motion';
import { File, FileText, Box, Package, Ruler, Factory } from 'lucide-react';

export const FileCard = ({ file, onClick, type = '3d' }) => {
  const getIcon = () => {
    if (type === '3d') return <Box className="text-blue-600" size={20} />;
    return <FileText className="text-green-600" size={20} />;
  };

  const getDetails = () => {
    if (type === '3d') {
      return (
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <Package size={14} />
            <span>Shape: {file.shape_type || 'Single part'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Box size={14} />
            <span>Faces: {file.face_count?.toLocaleString()}</span>
          </div>
          {file.volume && (
            <div className="flex items-center gap-2">
              <Ruler size={14} />
              <span>Volume: {file.volume.toFixed(2)} mm³</span>
            </div>
          )}
        </div>
      );
    } else {
      return (
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <FileText size={14} />
            <span>Type: {file.document_type || 'Document'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Pages: {file.pages}</span>
          </div>
          {file.assembly_name && (
            <div className="flex items-center gap-2">
              <Factory size={14} />
              <span>Assembly: {file.assembly_name}</span>
            </div>
          )}
        </div>
      );
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-2xl p-4 cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-blue-300"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-gray-100 rounded-xl">
          {getIcon()}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 truncate">
            {file.filename}
          </h3>
          {getDetails()}
          <p className="text-xs text-gray-500 mt-2">
            Uploaded: {new Date(file.upload_time).toLocaleDateString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
};