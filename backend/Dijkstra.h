#ifndef DIJKSTRA_H
#define DIJKSTRA_H

#include "Graph.h"

#include <vector>

struct DijkstraResult {
    std::vector<int> path;
    int totalDistance;
    bool found;
};

DijkstraResult dijkstraShortestPath(const Graph& graph, int start, int end);

#endif
