import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area, Cell
} from 'recharts';
import { CheckCircle2, Circle, Calendar, BarChart3, TrendingUp, Droplets, BookOpen, Dumbbell, Moon, Plus } from 'lucide-react';

const HABITS_CONFIG = [
  { id: 'study', label: 'Study 2+ Hours', icon: <BookOpen size={20} />, color: '#6366f1' },
  { id: 'water', label: 'Drink 2L Water', icon: <Droplets size={20} />, color: '#0ea5e9' },
  { id: 'workout', label: 'Workout/Walk', icon: <Dumbbell size={20} />, color: '#f43f5e' },
  { id: 'sleep', label: '7+ Hours Sleep', icon: <Moon size={20} />, color: '#8b5cf6' },
];

const App = () => {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('my-day-data');
    return saved ? JSON.parse(saved) : {};
  });

  const [activeTab, setActiveTab] = useState('daily');
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    localStorage.setItem('my-day-data', JSON.stringify(data));
  }, [data]);

  const toggleHabit = (habitId) => {
    setData(prev => {
      const dayData = prev[currentDate] || {};
      return {
        ...prev,
        [currentDate]: {
          ...dayData,
          [habitId]: !dayData[habitId]
        }
      };
    });
  };

  const getDayScore = (dateStr) => {
    const dayData = data[dateStr] || {};
    const count = HABITS_CONFIG.filter(h => dayData[h.id]).length;
    return (count / HABITS_CONFIG.length) * 100;
  };

  const chartData = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      return {
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        score: getDayScore(dateStr),
        date: dateStr
      };
    });

    const last30Days = [...Array(30)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      const dateStr = d.toISOString().split('T')[0];
      return {
        name: d.getDate().toString(),
        score: getDayScore(dateStr),
        date: dateStr
      };
    });

    return { daily: last7Days, weekly: last7Days, monthly: last30Days };
  }, [data]);

  return (
    <div className="container">
      <div className="hero-section">
        <header className="header">
          <h1>My Day Tracker</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
            A premium diagnostic tool for your daily habits. Visualize your growth and master your routine.
          </p>

          <div className="hero-stats">
            <div style={{ padding: '1rem 2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', minWidth: '150px' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{Object.keys(data).length}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Days Tracked</div>
            </div>
            <div style={{ padding: '1rem 2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', minWidth: '150px' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--success)' }}>
                {Math.round(Object.values(data).reduce((acc, curr) => acc + (Object.values(curr).filter(v => v).length / HABITS_CONFIG.length), 0) / (Object.keys(data).length || 1) * 100)}%
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Consistency Score</div>
            </div>
          </div>
        </header>

        <section className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '500' }}>Performance Analytics</h3>
            <div className="tabs" style={{ marginBottom: 0 }}>
              {['Daily', 'Weekly', 'Monthly'].map(tab => (
                <div
                  key={tab}
                  className={`tab ${activeTab === tab.toLowerCase() ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                >
                  {tab}
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              {activeTab === 'monthly' ? (
                <AreaChart data={chartData.monthly} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              ) : (
                <BarChart data={chartData.daily} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={40}>
                    {chartData.daily.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.score === 100 ? '#10b981' : '#6366f1'} opacity={0.9} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="main-content">
        <section className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Daily Checkpoints</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {HABITS_CONFIG.map(habit => (
              <div
                key={habit.id}
                className="checkbox-container"
                onClick={() => toggleHabit(habit.id)}
                style={{
                  cursor: 'pointer',
                  padding: '0.8rem',
                  borderLeft: `3px solid ${data[currentDate]?.[habit.id] ? habit.color : 'transparent'}`,
                  background: data[currentDate]?.[habit.id] ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)'
                }}
              >
                <div style={{ color: data[currentDate]?.[habit.id] ? habit.color : 'var(--text-muted)' }}>
                  {React.cloneElement(habit.icon, { size: 18 })}
                </div>
                <span style={{ flex: 1, fontSize: '0.9rem', color: data[currentDate]?.[habit.id] ? 'var(--text-main)' : 'var(--text-muted)' }}>
                  {habit.label}
                </span>
                {data[currentDate]?.[habit.id] ? (
                  <CheckCircle2 size={18} color={habit.color} />
                ) : (
                  <Circle size={18} color="var(--text-muted)" />
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
              <span>Completion</span>
              <span>{Math.round(getDayScore(currentDate))}%</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${getDayScore(currentDate)}%`,
                  background: 'linear-gradient(to right, #6366f1, #a855f7)',
                  transition: 'width 0.5s ease'
                }}
              />
            </div>
          </div>
        </section>

        <section className="glass-card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Insights & Stats</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px' }}>
              <TrendingUp size={20} style={{ color: 'var(--success)', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                {Object.values(data).filter(d => Object.values(d).filter(v => v).length === HABITS_CONFIG.length).length}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Perfect Days</div>
            </div>
            <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px' }}>
              <BarChart3 size={20} style={{ color: '#f59e0b', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                {Math.round(Object.values(data).reduce((acc, curr) => acc + (Object.values(curr).filter(v => v).length), 0))}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total Tasks Done</div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '16px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <p style={{ fontSize: '0.85rem', color: '#a5b4fc', lineHeight: '1.5' }}>
              <strong>Tip:</strong> Users who track for at least 7 consecutive days are 40% more likely to stick to their habits.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default App;
