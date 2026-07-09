import React, { useState } from 'react';
import { Compass, BookOpen, Lightbulb, HelpCircle, MessageSquare, RefreshCw } from 'lucide-react';
import RoadmapForm from './components/RoadmapForm';
import RoadmapTimeline from './components/RoadmapTimeline';
import ProjectRecommender from './components/ProjectRecommender';
import InterviewPrep from './components/InterviewPrep';
import ChatAssistant from './components/ChatAssistant';

const BASE_URL = 'http://127.0.0.1:8000';

export default function App() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('roadmap');

  const handleGenerateRoadmap = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_URL}/roadmap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate learning roadmap.');
      }
      
      setRoadmap(data);
      setActiveTab('roadmap');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setRoadmap(null);
    setError(null);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Dynamic Background Blurs */}
      <div className="bg-gradient-shapes">
        <div className="shape-1" />
        <div className="shape-2" />
      </div>

      {/* Top Navbar */}
      <header style={{
        padding: '20px 40px',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(8px)',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        background: 'rgba(8, 11, 17, 0.6)'
      }}>
        <div style={{ maxStyle: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={handleReset}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--primary) 0%, #4f46e5 100%)',
              display: 'flex',
              alignItems: 'center',
              justify: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)'
            }}>
              <Compass size={20} />
            </div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #ffffff 0%, #d1d5db 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              AI Learning Assistant
            </h1>
          </div>

          {roadmap && (
            <button onClick={handleReset} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <RefreshCw size={14} /> New Path
            </button>
          )}

        </div>
      </header>

      {/* Main Container */}
      <main style={{ flexGrow: 1, width: '100%', maxWidth: '1000px', margin: '0 auto', padding: '40px 20px' }}>
        
        {!roadmap ? (
          <div style={{ maxWidth: '640px', margin: '0 auto' }}>
            
            {/* Catch errors */}
            {error && (
              <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--danger)', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ color: 'var(--danger)', fontWeight: '600', fontSize: '1rem', marginBottom: '4px' }}>Curriculum Error</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{error}</p>
                </div>
                <button onClick={() => setError(null)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>Dismiss</button>
              </div>
            )}

            {/* Config Form */}
            <RoadmapForm onSubmit={handleGenerateRoadmap} loading={loading} />

          </div>
        ) : (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* View Tabs */}
            <nav style={{
              display: 'flex',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '6px',
              gap: '6px',
              overflowX: 'auto'
            }}>
              <button
                className={`btn-secondary ${activeTab === 'roadmap' ? 'btn-primary' : ''}`}
                style={{ flexGrow: 1, padding: '10px 16px', fontSize: '0.9rem', border: 'none', boxShadow: 'none' }}
                onClick={() => setActiveTab('roadmap')}
              >
                <BookOpen size={16} /> Learning Path
              </button>
              
              <button
                className={`btn-secondary ${activeTab === 'project' ? 'btn-primary' : ''}`}
                style={{ flexGrow: 1, padding: '10px 16px', fontSize: '0.9rem', border: 'none', boxShadow: 'none' }}
                onClick={() => setActiveTab('project')}
              >
                <Lightbulb size={16} /> Recommended Project
              </button>

              <button
                className={`btn-secondary ${activeTab === 'interview' ? 'btn-primary' : ''}`}
                style={{ flexGrow: 1, padding: '10px 16px', fontSize: '0.9rem', border: 'none', boxShadow: 'none' }}
                onClick={() => setActiveTab('interview')}
              >
                <HelpCircle size={16} /> Interview Sandbox
              </button>

              <button
                className={`btn-secondary ${activeTab === 'chat' ? 'btn-primary' : ''}`}
                style={{ flexGrow: 1, padding: '10px 16px', fontSize: '0.9rem', border: 'none', boxShadow: 'none' }}
                onClick={() => setActiveTab('chat')}
              >
                <MessageSquare size={16} /> AI Assistant Chat
              </button>
            </nav>

            {/* Display active tab */}
            <div style={{ minHeight: '400px' }}>
              {activeTab === 'roadmap' && <RoadmapTimeline roadmap={roadmap} />}
              {activeTab === 'project' && <ProjectRecommender roadmapId={roadmap.roadmap_id} baseUrl={BASE_URL} />}
              {activeTab === 'interview' && <InterviewPrep roadmapId={roadmap.roadmap_id} baseUrl={BASE_URL} tasks={roadmap.tasks} />}
              {activeTab === 'chat' && <ChatAssistant roadmapId={roadmap.roadmap_id} baseUrl={BASE_URL} />}
            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer style={{
        padding: '24px 40px',
        textAlign: 'center',
        borderTop: '1px solid var(--border-color)',
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        © 2026 AI Learning Assistant. Grounded Curriculum.
      </footer>

    </div>
  );
}
