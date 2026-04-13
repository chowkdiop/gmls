let graphData = null;

const startSelect = document.getElementById("startSelect");
const endSelect = document.getElementById("endSelect");
const roadsBody = document.getElementById("roadsBody");
const updateRoadsBtn = document.getElementById("updateRoadsBtn");
const findRouteBtn = document.getElementById("findRouteBtn");
const pathText = document.getElementById("pathText");
const distanceText = document.getElementById("distanceText");
const statusMessage = document.getElementById("statusMessage");
const graphCanvas = document.getElementById("graphCanvas");

let lastRouteNodeIds = [];

function getNodeNameById(id) {
  const node = graphData.nodes.find((n) => n.id === id);
  return node ? node.name : `Node ${id}`;
}

function getNodeIdByName(name) {
  const node = graphData.nodes.find((n) => n.name === name);
  return node ? node.id : null;
}

function buildNodePositions() {
  const width = 820;
  const height = 420;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 145;
  const positions = {};
  const total = graphData.nodes.length;

  graphData.nodes.forEach((node, index) => {
    const angle = (2 * Math.PI * index) / total - Math.PI / 2;
    positions[node.id] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    };
  });

  return positions;
}

function getEdgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function drawGraph(routeNodeIds = []) {
  if (!graphData) {
    return;
  }

  const positions = buildNodePositions();
  graphCanvas.innerHTML = "";

  const routeEdgeSet = new Set();
  for (let i = 0; i < routeNodeIds.length - 1; i += 1) {
    routeEdgeSet.add(getEdgeKey(routeNodeIds[i], routeNodeIds[i + 1]));
  }

  graphData.roads.forEach((road) => {
    const source = positions[road.source];
    const destination = positions[road.destination];
    if (!source || !destination) {
      return;
    }

    const isRouteEdge = routeEdgeSet.has(getEdgeKey(road.source, road.destination));

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(source.x));
    line.setAttribute("y1", String(source.y));
    line.setAttribute("x2", String(destination.x));
    line.setAttribute("y2", String(destination.y));
    line.setAttribute("stroke", isRouteEdge ? "#e53935" : "#4b6cb7");
    line.setAttribute("stroke-width", isRouteEdge ? "4" : "2");
    graphCanvas.appendChild(line);

    const midX = (source.x + destination.x) / 2;
    const midY = (source.y + destination.y) / 2;
    const weightText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    weightText.setAttribute("x", String(midX + 5));
    weightText.setAttribute("y", String(midY - 5));
    weightText.setAttribute("font-size", "13");
    weightText.setAttribute("fill", "#1c355e");
    weightText.textContent = String(road.weight);
    graphCanvas.appendChild(weightText);
  });

  graphData.nodes.forEach((node) => {
    const position = positions[node.id];

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", String(position.x));
    circle.setAttribute("cy", String(position.y));
    circle.setAttribute("r", "22");
    circle.setAttribute("fill", "#eef3ff");
    circle.setAttribute("stroke", "#1c4cbe");
    circle.setAttribute("stroke-width", "2");
    graphCanvas.appendChild(circle);

    const idText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    idText.setAttribute("x", String(position.x));
    idText.setAttribute("y", String(position.y + 4));
    idText.setAttribute("text-anchor", "middle");
    idText.setAttribute("font-size", "13");
    idText.setAttribute("font-weight", "700");
    idText.setAttribute("fill", "#113177");
    idText.textContent = String(node.id);
    graphCanvas.appendChild(idText);

    const nameText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    nameText.setAttribute("x", String(position.x));
    nameText.setAttribute("y", String(position.y + 40));
    nameText.setAttribute("text-anchor", "middle");
    nameText.setAttribute("font-size", "12");
    nameText.setAttribute("fill", "#2d2d2d");
    nameText.textContent = node.name;
    graphCanvas.appendChild(nameText);
  });
}

