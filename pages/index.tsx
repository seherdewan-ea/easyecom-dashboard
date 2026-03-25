import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import styles from '../styles/Home.module.css';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      const result = await response.json();
      setData(result);
      setLastUpdate(new Date());
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>EasyEcom Ticket System - Live Dashboard</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Real-time ticket management dashboard" />
      </Head>

      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <h1>📊 EasyEcom Ticket System</h1>
            <div className={styles.timestamp}>
              Last updated: {lastUpdate.toLocaleTimeString()}
            </div>
          </div>
          <button className={styles.refreshBtn} onClick={fetchData}>
            🔄 Refresh
          </button>
        </header>

        {data && (
          <>
            <div className={styles.gridMetrics}>
              <div className={styles.card}>
                <h2>Open Tickets</h2>
                <div className={styles.metric}>{data.open_count}</div>
                <div className={styles.subtext}>Currently active</div>
              </div>

              <div className={styles.card}>
                <h2>SLA Compliance</h2>
                <div className={`${styles.metric} ${data.sla_breaches > 0 ? styles.critical : styles.good}`}>
                  {data.compliance_percentage.toFixed(1)}%
                </div>
                <div className={styles.subtext}>{data.sla_breaches} breaches</div>
              </div>

              <div className={styles.card}>
                <h2>Escalations</h2>
                <div className={`${styles.metric} ${data.escalations > 0 ? styles.warning : styles.good}`}>
                  {data.escalations}
                </div>
                <div className={styles.subtext}>Active escalations</div>
              </div>

              <div className={styles.card}>
                <h2>Avg Response Time</h2>
                <div className={styles.metric}>{data.avg_response_time} min</div>
                <div className={styles.subtext}>Across all tickets</div>
              </div>

              <div className={styles.card}>
                <h2>Today's Activity</h2>
                <div className={styles.activity}>
                  <div>Created: {data.new_today}</div>
                  <div>Resolved: {data.resolved_today}</div>
                  <div>Archived: {data.archived_today}</div>
                </div>
              </div>

              <div className={styles.card}>
                <h2>Queue Health</h2>
                <div className={styles.statusBar}>
                  <div 
                    className={`${styles.statusFill} ${styles[data.queue_health_status]}`}
                    style={{ width: `${data.queue_health_percentage}%` }}
                  />
                </div>
                <div className={styles.subtext}>{data.queue_health_percentage.toFixed(0)}% healthy</div>
              </div>
            </div>

            <section className={styles.section}>
              <h3>📌 Coming Soon</h3>
              <ul className={styles.featureList}>
                <li>Active tickets by priority</li>
                <li>Team workload breakdown</li>
                <li>Active escalations list</li>
                <li>Recent ticket timeline</li>
              </ul>
            </section>
          </>
        )}
      </div>
    </>
  );
}
