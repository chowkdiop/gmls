#include "Graph.h"

void Graph::addNode(int id, const std::string& name) {
    nodes[id] = Node{id, name};
    if (adjacencyList.find(id) == adjacencyList.end()) {
        adjacencyList[id] = std::vector<Edge>();
    }
}

void Graph::addEdge(int source, int destination, int weight) {
    adjacencyList[source].push_back(Edge{destination, weight});
}

bool Graph::updateEdgeWeight(int source, int destination, int newWeight) {
    auto it = adjacencyList.find(source);
    if (it == adjacencyList.end()) {
        return false;
    }

    for (std::size_t i = 0; i < it->second.size(); ++i) {
        if (it->second[i].destination == destination) {
            it->second[i].weight = newWeight;
            return true;
        }
    }

    return false;
}

bool Graph::hasNode(int id) const {
    return nodes.find(id) != nodes.end();
}

const std::map<int, std::vector<Edge>>& Graph::getAdjacencyList() const {
    return adjacencyList;
}

const std::map<int, Node>& Graph::getNodes() const {
    return nodes;
}
