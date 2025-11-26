import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation,useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from './components/Layout/Navbar';
import { Sidebar } from './components/Layout/Sidebar';
import { Dashboard } from './pages/dashboard';
import { ModelAnalysis } from './pages/modelAnalysis';
import { DocumentAnalysis } from './pages/documentAnalysis';
import { ComparisonView } from './pages/comparisonView';
import { UploadInterface } from './pages/uploadInterface';

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigate = (path) => {
    setSidebarOpen(false);
    console.log('Navigate to:', path);
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentPath={location.pathname}
        onNavigate={handleNavigate}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/models" element={<ModelAnalysis />} />
            <Route path="/documents" element={<DocumentAnalysis />} />
            <Route path="/compare" element={<ComparisonView />} />
            <Route path="/upload" element={<UploadInterface />} />
            {/* <Route path="/analytics" element={<Analytics />} /> */}
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;