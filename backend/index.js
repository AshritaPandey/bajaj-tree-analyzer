const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- MANDATORY IDENTITY FIELDS ---
const USER_DETAILS = {
    user_id: "ashrita_24042024",
    email_id: "ap0668@srmist.edu.in",
    college_roll_number: "RA2311003020466"
};

/**
 * Validates edge format X->Y
 * - Must be A-Z -> A-Z
 * - No self-loops
 * - Non-empty
 */
const isValidEdge = (edge) => {
    if (typeof edge !== 'string') return false;
    const trimmed = edge.trim();
    if (!trimmed) return false;
    const regex = /^[A-Z]->[A-Z]$/;
    if (!regex.test(trimmed)) return false;
    
    const [p, c] = trimmed.split('->');
    return p !== c; // Invalid if self-loop
};

const processHierarchies = (data) => {
    const invalid_entries = [];
    const duplicate_edges_set = new Set();
    const seen_edges = new Set();
    
    const valid_input_edges = []; // Initial filter: valid format & not duplicate
    const final_processed_edges = []; // After Diamond Case filtering
    
    const global_childToParent = new Map();
    const global_allNodes = new Set();

    // 1. Initial Filtering: Valid Format & Duplicate Check
    data.forEach(item => {
        const trimmed = typeof item === 'string' ? item.trim() : "";
        
        if (!isValidEdge(item)) {
            invalid_entries.push(item);
            return;
        }

        if (seen_edges.has(trimmed)) {
            duplicate_edges_set.add(trimmed);
            return;
        }
        seen_edges.add(trimmed);
        
        valid_input_edges.push(trimmed);
    });

    // 2. Diamond Case Filtering & Graph Construction
    // Rule: First parent encountered wins. Others silently ignored.
    const adj = {};
    const inDegree = new Map();

    valid_input_edges.forEach(edge => {
        const [p, c] = edge.split('->');
        
        if (global_childToParent.has(c)) return; // Silently ignore diamond cases

        global_childToParent.set(c, p);
        final_processed_edges.push({ p, c });
        
        global_allNodes.add(p);
        global_allNodes.add(c);

        if (!adj[p]) adj[p] = [];
        adj[p].push(c);

        // Update in-degree for root detection
        inDegree.set(c, (inDegree.get(c) || 0) + 1);
        if (!inDegree.has(p)) inDegree.set(p, 0);
    });

    // 3. Component Grouping (Using undirected view of final_processed_edges)
    const undirectedAdj = {};
    global_allNodes.forEach(node => undirectedAdj[node] = []);
    final_processed_edges.forEach(({ p, c }) => {
        undirectedAdj[p].push(c);
        undirectedAdj[c].push(p);
    });

    const visitedGlobal = new Set();
    const hierarchies = [];

    global_allNodes.forEach(node => {
        if (!visitedGlobal.has(node)) {
            // Find all nodes in this isolated component
            const componentNodes = [];
            const q = [node];
            visitedGlobal.add(node);
            
            while(q.length > 0) {
                const curr = q.shift();
                componentNodes.push(curr);
                (undirectedAdj[curr] || []).forEach(neighbor => {
                    if (!visitedGlobal.has(neighbor)) {
                        visitedGlobal.add(neighbor);
                        q.push(neighbor);
                    }
                });
            }

            // 4. Process Component
            // Root = node with global in-degree of 0
            let possibleRoots = componentNodes.filter(n => (inDegree.get(n) || 0) === 0);
            
            let root;
            let isPureCycleFound = false;

            if (possibleRoots.length === 0) {
                // Pure Cycle: Use lexicographically smallest node among nodes in this component ONLY
                root = componentNodes.sort()[0];
                isPureCycleFound = true;
            } else {
                // Typical Tree: Pick lexicographically smallest if multiple roots
                root = possibleRoots.sort()[0];
            }

            // DFS for Cycle Detection & Tree Building
            const compVisited = new Set();
            const recStack = new Set();
            let hasCycle = isPureCycleFound;

            const checkCycle = (n) => {
                compVisited.add(n);
                recStack.add(n);
                for (const child of (adj[n] || [])) {
                    if (!compVisited.has(child)) {
                        if (checkCycle(child)) return true;
                    } else if (recStack.has(child)) {
                        return true;
                    }
                }
                recStack.delete(n);
                return false;
            };

            // Start cycle check from the chosen root
            // If the root doesn't lead to all nodes, check others (though undirected BFS handles connectivity)
            if (!hasCycle) {
                if (checkCycle(root)) {
                    hasCycle = true;
                } else {
                    // Check remaining nodes in component in case root was part of isolated forest branch (unlikely)
                    for (const cn of componentNodes) {
                        if (!compVisited.has(cn)) {
                            if (checkCycle(cn)) {
                                hasCycle = true;
                                break;
                            }
                        }
                    }
                }
            }

            if (hasCycle) {
                hierarchies.push({
                    root,
                    tree: {},
                    nodes: componentNodes,
                    has_cycle: true
                });
            } else {
                // Build Tree Object & Calculate Depth
                const buildNested = (n) => {
                    const treeObj = {};
                    (adj[n] || []).forEach(child => {
                        treeObj[child] = buildNested(child);
                    });
                    return treeObj;
                };

                const calcDepth = (n) => {
                    const children = adj[n] || [];
                    if (children.length === 0) return 1;
                    return 1 + Math.max(...children.map(calcDepth));
                };

                hierarchies.push({
                    root,
                    tree: { [root]: buildNested(root) },
                    depth: calcDepth(root)
                });
            }
        }
    });

    // 5. Final Summary Statistics
    const validTreesOnly = hierarchies.filter(h => !h.has_cycle);
    const total_trees = validTreesOnly.length;
    const total_cycles = hierarchies.length - total_trees;

    let largest_tree_root = "";
    if (validTreesOnly.length > 0) {
        // Sort by depth (desc), then root (asc)
        validTreesOnly.sort((a, b) => {
            if (b.depth !== a.depth) return b.depth - a.depth;
            return a.root.localeCompare(b.root);
        });
        largest_tree_root = validTreesOnly[0].root;
    }

    return {
        ...USER_DETAILS,
        hierarchies,
        invalid_entries,
        duplicate_edges: Array.from(duplicate_edges_set),
        summary: {
            total_trees,
            total_cycles,
            largest_tree_root
        }
    };
};

app.post('/bfhl', (req, res) => {
    const { data } = req.body;
    if (!data || !Array.isArray(data)) {
        return res.status(400).json({ is_success: false, message: "Request body must contain 'data' array" });
    }

    try {
        const result = processHierarchies(data);
        res.json(result);
    } catch (error) {
        console.error("Processing Error:", error);
        res.status(500).json({ is_success: false, message: "Internal server error" });
    }
});

// GET endpoint as required for health checks / simple responses
app.get('/bfhl', (req, res) => {
    res.status(200).json({ operation_code: 1 });
});

app.listen(PORT, () => {
    console.log(`Server optimized and running on port ${PORT}`);
});
