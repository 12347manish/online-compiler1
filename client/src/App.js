import axios from "axios";
import "./App.css";
import stubs from "./stubs";
import React, { useState, useEffect, useRef, useCallback } from "react";
import moment from "moment";
// Replaced CodeMirror with a simple textarea editor


const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const LANGUAGE_OPTIONS = [
  { value: "cpp", label: "C++", icon: "fa-brands fa-cuttlefish" },
  { value: "py", label: "Python", icon: "fa-brands fa-python" },
];

function App() {
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [language, setLanguage] = useState("cpp");
  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null);
  const [jobDetails, setJobDetails] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const pollIntervalRef = useRef(null);

  const clearPollInterval = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    setCode(stubs[language]);
  }, [language]);

  useEffect(() => {
    const defaultLang = localStorage.getItem("default-language") || "cpp";
    setLanguage(defaultLang);
  }, []);

  useEffect(() => {
    return () => clearPollInterval();
  }, [clearPollInterval]);

  const handleSubmit = async () => {
    const payload = { language, code };
    clearPollInterval();

    try {
      setOutput("");
      setStatus("pending");
      setJobId(null);
      setJobDetails(null);
      setIsRunning(true);

      const { data } = await axios.post(`${API_URL}/run`, payload);
      if (data.jobId) {
        setJobId(data.jobId);

        pollIntervalRef.current = setInterval(async () => {
          try {
            const { data: statusRes } = await axios.get(`${API_URL}/status`, {
              params: { id: data.jobId },
            });
            const { success, job, error } = statusRes;

            if (success) {
              const { status: jobStatus, output: jobOutput } = job;
              setStatus(jobStatus);
              setJobDetails(job);
              if (jobStatus === "pending") return;
              setOutput(jobOutput || "");
              setIsRunning(false);
              clearPollInterval();
            } else {
              setOutput(error);
              setStatus("error");
              setIsRunning(false);
              clearPollInterval();
            }
          } catch {
            setOutput("Lost connection to server. Please retry.");
            setStatus("error");
            setIsRunning(false);
            clearPollInterval();
          }
        }, 1000);
      } else {
        setOutput("Retry again.");
        setStatus("error");
        setIsRunning(false);
      }
    } catch (err) {
      const response = err.response;
      if (response?.data?.error) {
        setOutput(response.data.error);
      } else if (response?.data?.err?.stderr) {
        setOutput(response.data.err.stderr);
      } else {
        setOutput("Could not reach the compiler server. Is the backend running?");
      }
      setStatus("error");
      setIsRunning(false);
    }
  };

  const setDefaultLanguage = () => {
    localStorage.setItem("default-language", language);
  };

  const handleLanguageChange = (newLang) => {
    const shouldSwitch = window.confirm(
      "Switch language? Your current code will be replaced with the default template."
    );
    if (shouldSwitch) {
      setLanguage(newLang);
    }
  };

  const getStatusBadge = () => {
    if (!status) return null;
    const map = {
      pending: { className: "bg-warning text-dark", icon: "fa-spinner fa-spin", label: "Running" },
      success: { className: "bg-success", icon: "fa-circle-check", label: "Success" },
      error: { className: "bg-danger", icon: "fa-circle-xmark", label: "Error" },
    };
    const info = map[status] || { className: "bg-secondary", icon: "fa-circle-info", label: status };
    return (
      <span className={`badge ${info.className} status-badge`}>
        <i className={`fa-solid ${info.icon} me-1`}></i>
        {info.label}
      </span>
    );
  };

  const renderTimeDetails = () => {
    if (!jobDetails) return null;
    let { submittedAt, startedAt, completedAt } = jobDetails;
    const items = [];

    if (submittedAt) {
      items.push(
        <span key="submitted" className="meta-item">
          <i className="fa-regular fa-clock me-1"></i>
          Submitted: {moment(submittedAt).format("HH:mm:ss")}
        </span>
      );
    }
    if (startedAt && completedAt) {
      const diff = moment(completedAt).diff(moment(startedAt), "seconds", true);
      items.push(
        <span key="exec" className="meta-item">
          <i className="fa-solid fa-bolt me-1"></i>
          Executed in {diff.toFixed(2)}s
        </span>
      );
    }
    return items.length ? <div className="job-meta">{items}</div> : null;
  };

  const currentLang = LANGUAGE_OPTIONS.find((l) => l.value === language);

  return (
    <div className="app-shell">
      <nav className="navbar navbar-dark compiler-navbar">
        <div className="container-fluid px-4">
          <span className="navbar-brand mb-0 h1 brand-title">
            <i className="fa-solid fa-code me-2 brand-icon"></i>
            Online Code Compiler
          </span>
          <span className="navbar-text d-none d-md-inline text-light-subtle">
            <i className="fa-solid fa-terminal me-1"></i>
            Compile &amp; run C++ and Python in your browser
          </span>
        </div>
      </nav>

      <main className="container-fluid px-4 py-4">
        <div className="toolbar card shadow-sm border-0 mb-4">
          <div className="card-body d-flex flex-wrap align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <label htmlFor="language-select" className="form-label mb-0 fw-semibold">
                <i className="fa-solid fa-language me-1"></i>
                Language
              </label>
              <select
                id="language-select"
                className="form-select form-select-sm language-select"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={isRunning}
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="btn btn-primary btn-run"
              onClick={handleSubmit}
              disabled={isRunning}
            >
              <i className={`fa-solid ${isRunning ? "fa-spinner fa-spin" : "fa-play"} me-2`}></i>
              {isRunning ? "Running..." : "Run Code"}
            </button>

            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={setDefaultLanguage}
              disabled={isRunning}
            >
              <i className="fa-solid fa-star me-1"></i>
              Set Default
            </button>

            <div className="ms-auto d-flex align-items-center gap-3 flex-wrap">
              {getStatusBadge()}
              {jobId && (
                <span className="job-id text-muted small">
                  <i className="fa-solid fa-hashtag me-1"></i>
                  Job {jobId}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="row g-4 editor-row">
          <div className="col-lg-6">
            <div className="panel card shadow-sm border-0 h-100">
              <div className="card-header panel-header">
                <i className={`${currentLang?.icon} me-2`}></i>
                Source Code
                <span className="badge bg-dark ms-2 lang-badge">{currentLang?.label}</span>
              </div>
              <div className="card-body p-0">
                <textarea
                  className="code-textarea"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={isRunning}
                />

              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="panel card shadow-sm border-0 h-100">
              <div className="card-header panel-header output-header">
                <i className="fa-solid fa-display me-2"></i>
                Output
              </div>
              <div className="card-body p-0 d-flex flex-column">
                {renderTimeDetails()}
                <pre className="output-panel flex-grow-1">
                  {output || (
                    <span className="output-placeholder">
                      <i className="fa-regular fa-file-lines me-2"></i>
                      Program output will appear here after you run your code.
                    </span>
                  )}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer text-center py-3">
        <small>
          <i className="fa-solid fa-laptop-code me-1"></i>
          Built with React, Bootstrap &amp; Font Awesome
        </small>
      </footer>
    </div>
  );
}

export default App;
