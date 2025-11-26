import { motion } from 'framer-motion';
import { Brain, Upload, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Navbar = ({ onMenuToggle,sidebarOpen }) => {
  const navigate = useNavigate();

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuToggle}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <Menu size={20} className={sidebarOpen ? "text-blue-600" : "text-gray-600"} />
            </button>
            <button
              onClick={onMenuToggle}
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <Brain className="text-blue-600" size={28} />
            <div>
              <h1 className="text-xl font-bold text-gray-900">CADInsight AI</h1>
              <p className="text-sm text-gray-500">Manufacturing Intelligence</p>
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/upload')}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Upload size={18} />
            Upload Files
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
};