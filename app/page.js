'use client';

import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total: 0, repos: 0, longestStreak: 0 });

  useEffect(() => {
    async function fetchCommits() {
      try {
        const username = 'tigha66';
        
        // Fetch user commits
        const response = await fetch(`https://api.github.com/users/${username}/events?per_page=100`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch commits');
        }
        
        const data = await response.json();
        
        // Filter push events and get commits from last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const pushEvents = data.filter(event => 
          event.type === 'PushEvent' && 
          new Date(event.created_at) > thirtyDaysAgo
        );
        
        // Get unique repos
        const repos = [...new Set(pushEvents.map(e => e.repo.name))];
        
        // Calculate streak
        const dates = pushEvents.map(e => new Date(e.created_at).toDateString());
        const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(b) - new Date(a));
        
        let streak = 0;
        let currentStreak = 0;
        const today = new Date().toDateString();
        
        for (let i = 0; i < uniqueDates.length; i++) {
          const date = new Date(uniqueDates[i]);
          const expectedDate = new Date(today);
          expectedDate.setDate(expectedDate.getDate() - i);
          
          if (date.toDateString() === expectedDate.toDateString()) {
            currentStreak++;
          } else {
            streak = Math.max(streak, currentStreak);
            currentStreak = 1;
          }
        }
        streak = Math.max(streak, currentStreak);
        
        // Get commit details
        const commitDetails = [];
        for (const event of pushEvents.slice(0, 50)) {
          for (const commit of event.payload.commits || []) {
            commitDetails.push({
              message: commit.message,
              repo: event.repo.name,
              date: new Date(event.created_at),
              url: commit.url
            });
          }
        }
        
        setCommits(commitDetails.slice(0, 30));
        setStats({
          total: pushEvents.reduce((acc, e) => acc + (e.payload.commits?.length || 0), 0),
          repos: repos.length,
          longestStreak: streak
        });
        
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }
    
    fetchCommits();
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDayName = (date) => {
    return date.toLocaleDateString('en-GB', { weekday: 'short' });
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading commits...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>Error: {error}</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>📊 GitHub Dashboard</h1>
        <p style={styles.subtitle}>@tigha66 - Last 30 Days</p>
      </header>
      
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{stats.total}</div>
          <div style={styles.statLabel}>Total Commits</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{stats.repos}</div>
          <div style={styles.statLabel}>Active Repos</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{stats.longestStreak}</div>
          <div style={styles.statLabel}>Day Streak</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{commits.length}</div>
          <div style={styles.statLabel}>Shown</div>
        </div>
      </div>
      
      <div style={styles.commitsList}>
        <h2 style={styles.sectionTitle}>Recent Commits</h2>
        {commits.length === 0 ? (
          <p style={styles.noData}>No commits in the last 30 days</p>
        ) : (
          commits.map((commit, index) => (
            <div key={index} style={styles.commitCard}>
              <div style={styles.commitHeader}>
                <span style={styles.commitRepo}>{commit.repo.replace('Tigha66/', '')}</span>
                <span style={styles.commitDate}>{getDayName(commit.date)} • {formatDate(commit.date)}</span>
              </div>
              <p style={styles.commitMessage}>{commit.message}</p>
            </div>
          ))
        )}
      </div>
      
      <footer style={styles.footer}>
        <p>Built with Next.js • Data from GitHub API</p>
      </footer>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    color: '#fff',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: '40px 20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '10px',
    background: 'linear-gradient(90deg, #60a5fa, #a78bfa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '1.1rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '20px',
    maxWidth: '800px',
    margin: '0 auto 40px',
  },
  statCard: {
    background: 'rgba(255,255,255,0.1)',
    borderRadius: '16px',
    padding: '25px',
    textAlign: 'center',
    backdropFilter: 'blur(10px)',
  },
  statNumber: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  statLabel: {
    color: '#94a3b8',
    fontSize: '0.9rem',
    marginTop: '5px',
  },
  commitsList: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    marginBottom: '20px',
    color: '#e2e8f0',
  },
  commitCard: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '15px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  commitHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '10px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  commitRepo: {
    color: '#60a5fa',
    fontWeight: '600',
  },
  commitDate: {
    color: '#64748b',
    fontSize: '0.85rem',
  },
  commitMessage: {
    color: '#e2e8f0',
    margin: 0,
    lineHeight: '1.5',
  },
  loading: {
    textAlign: 'center',
    padding: '100px',
    fontSize: '1.2rem',
  },
  error: {
    textAlign: 'center',
    padding: '40px',
    color: '#f87171',
  },
  noData: {
    textAlign: 'center',
    color: '#64748b',
    padding: '40px',
  },
  footer: {
    textAlign: 'center',
    marginTop: '60px',
    color: '#475569',
    fontSize: '0.85rem',
  },
};
