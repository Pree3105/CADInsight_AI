import { motion } from 'framer-motion';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';
import { StatsCard } from '../components/UI/StatsCard';
import { FileCard } from '../components/UI/FileCard';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { Box, FileText, TrendingUp, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';


export const Dashboard = () => {
  const { data: stats, loading: statsLoading } = useApi(api.getDashboardStats);
  const { data: recent, loading: recentLoading } = useApi(api.getRecentUploads);
  const navigate = useNavigate();

  if (statsLoading || recentLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <StatsCard
          title="3D Models"
          value={stats?.total_3d_files || 0}
          icon={Box}
          color="blue"
        />
        <StatsCard
          title="Documents"
          value={stats?.total_documents || 0}
          icon={FileText}
          color="green"
        />
        <StatsCard
          title="Total Files"
          value={(stats?.total_3d_files || 0) + (stats?.total_documents || 0)}
          icon={TrendingUp}
          color="purple"
        />
      </motion.section>

      {/* Recent Uploads */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-6"
      >
        <div className="flex items-center gap-3">
          <TrendingUp className="text-blue-600" size={24} />
          <h2 className="text-2xl font-bold text-gray-900">Recent Uploads</h2>
        </div>

        {recent?.recent_uploads?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.recent_uploads.map((file, index) => (
              <motion.div
                key={file.filename}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <FileCard
                    file={file}
                    type={file.type}
                    onClick={() => {
                      const route = file.type === '3d' ? '/models' : '/documents';
                      console.log(`Navigate to ${route} for ${file.name}`);
                      navigate(route);
                    }}
                  />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white/50 rounded-2xl border-2 border-dashed border-gray-300">
            <AlertTriangle className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-500 text-lg">No recent uploads</p>
            <p className="text-gray-400">Upload some files to get started</p>
          </div>
        )}
      </motion.section>

      {/* AI Insights Summary */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200"
      >
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="text-blue-600" size={24} />
          <h2 className="text-2xl font-bold text-gray-900">AI Insights</h2>
        </div>
        <div className="space-y-2 text-gray-700">
          <p>• Upload 3D models and documents to get AI-powered manufacturing insights</p>
          <p>• Get automatic shape classification and quality analysis</p>
          <p>• Compare multiple files for better decision making</p>
        </div>
      </motion.section>
    </div>
  );
};