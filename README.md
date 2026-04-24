# 🌳 Tree Analyzer - Full Stack Engineering Challenge

A robust, high-fidelity full-stack application designed to analyze and visualize complex graph hierarchies. Built for the **SRM Full Stack Engineering Challenge**.

## 🚀 Overview
The **Tree Analyzer** takes a JSON-formatted list of node relationships (e.g., `A->B`) and performs complex graph processing to identify independent trees, cyclic groups, and global roots. It features a premium, responsive dark-mode dashboard for real-time visualization.

### ✨ Key Features
- **Graph Engine Logic**:
  - **Pattern Validation**: Strict regex matching for `^[A-Z]->[A-Z]$`.
  - **Diamond Case Handling**: Silently ignores secondary parents, following the "first-parent-wins" rule.
  - **Global Root Detection**: Identifies roots based on global in-degree 0 across the entire dataset.
  - **Lexicographical Tie-breaking**: Uses alphabetical order for root selection in both trees and pure cycles.
  - **Cycle Detection**: DFS-based detection that isolates cyclic components.
- **Premium UI/UX**:
  - **Handwritten Aesthetic**: Designed with custom typography (Fredoka, Patrick Hand).
  - **Visual Visualization**: 
    - **Trees**: Clean vertical hierarchical flow with "ROOT" badges and depth tracking.
    - **Cycles**: Dynamic circular layout showing all nodes involved in a cyclic component.
  - **Quick Stats**: Real-time feedback on invalid entries and duplicate edges.

## 🛠️ Tech Stack
- **Frontend**: React.js 18, Vite, Lucide React (Icons), Vanilla CSS (Custom Design System).
- **Backend**: Node.js, Express.js, CORS.
- **Fonts**: Fredoka (Sans-serif), Patrick Hand (Handwriting), JetBrains Moto (Mono).

## 📂 Project Structure
```text
/backend
  ├── index.js        # Core Graph Engine & API Endpoints
  ├── package.json    # Backend Dependencies
/frontend
  ├── src/
      ├── App.jsx     # Main Dashboard & Visualization Logic
      ├── index.css   # Custom CSS Design System
  ├── package.json    # Frontend Dependencies
```

## ⚙️ Setup & Installation

### 1. Backend Setup
```bash
cd backend
npm install
node index.js
```
*Server runs on `http://localhost:5000`*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*UI runs on `http://localhost:3000`*

## 📝 API Documentation
### `POST /bfhl`
Processes the graph data.
- **Input**: `{ "data": ["A->B", "B->C"] }`
- **Output**:
  ```json
  {
    "user_id": "ashrita_24042024",
    "email_id": "ap0668@srmist.edu.in",
    "college_roll_number": "RA2311003020466",
    "hierarchies": [...],
    "invalid_entries": [],
    "duplicate_edges": [],
    "summary": { "total_trees": 1, "total_cycles": 0, "largest_tree_root": "A" }
  }
  ```

---

**Made by Ashrita**  
*RA2311003020466 | SRM Institute of Science and Technology*