function populateDropdowns() {
  startSelect.innerHTML = "";
  endSelect.innerHTML = "";

  graphData.nodes.forEach((node) => {
    const option1 = document.createElement("option");
    option1.value = node.id;
    option1.textContent = `${node.id} - ${node.name}`;

    const option2 = document.createElement("option");
    option2.value = node.id;
    option2.textContent = `${node.id} - ${node.name}`;

    startSelect.appendChild(option1);
    endSelect.appendChild(option2);
  });
}

function populateRoadTable() {
  roadsBody.innerHTML = "";

  graphData.roads.forEach((road, index) => {
    const row = document.createElement("tr");
    const roadName = `${getNodeNameById(road.source)} -> ${getNodeNameById(road.destination)}`;

    row.innerHTML = `
      <td>${roadName}</td>
      <td>${road.weight}</td>
      <td>
        <input type="number" min="1" value="${road.weight}" data-road-index="${index}" />
      </td>
    `;
    roadsBody.appendChild(row);
  });
}

function updateRoadWeightsFromInputs() {
  const inputs = roadsBody.querySelectorAll("input[type='number']");
  let changedCount = 0;

  inputs.forEach((input) => {
    const index = Number(input.dataset.roadIndex);
    const newWeight = Number(input.value);
    const oldWeight = graphData.roads[index].weight;

    if (!Number.isFinite(newWeight) || newWeight <= 0) {
      input.value = oldWeight;
      return;
    }

    if (newWeight !== oldWeight) {
      graphData.roads[index].weight = newWeight;
      changedCount += 1;
    }
  });

  populateRoadTable();
  drawGraph(lastRouteNodeIds);
  return changedCount;
}

async function saveRoadsToBackend() {
  try {
    const response = await fetch("/api/update-roads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roads: graphData.roads })
    });

    if (!response.ok) {
      throw new Error("Failed to save roads");
    }
  } catch (error) {
    throw new Error("Could not update roads in backend.");
  }
}

async function handleUpdateRoadsClick() {
  if (!graphData) {
    statusMessage.textContent = "Graph not loaded yet.";
    return;
  }

  const changedCount = updateRoadWeightsFromInputs();
  try {
    await saveRoadsToBackend();
    statusMessage.textContent = `Updated ${changedCount} road weight(s) and saved to data.json`;
  } catch (error) {
    statusMessage.textContent = error.message;
  }
}

async function handleFindRouteClick() {
  const startId = Number(startSelect.value);
  const endId = Number(endSelect.value);

  if (!startId || !endId) {
    statusMessage.textContent = "Please select both start and destination.";
    return;
  }

  if (startId === endId) {
    statusMessage.textContent = "Start and destination should be different.";
    return;
  }

  try {
    // Ensure current UI edits are saved before route calculation.
    updateRoadWeightsFromInputs();
    await saveRoadsToBackend();

    const response = await fetch("/api/find-route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start: startId, end: endId })
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Route calculation failed");
    }

    if (!result.found) {
      pathText.textContent = "No path found";
      distanceText.textContent = "-";
      lastRouteNodeIds = [];
      drawGraph(lastRouteNodeIds);
      statusMessage.textContent = "No route found for selected locations.";
      return;
    }

    pathText.textContent = result.shortest_path.join(" -> ");
    distanceText.textContent = String(result.total_distance);
    lastRouteNodeIds = result.shortest_path
      .map((name) => getNodeIdByName(name))
      .filter((id) => id !== null);
    drawGraph(lastRouteNodeIds);
    statusMessage.textContent = "Route calculated successfully.";
  } catch (error) {
    statusMessage.textContent = error.message;
  }
}

async function loadDataJson() {
  try {
    const response = await fetch("/api/data");
    if (!response.ok) {
      throw new Error("Failed to load data.json");
    }

    graphData = await response.json();
    populateDropdowns();
    populateRoadTable();
    drawGraph([]);
    statusMessage.textContent = "Graph loaded successfully.";
  } catch (error) {
    statusMessage.textContent = "Could not load data.json. Run from local server.";
  }
}

updateRoadsBtn.addEventListener("click", handleUpdateRoadsClick);
findRouteBtn.addEventListener("click", handleFindRouteClick);

loadDataJson();
