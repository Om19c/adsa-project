// --- 1. Graph Data Definition ---
const cities = {
    "Delhi": { lat: 28.7041, lng: 77.1025 },
    "Mumbai": { lat: 19.0760, lng: 72.8777 },
    "Bangalore": { lat: 12.9716, lng: 77.5946 },
    "Chennai": { lat: 13.0827, lng: 80.2707 },
    "Kolkata": { lat: 22.5726, lng: 88.3639 },
    "Hyderabad": { lat: 17.3850, lng: 78.4867 },
    "Ahmedabad": { lat: 23.0225, lng: 72.5714 },
    "Pune": { lat: 18.5204, lng: 73.8567 },
    "Jaipur": { lat: 26.9124, lng: 75.7873 },
    "Lucknow": { lat: 26.8467, lng: 80.9462 },
    "Bhopal": { lat: 23.2599, lng: 77.4126 },
    "Nagpur": { lat: 21.1458, lng: 79.0882 },
    "Patna": { lat: 25.5941, lng: 85.1376 },
    "Bhubaneswar": { lat: 20.2961, lng: 85.8245 },
    "Kochi": { lat: 9.9312, lng: 76.2673 },
    "Visakhapatnam": { lat: 17.6868, lng: 83.2185 },
    "Guwahati": { lat: 26.1445, lng: 91.7362 },
    "Srinagar": { lat: 34.0837, lng: 74.7973 },
    "Chandigarh": { lat: 30.7333, lng: 76.7794 },
    "Surat": { lat: 21.1702, lng: 72.8311 }
};

// Edges with weights (distances in km roughly)
const graph = {
    "Delhi": { "Chandigarh": 250, "Jaipur": 280, "Lucknow": 550, "Bhopal": 750 },
    "Chandigarh": { "Delhi": 250, "Srinagar": 560 },
    "Srinagar": { "Chandigarh": 560 },
    "Jaipur": { "Delhi": 280, "Ahmedabad": 670, "Lucknow": 570 },
    "Lucknow": { "Delhi": 550, "Jaipur": 570, "Patna": 500, "Bhopal": 600 },
    "Patna": { "Lucknow": 500, "Kolkata": 580, "Guwahati": 900 },
    "Guwahati": { "Patna": 900, "Kolkata": 1000 },
    "Kolkata": { "Patna": 580, "Guwahati": 1000, "Bhubaneswar": 440 },
    "Bhubaneswar": { "Kolkata": 440, "Visakhapatnam": 440 },
    "Visakhapatnam": { "Bhubaneswar": 440, "Hyderabad": 620, "Chennai": 800 },
    "Chennai": { "Visakhapatnam": 800, "Bangalore": 350, "Hyderabad": 630, "Kochi": 690 },
    "Kochi": { "Chennai": 690, "Bangalore": 550 },
    "Bangalore": { "Chennai": 350, "Kochi": 550, "Hyderabad": 570, "Pune": 840 },
    "Hyderabad": { "Bangalore": 570, "Chennai": 630, "Visakhapatnam": 620, "Nagpur": 500, "Pune": 590 },
    "Nagpur": { "Hyderabad": 500, "Bhopal": 350, "Pune": 700 },
    "Bhopal": { "Delhi": 750, "Lucknow": 600, "Nagpur": 350, "Ahmedabad": 600 },
    "Ahmedabad": { "Jaipur": 670, "Bhopal": 600, "Surat": 260 },
    "Surat": { "Ahmedabad": 260, "Mumbai": 280 },
    "Mumbai": { "Surat": 280, "Pune": 150 },
    "Pune": { "Mumbai": 150, "Nagpur": 700, "Hyderabad": 590, "Bangalore": 840 }
};

// --- 2. Leaflet Map Initialization ---
// Centered roughly on India
const map = L.map('map', {
    zoomControl: false // Custom position if needed, or hide
}).setView([20.5937, 78.9629], 5);

// Add custom zoom control to bottom right
L.control.zoom({
    position: 'bottomright'
}).addTo(map);

// Add tile layer (using CartoDB Dark Matter for a sleek look)
const tileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
}).addTo(map);

// Storage for map elements
const markers = {};
const edges = [];
let shortestPathLines = [];

// --- 3. Render Initial Graph on Map ---
function drawGraph() {
    // Draw all edges first (so they are under nodes)
    const drawnEdges = new Set();
    
    for (const city in graph) {
        for (const neighbor in graph[city]) {
            // Prevent drawing the same line twice (A->B and B->A)
            const edgeKey = [city, neighbor].sort().join('-');
            if (!drawnEdges.has(edgeKey)) {
                drawnEdges.add(edgeKey);
                
                const latlngs = [
                    [cities[city].lat, cities[city].lng],
                    [cities[neighbor].lat, cities[neighbor].lng]
                ];
                
                const polyline = L.polyline(latlngs, {
                    color: '#334155', // muted gray
                    weight: 2,
                    opacity: 0.6,
                    dashArray: '5, 5'
                }).addTo(map);
                
                edges.push(polyline);
            }
        }
    }

    // Custom glowing icon
    const createCustomIcon = (cityName) => {
        return L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: #388e75; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 10px #388e75;"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        });
    };

    // Draw all nodes
    for (const city in cities) {
        const marker = L.marker([cities[city].lat, cities[city].lng], {
            icon: createCustomIcon(city)
        }).addTo(map);
        
        marker.bindTooltip(city, {
            permanent: true,
            direction: 'top',
            className: 'city-tooltip',
            offset: [0, -10]
        });
        
        markers[city] = marker;
    }
}

