import React, { useState } from 'react';
import { Award, Eye, EyeOff, BookOpen, Settings, Play } from 'lucide-react';

export default function InterviewPrep({ roadmapId, baseUrl, tasks }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Form fields
  const [selectedTask, setSelectedTask] = useState('');
  const [count, setCount] = useState(3);
  const [revealedAnswers, setRevealedAnswers] = useState({});

  const fetchQuestions = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRevealedAnswers({});
    try {
      const res = await fetch(`${baseUrl}/interview-questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roadmap_id: roadmapId,
          task_title: selectedTask || null,
          count: Number(count)
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate interview questions.');
      }
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleReveal = (idx) => {
    setRevealedAnswers({
      ...revealedAnswers,
      [idx]: !revealedAnswers[idx]
    });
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
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Configuration Header */}
      <form onSubmit={fetchQuestions} className="glass-panel" style={{ padding: '24px', display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1, minWidth: '240px' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BookOpen size={14} /> Topic Scope
          </label>
          <select
            className="glass-input"
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            disabled={loading}
          >
            <option value="">General (Full Roadmap Scope)</option>
            {tasks && tasks.map((t, idx) => (
              <option key={idx} value={t.title}>Task 0{idx + 1}: {t.title}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '120px' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Settings size={14} /> Question Count
          </label>
          <select
            className="glass-input"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            disabled={loading}
          >
            <option value="1">1</option>
            <option value="3">3</option>
            <option value="5">5</option>
            <option value="7">7</option>
            <option value="10">10</option>
          </select>
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ height: '46px', whiteSpace: 'nowrap' }}>
          {loading ? (
            <>
              <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />
              Drafting...
            </>
          ) : (
            'Generate Questions'
          )}
        </button>
      </form>

      {/* Loading state */}
      {loading && (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <div className="spinner" />
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '6px' }}>Preparing Mock Interview Questions...</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Designing conceptual and design questions matching your curriculum.</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--danger)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h4 style={{ color: 'var(--danger)', fontWeight: '600', fontSize: '1rem', marginBottom: '4px' }}>Failed to generate questions</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{error}</p>
          </div>
          <button onClick={fetchQuestions} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Retry
          </button>
        </div>
      )}

      {/* Questions list */}
      {questions.length > 0 && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {questions.map((q, idx) => {
            const isRevealed = !!revealedAnswers[idx];
            return (
              <div key={idx} className="glass-panel animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Meta details */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {getDifficultyBadge(q.difficulty)}
                    {q.topics && q.topics.map((t) => (
                      <span key={t} className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{t}</span>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>QUESTION {idx + 1}</span>
                </div>

                {/* Question */}
                <h4 style={{ fontSize: '1.1rem', fontWeight: '500', lineHeight: '1.5' }}>
                  {q.question}
                </h4>

                {/* Reveal section */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '4px' }}>
                  <button
                    onClick={() => toggleReveal(idx)}
                    className="btn-secondary"
                    style={{ fontSize: '0.85rem', padding: '8px 16px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff size={14} /> Hide Answer Guide
                      </>
                    ) : (
                      <>
                        <Eye size={14} /> Reveal Suggested Answer Guide
                      </>
                    )}
                  </button>

                  {isRevealed && (
                    <div className="animate-fade-in" style={{
                      marginTop: '16px',
                      background: 'rgba(16, 185, 129, 0.03)',
                      borderLeft: '3px solid var(--success)',
                      padding: '16px',
                      borderRadius: '0 8px 8px 0',
                      fontSize: '0.95rem',
                      lineHeight: '1.5'
                    }}>
                      <h6 style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--success)', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Suggested Answer Outline
                      </h6>
                      <p style={{ color: 'var(--text-secondary)' }}>
                        {q.suggested_answer_outline}
                      </p>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Empty initial state */}
      {questions.length === 0 && !loading && !error && (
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
            <Award size={30} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Mock Interview Sandbox</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto', fontSize: '0.95rem' }}>
            Challenge your understanding! Generate AI interview questions customized around your learning tasks, and grade yourself using the suggested outline solutions.
          </p>
          <button onClick={fetchQuestions} className="btn-primary" style={{ marginTop: '8px' }}>
            Generate Mock Questions
          </button>
        </div>
      )}

    </div>
  );
}
