import React, { useState } from 'react';
import { 
  Network, 
  Send, 
  CheckCircle2, 
  Trees, 
  RefreshCw, 
  Crown, 
  AlertCircle,
  X,
  Maximize2,
  Terminal,
  BarChart3,
  Leaf,
  MoveDown
} from 'lucide-react';

// --- Simple & Reliable Visual Tree Node ---
const VisualTreeNode = ({ label, children, isRoot }) => {
  const childKeys = Object.keys(children || {});
  const hasChildren = childKeys.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1.5rem' }}>
      {/* Node Box */}
      <div className={`node-box ${isRoot ? 'root' : ''}`} style={{ position: 'relative' }}>
        {label}
        {isRoot && <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: '#5d3fd3', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', whiteSpace: 'nowrap', zIndex: 10 }}>ROOT</div>}
      </div>

      {/* Vertical Arrow */}
      {hasChildren && (
        <>
          <div style={{ margin: '0.75rem 0', color: '#5d6671' }}>
            <MoveDown size={18} />
          </div>
          {/* Children horizontal row */}
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', alignItems: 'flex-start' }}>
            {childKeys.map(key => (
              <VisualTreeNode key={key} label={key} children={children[key]} isRoot={false} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// --- Summary Card ---
const DashboardCard = ({ icon: Icon, label, value, color }) => (
  <div className="summary-card">
    <div className="summary-icon" style={{ border: `1px solid ${color}33` }}>
      <Icon size={24} style={{ color }} />
    </div>
    <div>
      <div className="summary-val">{value}</div>
      <div className="summary-label">{label}</div>
    </div>
  </div>
);

function App() {
  const [inputData, setInputData] = useState('{\n  "data": [\n    "A->B",\n    "A->C",\n    "B->D",\n    "C->E",\n    "E->F",\n    "X->Y",\n    "Y->Z",\n    "Z->X"\n  ]\n}');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showBanner, setShowBanner] = useState(true);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const parsed = JSON.parse(inputData);
      const res = await fetch('http://localhost:5000/bfhl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setError("Invalid JSON format or Server Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-section">
          <div className="sidebar-title"><Leaf size={20} color="#2ea043" /> 1. Enter Relationships</div>
          <div className="sidebar-subtitle">Provide node relationships as a JSON array.</div>
          <textarea 
            rows="12" 
            value={inputData}
            onChange={(e) => setInputData(e.target.value)}
          />
          <button className="btn-primary" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} onClick={handleAnalyze}>
            <Send size={16} /> Analyze
          </button>
          <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: '0.75rem', textAlign: 'center' }}>
            We'll build the hierarchy and show you the structure.
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-title"><BarChart3 size={20} color="#5d3fd3" /> Quick Stats</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem' }}>Invalid entries</span>
              <span style={{ background: '#3b2424', color: '#ef4444', padding: '2px 8px', borderRadius: '6px', fontWeight: 'bold' }}>{response ? response.invalid_entries.length : 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem' }}>Duplicate edges</span>
              <span style={{ background: '#3b3324', color: '#fbbf24', padding: '2px 8px', borderRadius: '6px', fontWeight: 'bold' }}>{response ? response.duplicate_edges.length : 0}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="header">
          <div>
            <div className="brand-title"><Network size={32} style={{ verticalAlign: 'middle', marginRight: '10px' }} color="#5d3fd3" /> Tree Analyzer</div>
            <div style={{ color: '#8b949e', fontSize: '0.9rem' }}>SRM Full Stack Engineering Challenge</div>
          </div>
          <div className="user-badge">
            <div className="user-info">
              <div className="user-name">{response ? response.user_id : "ashrita_24042024"}</div>
              <div className="user-sub">{response ? response.email_id : "ap0668@srmist.edu.in"}</div>
              <div className="user-sub" style={{ color: '#5d3fd3', fontWeight: 'bold' }}>{response ? response.college_roll_number : "RA2311003020466"}</div>
            </div>
            <div className="avatar">A</div>
          </div>
        </header>

        {response && showBanner && (
          <div className="banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CheckCircle2 color="#22c55e" size={20} />
              Analysis complete! Your hierarchy has been processed successfully.
            </div>
            <X size={18} cursor="pointer" onClick={() => setShowBanner(false)} />
          </div>
        )}

        {response && (
          <>
            <div className="summary-grid">
              <DashboardCard icon={Trees} label="Valid Trees" value={response.summary.total_trees} color="#22c55e" />
              <DashboardCard icon={RefreshCw} label="Cyclic Groups" value={response.summary.total_cycles} color="#60a5fa" />
              <DashboardCard icon={Crown} label="Deepest Hierarchy Root" value={response.summary.largest_tree_root || "N/A"} color="#fbbf24" />
            </div>

            <section className="viz-section">
              <div className="viz-header">
                <div style={{ fontWeight: 600, fontSize: '1.1rem', color: '#a855f7', textTransform: 'uppercase' }}>Hierarchy Visualization</div>
              </div>

              <div className="viz-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1.5rem' }}>
                {response.hierarchies.map((h, i) => (
                  <div key={i} className="graph-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: h.has_cycle ? '#ef4444' : '#22c55e' }}></div>
                        <span style={{ fontWeight: 600 }}>{h.has_cycle ? `Group ${i+1} (Root: ${h.root})` : `Tree ${i+1} (Root: ${h.root})`}</span>
                        {h.has_cycle && <span style={{ background: '#3b2424', color: '#ef4444', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px' }}>Cycle Detected</span>}
                      </div>
                      {!h.has_cycle && <div style={{ fontSize: '0.7rem', background: '#3d4a3e', color: '#22c55e', padding: '2px 6px', borderRadius: '4px' }}>Depth: {h.depth}</div>}
                    </div>

                    <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingBottom: '2rem', minHeight: '350px', overflowX: 'auto' }}>
                      {h.has_cycle ? (
                        <div style={{ position: 'relative', width: 220, height: 220 }}>
                          <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', overflow: 'visible' }}>
                            <circle cx="110" cy="110" r="75" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="6 4" />
                          </svg>
                          {h.nodes.map((node, nIdx) => {
                             const angle = (nIdx / h.nodes.length) * (2 * Math.PI) - Math.PI/2;
                             const xVal = 110 + 75 * Math.cos(angle);
                             const yVal = 110 + 75 * Math.sin(angle);
                             return (
                               <div key={nIdx} className="node-box cyclic" style={{ position: 'absolute', top: yVal, left: xVal, transform: 'translate(-50%, -50%)', zIndex: 5 }}>
                                 {node}
                               </div>
                             );
                          })}
                          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#ef4444', opacity: 0.3 }}>
                            <RefreshCw size={40} className="animate-spin" />
                          </div>
                        </div>
                      ) : (
                        <div className="tree-container" style={{ width: '100%' }}>
                          <VisualTreeNode label={h.root} children={h.tree[h.root]} isRoot={true} />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div style={{ fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', marginTop: '2rem', marginBottom: '1rem' }}>Additional Details</div>
            <div className="details-grid">
               <div className="details-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Terminal size={18} color="#a855f7" /> Invalid Entries</div>
                    <CheckCircle2 color="#22c55e" size={18} />
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#8b949e' }}>
                    {response.invalid_entries.length === 0 ? "Great! No invalid entries found." : response.invalid_entries.join(", ")}
                  </div>
               </div>
               <div className="details-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle2 size={18} color="#a855f7" /> Duplicate Edges</div>
                    <CheckCircle2 color="#22c55e" size={18} />
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#8b949e' }}>
                    {response.duplicate_edges.length === 0 ? "Great! No duplicate edges found." : response.duplicate_edges.join(", ")}
                  </div>
               </div>
            </div>
          </>
        )}

        <footer className="footer">
          Made by Ashrita
          <div style={{ borderTop: '1px solid #2d333b', margin: '1rem 0', width: '40px', display: 'inline-block' }}></div>
          <p style={{ fontSize: '0.7rem', color: '#484f58', fontFamily: 'Fredoka' }}>All processing happens in real-time on our server.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
