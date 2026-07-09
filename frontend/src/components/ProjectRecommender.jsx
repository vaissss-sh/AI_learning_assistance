import React, { useState } from 'react';
import { Lightbulb, Code, Clock, Layers, Award, Terminal, Play } from 'lucide-react';

export default function ProjectRecommender({ roadmapId, baseUrl }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProject = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${baseUrl}/project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roadmap_id: roadmapId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to recommend a project.');
      }
      setProject(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyBadge = (difficulty) => {
    switch (difficulty) {
      case 'Beginner':
        return <span className="badge badge-success">Beginner</span>;
      case 'Advanced':
        return <span className="badge" style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.2)' }}>Advanced</span>;
      case 'Intermediate':
      default:
        return <span className="badge badge-primary">Intermediate</span>;
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {!project && !loading && (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'var(--primary-glow)',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            color: 'var(--primary)'
          }}>
            <Lightbulb size={30} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Reinforce your skills with a Capstone Project</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto', fontSize: '0.95rem' }}>
            We'll analyze your curriculum's goals and skills to recommend a custom hands-on project that perfectly matches your learning path.
          </p>
          <button onClick={fetchProject} className="btn-primary" style={{ marginTop: '8px' }}>
            Recommend Project
          </button>
        </div>
      )}

      {loading && (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <div className="spinner" />
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '6px' }}>Scaffolding Capstone Project...</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Curating features, estimated duration, and tech stack options.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--danger)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h4 style={{ color: 'var(--danger)', fontWeight: '600', fontSize: '1rem', marginBottom: '4px' }}>Error Loading Project</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{error}</p>
          </div>
          <button onClick={fetchProject} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Retry
          </button>
        </div>
      )}

      {project && !loading && (
        <div className="glass-panel animate-fade-in" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.05em' }}>CAPSTONE PROJECT RECOMMENDATION</span>
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{project.title}</h3>
            </div>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
                <Clock size={14} style={{ color: 'var(--primary)' }} />
                <span>{project.estimated_hours} Hours</span>
              </div>
              {getDifficultyBadge(project.difficulty)}
            </div>
          </div>

          {/* Why This Project */}
          <div style={{ background: 'rgba(99, 102, 241, 0.04)', borderLeft: '3px solid var(--primary)', padding: '16px', borderRadius: '0 8px 8px 0' }}>
            <h5 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Why this project?
            </h5>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
              {project.why_this_project}
            </p>
          </div>

          {/* Tech Stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Code size={18} style={{ color: 'var(--primary)' }} /> Tech Stack Configuration
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {project.tech_stack.map((tech) => (
                <span key={tech} className="badge badge-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Core Features */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={18} style={{ color: 'var(--primary)' }} /> Required Features & Specifications
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {project.features.map((feature, idx) => (
                <div key={idx} className="glass-panel" style={{ padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: '12px', background: 'rgba(255,255,255,0.01)' }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: 'var(--primary-glow)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <span style={{ fontSize: '0.9rem', lineHeight: '1.4', color: 'var(--text-secondary)' }}>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Refresh Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '8px' }}>
            <button onClick={fetchProject} className="btn-secondary" style={{ fontSize: '0.9rem' }}>
              Recommend Another Project
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