// Add some CSS dynamically for the tooltips
const style = document.createElement('style');
style.innerHTML = `
    .city-tooltip {
        background-color: rgba(15, 23, 42, 0.8) !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        color: #f8fafc !important;
        font-family: 'Inter', sans-serif !important;
        font-weight: 500 !important;
        border-radius: 4px !important;
        box-shadow: 0 4px 6px rgba(0,0,0,0.3) !important;
    }
    .city-tooltip::before {
        border-top-color: rgba(15, 23, 42, 0.8) !important;
    }
`;
document.head.appendChild(style);

drawGraph();

// --- 4. Populate Dropdowns ---
const sourceSelect = document.getElementById('source');
const destSelect = document.getElementById('destination');

Object.keys(cities).sort().forEach(city => {
    sourceSelect.add(new Option(city, city));
    destSelect.add(new Option(city, city));
});

// --- 5. Dijkstra's Algorithm ---
class PriorityQueue {
    constructor() {
        this.values = [];
    }
    enqueue(val, priority) {
        this.values.push({ val, priority });
        this.sort();
    }
    dequeue() {
        return this.values.shift();
    }
    sort() {
        this.values.sort((a, b) => a.priority - b.priority);
    }
    isEmpty() {
        return this.values.length === 0;
    }
}

function dijkstra(start, finish, graphData) {
    const nodes = new PriorityQueue();
    const distances = {};
    const previous = {};
    let path = []; // to return at end
    let smallest;

    // Build initial state
    for (let vertex in graphData) {
        if (vertex === start) {
            distances[vertex] = 0;
            nodes.enqueue(vertex, 0);
        } else {
            distances[vertex] = Infinity;
            nodes.enqueue(vertex, Infinity);
        }
        previous[vertex] = null;
    }

    // As long as there is something to visit
    while (!nodes.isEmpty()) {
        smallest = nodes.dequeue().val;

        if (smallest === finish) {
            // We are done, build path to return
            while (previous[smallest]) {
                path.push(smallest);
                smallest = previous[smallest];
            }
            break;
        }

        if (smallest || distances[smallest] !== Infinity) {
            for (let neighbor in graphData[smallest]) {
                // Find neighboring node
                let nextNode = graphData[smallest][neighbor];
                // Calculate new distance to neighboring node
                let candidate = distances[smallest] + nextNode;
                let nextNeighbor = neighbor;
                
                if (candidate < distances[nextNeighbor]) {
                    // Updating new smallest distance to neighbor
                    distances[nextNeighbor] = candidate;
                    // Updating previous - How we got to neighbor
                    previous[nextNeighbor] = smallest;
                    // Enqueue in priority queue with new priority
                    nodes.enqueue(nextNeighbor, candidate);
                }
            }
        }
    }
    
    // Calculate actual original distance since modified graph might have inflated weights
    let actualDistance = 0;
    const finalPath = path.concat(start).reverse();
    if(distances[finish] !== Infinity) {
        for(let i=0; i<finalPath.length-1; i++) {
            actualDistance += graph[finalPath[i]][finalPath[i+1]];
        }
    }

    return {
        path: finalPath,
        distance: distances[finish] !== Infinity ? actualDistance : Infinity
    };
}

function getRoutes(start, finish) {
    // Best Route
    const bestRoute = dijkstra(start, finish, graph);
    
    // Alternative 1 (Penalize best route edges)
    const graphAlt1 = JSON.parse(JSON.stringify(graph));
    if(bestRoute.path.length > 1) {
        for(let i=0; i<bestRoute.path.length-1; i++) {
            let u = bestRoute.path[i];
            let v = bestRoute.path[i+1];
            if(graphAlt1[u] && graphAlt1[u][v]) graphAlt1[u][v] *= 3;
            if(graphAlt1[v] && graphAlt1[v][u]) graphAlt1[v][u] *= 3;
        }
    }
    const altRoute1 = dijkstra(start, finish, graphAlt1);

    // Alternative 2 (Penalize best and alt1 edges)
    const graphAlt2 = JSON.parse(JSON.stringify(graphAlt1));
    if(altRoute1.distance !== Infinity && altRoute1.path.length > 1) {
        for(let i=0; i<altRoute1.path.length-1; i++) {
            let u = altRoute1.path[i];
            let v = altRoute1.path[i+1];
            if(graphAlt2[u] && graphAlt2[u][v]) graphAlt2[u][v] *= 3;
            if(graphAlt2[v] && graphAlt2[v][u]) graphAlt2[v][u] *= 3;
        }
    }
    const altRoute2 = dijkstra(start, finish, graphAlt2);

    return {
        best: bestRoute,
        alt1: altRoute1.distance !== Infinity && altRoute1.path.join() !== bestRoute.path.join() ? altRoute1 : null,
        alt2: altRoute2.distance !== Infinity && altRoute2.path.join() !== bestRoute.path.join() && (!altRoute1 || altRoute2.path.join() !== altRoute1.path.join()) ? altRoute2 : null
    };
}

