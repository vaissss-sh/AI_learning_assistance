import React, { useState } from 'react';
import { Sparkles, X, BookOpen, Clock, Code, Award, BarChart } from 'lucide-react';

export default function RoadmapForm({ onSubmit, loading }) {
  const [goalTitle, setGoalTitle] = useState('');
  const [experience, setExperience] = useState('Less than 1 year');
  const [skillInput, setSkillInput] = useState('');
  const [knownSkills, setKnownSkills] = useState([]);
  const [learningStyle, setLearningStyle] = useState('Project Based');
  const [weeklyHours, setWeeklyHours] = useState(15);

  const handleAddSkill = (e) => {
    e.preventDefault();
    const clean = skillInput.trim();
    if (clean && !knownSkills.includes(clean)) {
      setKnownSkills([...knownSkills, clean]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setKnownSkills(knownSkills.filter((s) => s !== skill));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddSkill(e);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    onSubmit({
      goal_title: goalTitle,
      experience,
      known_skills: knownSkills,
      learning_style: learningStyle,
      weekly_hours: Number(weeklyHours),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel animate-fade-in" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Sparkles style={{ color: 'var(--primary)' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>Setup your Learning Profile</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <BookOpen size={16} /> What is your learning goal?
        </label>
        <input
          type="text"
          placeholder="e.g. Full Stack Developer, DevOps Engineer, Machine Learning Specialist"
          className="glass-input"
          value={goalTitle}
          onChange={(e) => setGoalTitle(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Award size={16} /> Experience Level
          </label>
          <select
            className="glass-input"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            disabled={loading}
            style={{ appearance: 'none', background: 'rgba(255, 255, 255, 0.03)' }}
          >
            <option value="Less than 1 year">Less than 1 year</option>
            <option value="1-2 years">1-2 years</option>
            <option value="2-4 years">2-4 years</option>
            <option value="4+ years">4+ years</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BarChart size={16} /> Learning Style
          </label>
          <select
            className="glass-input"
            value={learningStyle}
            onChange={(e) => setLearningStyle(e.target.value)}
            disabled={loading}
          >
            <option value="Project Based">Project Based</option>
            <option value="Theory First">Theory First</option>
            <option value="Balanced">Balanced</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={16} /> Weekly Study Hours
          </label>
          <input
            type="number"
            min="1"
            max="80"
            className="glass-input"
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(e.target.value)}
            required
            disabled={loading}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Code size={16} /> Skills you already know (Optional)
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Type a skill and press Enter or comma"
            className="glass-input"
            style={{ flexGrow: 1 }}
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={handleAddSkill}
            disabled={loading || !skillInput.trim()}
          >
            Add
          </button>
        </div>

        {knownSkills.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
            {knownSkills.map((skill) => (
              <span key={skill} className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px' }}>
                {skill}
                <X size={12} style={{ cursor: 'pointer' }} onClick={() => handleRemoveSkill(skill)} />
              </span>
            ))}
          </div>
        )}
      </div>

      <button type="submit" className="btn-primary" style={{ justifyContent: 'center', marginTop: '12px' }} disabled={loading}>
        {loading ? (
          <>
            <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />
            Designing Custom Curriculum...
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Generate Learning Roadmap
          </>
        )}
      </button>
    </form>
  );
}
