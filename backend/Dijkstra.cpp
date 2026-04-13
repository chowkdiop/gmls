#include "Dijkstra.h"

#include <algorithm>
#include <functional>
#include <limits>
#include <map>
#include <queue>
#include <vector>

DijkstraResult dijkstraShortestPath(const Graph& graph, int start, int end) {
    DijkstraResult result;
    result.totalDistance = 0;
    result.found = false;

    if (!graph.hasNode(start) || !graph.hasNode(end)) {
        return result;
    }

    const std::map<int, std::vector<Edge>>& adjacencyList = graph.getAdjacencyList();
    const int INF = std::numeric_limits<int>::max();

    std::map<int, int> distance;
    std::map<int, int> previous;

    for (std::map<int, Node>::const_iterator it = graph.getNodes().begin();
         it != graph.getNodes().end();
         ++it) {
        distance[it->first] = INF;
        previous[it->first] = -1;
    }

    distance[start] = 0;

    typedef std::pair<int, int> DistanceNodePair;
    std::priority_queue<DistanceNodePair,
                        std::vector<DistanceNodePair>,
                        std::greater<DistanceNodePair> > pq;

    pq.push(std::make_pair(0, start));

    while (!pq.empty()) {
        int currentDistance = pq.top().first;
        int currentNode = pq.top().second;
        pq.pop();

        if (currentDistance > distance[currentNode]) {
            continue;
        }

        if (currentNode == end) {
            break;
        }

        std::map<int, std::vector<Edge>>::const_iterator neighborsIt = adjacencyList.find(currentNode);
        if (neighborsIt == adjacencyList.end()) {
            continue;
        }

        const std::vector<Edge>& neighbors = neighborsIt->second;
        for (std::size_t i = 0; i < neighbors.size(); ++i) {
            int nextNode = neighbors[i].destination;
            int weight = neighbors[i].weight;

            if (distance[currentNode] != INF && distance[currentNode] + weight < distance[nextNode]) {
                distance[nextNode] = distance[currentNode] + weight;
                previous[nextNode] = currentNode;
                pq.push(std::make_pair(distance[nextNode], nextNode));
            }
        }
    }

    if (distance[end] == INF) {
        return result;
    }

    std::vector<int> reversePath;
    for (int at = end; at != -1; at = previous[at]) {
        reversePath.push_back(at);
    }

    std::reverse(reversePath.begin(), reversePath.end());
    result.path = reversePath;
    result.totalDistance = distance[end];
    result.found = true;

    return result;
}