// --- 6. UI Interaction & Animation ---
document.getElementById('find-path-btn').addEventListener('click', () => {
    const start = sourceSelect.value;
    const end = destSelect.value;

    if (!start || !end) {
        alert('Please select both a source and a destination.');
        return;
    }

    if (start === end) {
        alert('Source and destination cannot be the same.');
        return;
    }

    // Clear previous path
    shortestPathLines.forEach(line => map.removeLayer(line));
    shortestPathLines = [];
    
    // Reset marker styles
    for(let city in markers) {
        markers[city].setIcon(L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: #388e75; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 10px #388e75;"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        }));
    }

    const routes = getRoutes(start, end);
    
    if (routes.best.distance === Infinity) {
        alert('No path found between these cities.');
        return;
    }

    // Draw alternative paths in gray
    const drawAltPath = (altPathArray) => {
        const latlngs = altPathArray.map(city => [cities[city].lat, cities[city].lng]);
        const line = L.polyline(latlngs, {
            color: '#64748b', // Light gray for alternatives
            weight: 4,
            opacity: 0.7,
            dashArray: '10, 10'
        }).addTo(map);
        shortestPathLines.push(line);
    };

    if (routes.alt2) drawAltPath(routes.alt2.path);
    if (routes.alt1) drawAltPath(routes.alt1.path);

    // Animate best path
    animatePath(routes.best.path, routes.best.distance);
});

function animatePath(pathNodes, totalDistance) {
    // Show result container
    const resultContainer = document.getElementById('result-container');
    const distanceEl = document.getElementById('total-distance');
    const pathContainer = document.getElementById('route-path');
    
    resultContainer.classList.remove('hidden');
    distanceEl.innerText = `${totalDistance} km`;
    
    // Build path HTML with distances between cities
    pathContainer.innerHTML = '';
    pathNodes.forEach((node, index) => {
        const nodeEl = document.createElement('div');
        nodeEl.className = 'route-node';
        nodeEl.innerText = node;
        pathContainer.appendChild(nodeEl);
        
        if (index < pathNodes.length - 1) {
            const connector = document.createElement('div');
            connector.className = 'route-node-connector';
            
            // Add distance label to connector
            const dist = graph[pathNodes[index]][pathNodes[index+1]];
            const distLabel = document.createElement('span');
            distLabel.style.fontSize = '0.75rem';
            distLabel.style.color = '#94a3b8';
            distLabel.style.marginLeft = '8px';
            distLabel.innerText = `${dist} km`;
            
            connector.appendChild(distLabel);
            pathContainer.appendChild(connector);
        }
    });

    // Animate lines on map
    let i = 0;
    
    // Highlight start node
    markers[pathNodes[0]].setIcon(L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #5ebea3; width: 16px; height: 16px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 15px #5ebea3;"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    }));

    function drawNextSegment() {
        if (i >= pathNodes.length - 1) {
            // Highlight end node
            markers[pathNodes[pathNodes.length - 1]].setIcon(L.divIcon({
                className: 'custom-div-icon',
                html: `<div style="background-color: #d96c75; width: 16px; height: 16px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 15px #d96c75;"></div>`,
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            }));
            
            // Adjust map view to fit the path
            const group = new L.featureGroup(shortestPathLines);
            map.fitBounds(group.getBounds(), { padding: [50, 50] });
            return;
        }

        const currentCity = pathNodes[i];
        const nextCity = pathNodes[i + 1];
        
        const latlngs = [
            [cities[currentCity].lat, cities[currentCity].lng],
            [cities[nextCity].lat, cities[nextCity].lng]
        ];

        // Highlight intermediate nodes
        if (i > 0) {
            markers[currentCity].setIcon(L.divIcon({
                className: 'custom-div-icon',
                html: `<div style="background-color: #4adbc8; width: 14px; height: 14px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 12px #4adbc8;"></div>`,
                iconSize: [14, 14],
                iconAnchor: [7, 7]
            }));
        }

        // Draw animated polyline for best route
        const line = L.polyline(latlngs, {
            color: '#4adbc8',
            weight: 6,
            opacity: 1.0,
            className: 'path-line-animate'
        }).addTo(map);
        
        shortestPathLines.push(line);
        
        i++;
        setTimeout(drawNextSegment, 400); // Animation delay
    }

    drawNextSegment();
}

// Add CSS for polyline animation
const animStyle = document.createElement('style');
animStyle.innerHTML = `
    .path-line-animate {
        stroke-dasharray: 1000;
        stroke-dashoffset: 1000;
        animation: dash 1s linear forwards;
    }
    @keyframes dash {
        to {
            stroke-dashoffset: 0;
        }
    }
`;
document.head.appendChild(animStyle);
