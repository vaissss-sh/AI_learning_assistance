import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Play, BookOpen, FileText, Compass, ExternalLink, HelpCircle } from 'lucide-react';

export default function RoadmapTimeline({ roadmap }) {
  const [expandedTasks, setExpandedTasks] = useState(roadmap.tasks.map((_, i) => i === 0)); // Expand first task by default
  const [completedSubtasks, setCompletedSubtasks] = useState({});

  const toggleExpand = (index) => {
    if (expandedTasks.includes(index)) {
      setExpandedTasks(expandedTasks.filter((i) => i !== index));
    } else {
      setExpandedTasks([...expandedTasks, index]);
    }
  };

  const toggleSubtask = (taskId, subtaskIdx) => {
    const key = `${taskId}-${subtaskIdx}`;
    setCompletedSubtasks({
      ...completedSubtasks,
      [key]: !completedSubtasks[key]
    });
  };

  const getResourceIcon = (type) => {
    switch (type) {
      case 'video':
        return <Play size={14} style={{ color: 'var(--primary)' }} />;
      case 'book':
      case 'course':
        return <BookOpen size={14} style={{ color: 'var(--success)' }} />;
      case 'documentation':
      case 'article':
      case 'tutorial':
      default:
        return <FileText size={14} style={{ color: 'var(--warning)' }} />;
    }
  };

  // Calculate task completion percentage
  const getTaskCompletion = (taskIdx, task) => {
    if (!task.subtasks || task.subtasks.length === 0) return 0;
    const completedCount = task.subtasks.filter((_, subIdx) => completedSubtasks[`${taskIdx}-${subIdx}`]).length;
    return Math.round((completedCount / task.subtasks.length) * 100);
  };

  const totalTasks = roadmap.tasks.length;
  const totalSubtasks = roadmap.tasks.reduce((sum, t) => sum + (t.subtasks?.length || 0), 0);
  const totalCompleted = Object.values(completedSubtasks).filter(Boolean).length;
  const overallCompletion = totalSubtasks > 0 ? Math.round((totalCompleted / totalSubtasks) * 100) : 0;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Overview Stats Panel */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '4px' }}>{roadmap.goal_title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Estimated commitment: <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{roadmap.estimated_hours} hours</span>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Overall Progress</span>
            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--success)' }}>{overallCompletion}%</span>
          </div>
          <div style={{ width: '120px', height: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${overallCompletion}%`, height: '100%', background: 'var(--success)', transition: 'width 0.4s ease' }} />
          </div>
        </div>

        <div style={{ width: '100%', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Skills Covered:</span>
          {roadmap.skills.map((skill) => (
            <span key={skill} className="badge badge-primary">{skill}</span>
          ))}
        </div>
      </div>

      {/* Vertical Timeline */}
      <div style={{ position: 'relative', paddingLeft: '24px' }}>
        
        {/* Connector vertical line */}
        <div style={{
          position: 'absolute',
          top: '24px',
          bottom: '24px',
          left: '7px',
          width: '2px',
          background: 'linear-gradient(180deg, var(--primary) 0%, rgba(99, 102, 241, 0.1) 100%)',
          zIndex: 0
        }} />

        {roadmap.tasks.map((task, idx) => {
          const isExpanded = expandedTasks.includes(idx);
          const completion = getTaskCompletion(idx, task);
          const isFullyCompleted = completion === 100 && task.subtasks.length > 0;

          return (
            <div key={idx} style={{ position: 'relative', marginBottom: '24px', zIndex: 1 }}>
              
              {/* Timeline dot */}
              <div style={{
                position: 'absolute',
                left: '-24px',
                top: '20px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: isFullyCompleted ? 'var(--success)' : 'var(--bg-color)',
                border: `3px solid ${isFullyCompleted ? 'var(--success)' : 'var(--primary)'}`,
                boxShadow: isFullyCompleted ? '0 0 10px rgba(16, 185, 129, 0.5)' : 'none',
                transition: 'all 0.3s ease'
              }} />

              {/* Task card */}
              <div className="glass-panel" style={{ padding: '20px', borderLeft: isFullyCompleted ? '4px solid var(--success)' : '1px solid var(--border-color)' }}>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => toggleExpand(idx)}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>TASK 0{idx + 1}</span>
                      <span className="badge badge-primary">{task.estimated_hours} hrs</span>
                      {completion > 0 && (
                        <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>{completion}% done</span>
                      )}
                    </div>
                    <h4 style={{ fontSize: '1.15rem', fontWeight: '600', color: isFullyCompleted ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                      {task.title}
                    </h4>
                  </div>
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>

                {isExpanded && (
                  <div className="animate-fade-in" style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                    
                    {/* Subtasks checklist */}
                    {task.subtasks && task.subtasks.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h5 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600' }}>SUBTASKS</h5>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {task.subtasks.map((sub, subIdx) => {
                            const isChecked = !!completedSubtasks[`${idx}-${subIdx}`];
                            return (
                              <label
                                key={subIdx}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '12px',
                                  fontSize: '0.95rem',
                                  cursor: 'pointer',
                                  color: isChecked ? 'var(--text-muted)' : 'var(--text-primary)',
                                  textDecoration: isChecked ? 'line-through' : 'none',
                                  transition: 'color 0.2s ease'
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleSubtask(idx, subIdx)}
                                  style={{
                                    width: '18px',
                                    height: '18px',
                                    borderRadius: '4px',
                                    border: '1px solid var(--border-color)',
                                    cursor: 'pointer',
                                    accentColor: 'var(--success)'
                                  }}
                                />
                                {sub.title}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Resources */}
                    {task.resources && task.resources.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h5 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600' }}>RECOMMENDED RESOURCES</h5>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                          {task.resources.map((res, resIdx) => (
                            <a
                              key={resIdx}
                              href={res.url}
                              target="_blank"
                              rel="noreferrer"
                              className="glass-panel"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px',
                                textDecoration: 'none',
                                color: 'var(--text-primary)',
                                fontSize: '0.85rem',
                                transition: 'all 0.2s ease'
                              }}
                            >
                              <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '8px',
                                background: 'rgba(255, 255, 255, 0.03)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                {getResourceIcon(res.type)}
                              </div>
                              <div style={{ flexGrow: 1, overflow: 'hidden' }}>
                                <div style={{ fontWeight: '500', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{res.title}</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'capitalize' }}>{res.type}</div>
                              </div>
                              <ExternalLink size={14} style={{ color: 'var(--text-muted)' }} />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
