import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import "./App.css";

const API = "http://127.0.0.1:8000/api";
const COLORS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#8b5cf6", "#64748b"];

type Overview = {
  total_complaints: number;
  assigned_complaints: number;
  unassigned_complaints: number;
};

type Product = {
  product: string;
  count: number;
};

type Cluster = {
  cluster_id: number;
  name: string;
  description: string;
  keywords: string[];
  count: number;
};

type Issue = {
  issue: string;
  count: number;
};

type Complaint = {
  id: number;
  date: string;
  product: string;
  issue: string;
  cluster_id: number;
  cluster_name: string;
  narrative: string;
};

function App() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedCluster, setSelectedCluster] = useState<number | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [overviewRes, productsRes, clustersRes, issuesRes] =
          await Promise.all([
            fetch(`${API}/overview`),
            fetch(`${API}/products`),
            fetch(`${API}/clusters`),
            fetch(`${API}/issues`),
          ]);

        if (
          !overviewRes.ok ||
          !productsRes.ok ||
          !clustersRes.ok ||
          !issuesRes.ok
        ) {
          throw new Error("Could not load dashboard data.");
        }

        const [overviewData, productsData, clustersData, issuesData] =
          await Promise.all([
            overviewRes.json(),
            productsRes.json(),
            clustersRes.json(),
            issuesRes.json(),
          ]);

        setOverview(overviewData);
        setProducts(productsData);
        setClusters(clustersData);
        setIssues(issuesData);
      } catch {
        setError("Unable to connect to VoicePulse API. Check that the backend is running.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  async function viewComplaints(clusterId: number) {
    setSelectedCluster(clusterId);
    setComplaints([]);

    try {
      const response = await fetch(
        `${API}/clusters/${clusterId}/complaints?limit=5`
      );

      if (!response.ok) {
        throw new Error("Could not load complaints.");
      }

      setComplaints(await response.json());
    } catch {
      setError("Unable to load complaint examples.");
    }
  }

  if (loading) {
    return <main className="loading">Loading VoicePulse dashboard...</main>;
  }

  if (error && !overview) {
    return <main className="loading error">{error}</main>;
  }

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
          <span>Local analysis environment</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Overview</div>
            <h1>Customer Voice Intelligence</h1>
            <p className="subtitle">
              Discover recurring customer issues and patterns in complaint data.
            </p>
          </div>
          <div className="dataset-badge">CFPB Historical Dataset</div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="metrics-grid">
          <div className="metric-card">
            <span className="metric-label">Total complaints</span>
            <strong>{overview?.total_complaints.toLocaleString()}</strong>
            <span className="metric-note">Records analyzed</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Clustered complaints</span>
            <strong>{overview?.assigned_complaints.toLocaleString()}</strong>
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
                  <YAxis
                    type="category"
                    dataKey="product"
                    width={155}
                    tick={{ fontSize: 11 }}
                  />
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
                  <Pie
                    data={clusters}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={105}
                    innerRadius={62}
                    paddingAngle={3}
                  >
                    {clusters.map((cluster, index) => (
                      <Cell
                        key={cluster.cluster_id}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="legend">
              {clusters.map((cluster, index) => (
                <div className="legend-item" key={cluster.cluster_id}>
                  <span
                    className="legend-dot"
                    style={{ background: COLORS[index % COLORS.length] }}
                  />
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
            {issues.slice(0, 6).map((issue, index) => (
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
              <p>Explore the themes identified by the clustering model.</p>
            </div>
          </div>

          <div className="cluster-grid">
            {clusters.map((cluster, index) => (
              <article className="cluster-card" key={cluster.cluster_id}>
                <div className="cluster-topline">
                  <span
                    className="cluster-number"
                    style={{ color: COLORS[index % COLORS.length] }}
                  >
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
                <button onClick={() => viewComplaints(cluster.cluster_id)}>
                  Explore complaints →
                </button>
              </article>
            ))}
          </div>
        </section>

        {selectedCluster !== null && (
          <section className="panel complaint-panel">
            <div className="panel-heading">
              <div>
                <h2>
                  Complaint examples:{" "}
                  {clusters.find((item) => item.cluster_id === selectedCluster)?.name}
                </h2>
                <p>Historical complaint excerpts from this cluster</p>
              </div>
              <button
                className="close-button"
                onClick={() => {
                  setSelectedCluster(null);
                  setComplaints([]);
                }}
              >
                Close
              </button>
            </div>

            {complaints.length === 0 ? (
              <p>Loading complaint examples...</p>
            ) : (
              complaints.map((complaint) => (
                <article className="complaint-item" key={complaint.id}>
                  <div className="complaint-meta">
                    <span>{complaint.date}</span>
                    <span>{complaint.product}</span>
                  </div>
                  <strong>{complaint.issue}</strong>
                  <p>{complaint.narrative}</p>
                </article>
              ))
            )}
          </section>
        )}

        <footer className="footer">
          VoicePulse · Exploratory analysis of historical CFPB complaints.
          Clusters are model-generated and should not be treated as official classifications.
        </footer>
      </main>
    </div>
  );
}

export default App;
