import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./App.css";

const API_URL = "https://x734lak744llxbrukmmpsxrdha0iutyy.lambda-url.ap-south-1.on.aws/";

function App() {
  const [result, setResult] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [error, setError] = useState("");

  const [latencyHistory, setLatencyHistory] = useState([]);

  const loadMetrics = async () => {
    try {
      setMetricsLoading(true);

      const response = await fetch(`${API_URL}?metrics=true`);
      const data = await response.json();

      setMetrics(data);

      if (data.averageLatencyMs !== undefined) {
        setLatencyHistory((previous) => {
          const next = [
            ...previous,
            {
              time: new Date().toLocaleTimeString(),
              latency: Number(data.averageLatencyMs),
            },
          ];

          return next.slice(-8);
        });
      }
    } catch (err) {
      console.error("Metrics error:", err);
    } finally {
      setMetricsLoading(false);
    }
  };

  const testAPI = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      setResult(data);

      await loadMetrics();
    } catch (err) {
      setError("Unable to connect to the AWS Lambda API.");
    } finally {
      setLoading(false);
    }
  };

  const testError = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_URL}?forceError=true`);
      const data = await response.json();

      setResult(data);

      await loadMetrics();
    } catch (err) {
      setError("Unable to connect to the AWS Lambda API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();

    const interval = setInterval(() => {
      loadMetrics();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const totalRequests = metrics?.totalRequests ?? 0;
  const totalErrors = metrics?.totalErrors ?? 0;
  const averageLatency = metrics?.averageLatencyMs ?? 0;

  const successRate =
    totalRequests > 0
      ? (((totalRequests - totalErrors) / totalRequests) * 100).toFixed(1)
      : "100.0";

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">◈</div>

          <div>
            <h1>CloudSight</h1>
            <span>Observability</span>
          </div>
        </div>

        <nav className="navigation">

          <div className="nav-section">
            <span className="nav-label">MONITORING</span>

            <div className="nav-item active">
              <span>▦</span>
              Overview
            </div>

            <div className="nav-item">
              <span>◉</span>
              Services
            </div>

            <div className="nav-item">
              <span>⌁</span>
              Traces
            </div>

            <div className="nav-item">
              <span>≡</span>
              Logs
            </div>
          </div>

          <div className="nav-section">
            <span className="nav-label">CLOUD</span>

            <div className="nav-item">
              <span>λ</span>
              Lambda
            </div>

            <div className="nav-item">
              <span>◇</span>
              DynamoDB
            </div>

            <div className="nav-item">
              <span>◌</span>
              CloudWatch
            </div>
          </div>

        </nav>

        <div className="sidebar-bottom">

          <div className="connection-card">
            <div className="connection-dot"></div>

            <div>
              <strong>AWS Connected</strong>
              <span>ap-south-1</span>
            </div>
          </div>

          <div className="sidebar-footer">
            CloudSight v1.0
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOP BAR */}

        <header className="topbar">

          <div>
            <div className="breadcrumb">
              Monitoring / Overview
            </div>

            <h2>Observability Overview</h2>
          </div>

          <div className="topbar-actions">

            <div className="live-indicator">
              <span></span>
              Live
            </div>

            <button
              className="refresh-button"
              onClick={loadMetrics}
            >
              ↻ Refresh
            </button>

          </div>

        </header>

        {/* CONTENT */}

        <div className="dashboard">

          {/* HERO */}

          <section className="welcome-card">

            <div>

              <span className="eyebrow">
                SERVERLESS APPLICATION MONITORING
              </span>

              <h3>
                Your cloud infrastructure,
                <br />
                visible in real time.
              </h3>

              <p>
                Monitor requests, errors, performance and
                distributed traces across your AWS serverless
                application.
              </p>

            </div>

            <div className="hero-actions">

              <button
                className="primary-button"
                onClick={testAPI}
                disabled={loading}
              >
                {loading ? "Testing..." : "Send Test Request"}
              </button>

              <button
                className="danger-button"
                onClick={testError}
                disabled={loading}
              >
                Generate Test Error
              </button>

            </div>

          </section>

          {/* METRICS */}

          <section className="metric-grid">

            <div className="stat-card">

              <div className="stat-top">
                <span>Total Requests</span>
                <div className="stat-icon blue">↗</div>
              </div>

              <strong>
                {metricsLoading ? "..." : totalRequests}
              </strong>

              <small>
                Requests recorded in DynamoDB
              </small>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <span>Total Errors</span>
                <div className="stat-icon red">!</div>
              </div>

              <strong className="error-number">
                {metricsLoading ? "..." : totalErrors}
              </strong>

              <small>
                Application failures detected
              </small>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <span>Average Latency</span>
                <div className="stat-icon purple">◷</div>
              </div>

              <strong>
                {metricsLoading
                  ? "..."
                  : `${averageLatency} ms`}
              </strong>

              <small>
                Average request processing time
              </small>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <span>Success Rate</span>
                <div className="stat-icon green">✓</div>
              </div>

              <strong className="success-number">
                {successRate}%
              </strong>

              <small>
                Successful requests
              </small>

            </div>

          </section>

          {/* CHART + HEALTH */}

          <section className="content-grid">

            <div className="panel chart-panel">

              <div className="panel-header">

                <div>
                  <h3>Request Latency</h3>
                  <span>
                    Average response time
                  </span>
                </div>

                <div className="chart-value">
                  {averageLatency} ms
                </div>

              </div>

              <div className="chart-container">

                {latencyHistory.length > 0 ? (

                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >

                    <AreaChart
                      data={latencyHistory}
                    >

                      <defs>

                        <linearGradient
                          id="latencyGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >

                          <stop
                            offset="0%"
                            stopColor="#7c5cff"
                            stopOpacity={0.35}
                          />

                          <stop
                            offset="100%"
                            stopColor="#7c5cff"
                            stopOpacity={0}
                          />

                        </linearGradient>

                      </defs>

                      <XAxis
                        dataKey="time"
                        hide
                      />

                      <YAxis hide />

                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="latency"
                        stroke="#8b7cff"
                        strokeWidth={3}
                        fill="url(#latencyGradient)"
                      />

                    </AreaChart>

                  </ResponsiveContainer>

                ) : (

                  <div className="chart-empty">
                    Waiting for latency data...
                  </div>

                )}

              </div>

            </div>

            <div className="panel health-panel">

              <div className="panel-header">

                <div>
                  <h3>System Health</h3>
                  <span>
                    Current service status
                  </span>
                </div>

                <span className="operational">
                  ● Operational
                </span>

              </div>

              <div className="health-list">

                <div className="health-row">

                  <div className="health-service">
                    <span className="service-icon lambda">
                      λ
                    </span>

                    <div>
                      <strong>Lambda API</strong>
                      <span>
                        observability-api
                      </span>
                    </div>
                  </div>

                  <span className="health-status">
                    Healthy
                  </span>

                </div>

                <div className="health-row">

                  <div className="health-service">
                    <span className="service-icon database">
                      ◇
                    </span>

                    <div>
                      <strong>DynamoDB</strong>
                      <span>
                        ObservabilityEvents
                      </span>
                    </div>
                  </div>

                  <span className="health-status">
                    Connected
                  </span>

                </div>

                <div className="health-row">

                  <div className="health-service">
                    <span className="service-icon cloudwatch">
                      ◌
                    </span>

                    <div>
                      <strong>CloudWatch</strong>
                      <span>
                        Logs & Metrics
                      </span>
                    </div>
                  </div>

                  <span className="health-status">
                    Active
                  </span>

                </div>

                <div className="health-row">

                  <div className="health-service">
                    <span className="service-icon xray">
                      ⌁
                    </span>

                    <div>
                      <strong>AWS X-Ray</strong>
                      <span>
                        Distributed tracing
                      </span>
                    </div>
                  </div>

                  <span className="health-status">
                    Active
                  </span>

                </div>

              </div>

            </div>

          </section>

          {/* LATEST REQUEST */}

          <section className="panel request-panel">

            <div className="panel-header">

              <div>
                <h3>Latest Request</h3>
                <span>
                  Most recent application activity
                </span>
              </div>

              {result && (
                <span
                  className={
                    result.success
                      ? "request-success"
                      : "request-error"
                  }
                >
                  {result.success
                    ? "● HTTP 200"
                    : "● HTTP 500"}
                </span>
              )}

            </div>

            {!result && !error && !loading && (

              <div className="request-empty">
                Send a request to see live application
                telemetry.
              </div>

            )}

            {loading && (

              <div className="request-empty">
                Sending request to AWS Lambda...
              </div>

            )}

            {error && (

              <div className="request-error-box">
                {error}
              </div>

            )}

            {result && (

              <div className="request-details">

                <div className="request-detail">

                  <span>Service</span>

                  <strong>
                    {result.service ||
                      "observability-api"}
                  </strong>

                </div>

                <div className="request-detail">

                  <span>Status</span>

                  <strong>
                    {result.status ||
                      "Internal Server Error"}
                  </strong>

                </div>

                <div className="request-detail">

                  <span>Latency</span>

                  <strong>
                    {result.latencyMs
                      ? `${result.latencyMs} ms`
                      : "—"}
                  </strong>

                </div>

                <div className="request-detail wide">

                  <span>Request ID</span>

                  <strong>
                    {result.requestId || "—"}
                  </strong>

                </div>

                <div className="request-message">

                  {result.message}

                </div>

              </div>

            )}

          </section>

          {/* ARCHITECTURE */}

          <section className="panel activity-panel">

            <div className="panel-header">

              <div>
                <h3>Recent Activity</h3>
                <span>
                  Latest application telemetry
                </span>
              </div>

              <span className="activity-live">
                LIVE
              </span>

            </div>

            {result ? (

              <div className="activity-table">

                <div className="activity-header">
                  <span>Status</span>
                  <span>Service</span>
                  <span>Request ID</span>
                  <span>Latency</span>
                  <span>Time</span>
                </div>

                <div className="activity-row">

                  <span>

                    <span
                      className={
                        result.success
                          ? "activity-status success"
                          : "activity-status failure"
                      }
                    >
                      ●
                    </span>

                    {result.success
                      ? " Success"
                      : " Error"}

                  </span>

                  <span>
                    {result.service || "observability-api"}
                  </span>

                  <span className="activity-request-id">
                    {result.requestId || "—"}
                  </span>

                  <span>
                    {result.latencyMs
                      ? `${result.latencyMs} ms`
                      : "—"}
                  </span>

                  <span>
                    {new Date().toLocaleTimeString()}
                  </span>

                </div>

              </div>

            ) : (

              <div className="activity-empty">
                No recent activity yet. Send a request to populate
                the activity stream.
              </div>

            )}

          </section>

          <section className="panel architecture-panel">

            <div className="panel-header">

              <div>
                <h3>Cloud Architecture</h3>
                <span>
                  Live serverless observability stack
                </span>
              </div>

            </div>

            <div className="architecture-flow">

              <div className="architecture-node">

                <div className="architecture-icon browser">
                  ◉
                </div>

                <strong>Browser</strong>

                <span>React Dashboard</span>

              </div>

              <div className="architecture-line">
                →
              </div>

              <div className="architecture-node">

                <div className="architecture-icon lambda">
                  λ
                </div>

                <strong>AWS Lambda</strong>

                <span>API Processing</span>

              </div>

              <div className="architecture-line">
                →
              </div>

              <div className="architecture-node">

                <div className="architecture-icon database">
                  ◇
                </div>

                <strong>DynamoDB</strong>

                <span>Event Storage</span>

              </div>

            </div>

            <div className="architecture-services">

              <span>CloudWatch Logs</span>
              <span>CloudWatch Metrics</span>
              <span>CloudWatch Alarms</span>
              <span>AWS X-Ray</span>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}

export default App;