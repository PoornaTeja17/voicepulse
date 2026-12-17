import data from "./data/dashboard.json";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import "./App.css";

const COLORS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#8b5cf6", "#64748b"];

function App() {
  const { overview, products, clusters, issues, period } = data;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">V</div>
          <span>VoicePulse</span>
        </div>
        <div className="sidebar-label">WORKSPACE</div>
        <div className="nav-item active">▦ &nbsp; Overview</div>
        <div className="nav-item">◉ &nbsp; Complaint Intelligence</div>
        <div className="nav-item">▤ &nbsp; Issue Analysis</div>
        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>Public demo · Aggregated data</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Overview</div>
            <h1>Customer Voice Intelligence</h1>
            <p className="subtitle">
              Discover recurring patterns in historical consumer complaints.
            </p>
          </div>
          <div className="dataset-badge">CFPB Historical Dataset</div>
        </header>

        <div className="error-banner">
          Historical sample: {period.start} – {period.end}. This public demo displays aggregated statistics only.
        </div>

        <section className="metrics-grid">
          <div className="metric-card">
            <span className="metric-label">Total complaints</span>
            <strong>{overview.total_complaints.toLocaleString()}</strong>
            <span className="metric-note">Records analyzed</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Clustered complaints</span>
            <strong>{overview.assigned_complaints.toLocaleString()}</strong>
            <span className="metric-note">Assigned to NLP clusters</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Identified themes</span>
            <strong>{clusters.length}</strong>
            <span className="metric-note">Exploratory complaint groups</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Issue categories</span>
            <strong>{issues.length}</strong>
            <span className="metric-note">Most frequent reported issues</span>
          </div>
        </section>

        <section className="charts-grid">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Complaint distribution</h2>
                <p>Top products by complaint volume</p>
              </div>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={products.slice(0, 8)} layout="vertical" margin={{ left: 12, right: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="product" width={155} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Complaint themes</h2>
                <p>Distribution across NLP clusters</p>
              </div>
            </div>
            <div className="pie-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={clusters} dataKey="count" nameKey="name"
                    cx="50%" cy="50%" outerRadius={105} innerRadius={62} paddingAngle={3}>
                    {clusters.map((cluster, index) => (
                      <Cell key={cluster.cluster_id} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="legend">
              {clusters.map((cluster, index) => (
                <div className="legend-item" key={cluster.cluster_id}>
                  <span className="legend-dot" style={{ background: COLORS[index % COLORS.length] }} />
                  <span>{cluster.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel issues-panel">
          <div className="panel-heading">
            <div>
              <h2>Most reported issues</h2>
              <p>Top issue categories in the dataset</p>
            </div>
          </div>
          <div className="issue-list">
            {issues.slice(0, 10).map((issue, index) => (
              <div className="issue-row" key={issue.issue}>
                <span className="issue-rank">{index + 1}</span>
                <span className="issue-name">{issue.issue}</span>
                <strong>{issue.count.toLocaleString()}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel clusters-panel">
          <div className="panel-heading">
            <div>
              <h2>Discovered complaint themes</h2>
              <p>Exploratory themes identified using TF-IDF and K-Means.</p>
            </div>
          </div>
          <div className="cluster-grid">
            {clusters.map((cluster, index) => (
              <article className="cluster-card" key={cluster.cluster_id}>
                <div className="cluster-topline">
                  <span className="cluster-number" style={{ color: COLORS[index % COLORS.length] }}>
                    THEME 0{index + 1}
                  </span>
                  <strong>{cluster.count.toLocaleString()}</strong>
                </div>
                <h3>{cluster.name}</h3>
                <p>{cluster.description}</p>
                <div className="keyword-list">
                  {cluster.keywords.slice(0, 4).map((keyword) => (
                    <span key={keyword}>{keyword}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="footer">
          VoicePulse · Historical CFPB complaint analysis.
          Clusters are model-generated and are not official CFPB classifications.
          This public demonstration contains aggregated data, not complaint narratives.
        </footer>
      </main>
    </div>
  );
}

export default App;
