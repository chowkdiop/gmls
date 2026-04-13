#ifndef GRAPH_H
#define GRAPH_H

#include <map>
#include <string>
#include <vector>

struct Node {
    int id;
    std::string name;
};

struct Edge {
    int destination;
    int weight;
};

class Graph {
public:
    void addNode(int id, const std::string& name);
    void addEdge(int source, int destination, int weight);
    bool updateEdgeWeight(int source, int destination, int newWeight);

    bool hasNode(int id) const;
    const std::map<int, std::vector<Edge>>& getAdjacencyList() const;
    const std::map<int, Node>& getNodes() const;

private:
    std::map<int, Node> nodes;
    std::map<int, std::vector<Edge>> adjacencyList;
};

#endif
