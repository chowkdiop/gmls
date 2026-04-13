#include "Dijkstra.h"
#include "Graph.h"

#include <cstdlib>
#include <fstream>
#include <iostream>
#include <map>
#include <regex>
#include <sstream>
#include <string>
#include <vector>

std::string readFileContent(const std::string& filePath) {
    std::ifstream inputFile(filePath.c_str());
    if (!inputFile.is_open()) {
        return "";
    }

    std::stringstream buffer;
    buffer << inputFile.rdbuf();
    return buffer.str();
}

bool loadGraphFromJson(const std::string& filePath, Graph& graph, std::map<int, std::string>& nodeNames) {
    std::string content = readFileContent(filePath);
    if (content.empty()) {
        return false;
    }

    std::regex nodeRegex("\\{\\s*\"id\"\\s*:\\s*(\\d+)\\s*,\\s*\"name\"\\s*:\\s*\"([^\"]+)\"\\s*\\}");
    std::regex roadRegex("\\{\\s*\"source\"\\s*:\\s*(\\d+)\\s*,\\s*\"destination\"\\s*:\\s*(\\d+)\\s*,\\s*\"weight\"\\s*:\\s*(\\d+)\\s*\\}");

    std::sregex_iterator nodeIt(content.begin(), content.end(), nodeRegex);
    std::sregex_iterator endIt;
    for (; nodeIt != endIt; ++nodeIt) {
        int id = std::atoi((*nodeIt)[1].str().c_str());
        std::string name = (*nodeIt)[2].str();
        graph.addNode(id, name);
        nodeNames[id] = name;
    }

    std::sregex_iterator roadIt(content.begin(), content.end(), roadRegex);
    for (; roadIt != endIt; ++roadIt) {
        int source = std::atoi((*roadIt)[1].str().c_str());
        int destination = std::atoi((*roadIt)[2].str().c_str());
        int weight = std::atoi((*roadIt)[3].str().c_str());

        // Add both directions to keep roads two-way in this mini project.
        graph.addEdge(source, destination, weight);
        graph.addEdge(destination, source, weight);
    }

    return !nodeNames.empty();
}

bool writeResultJson(const std::string& filePath, const DijkstraResult& result, const std::map<int, std::string>& nodeNames) {
    std::ofstream outputFile(filePath.c_str());
    if (!outputFile.is_open()) {
        return false;
    }

    outputFile << "{\n";
    outputFile << "  \"found\": " << (result.found ? "true" : "false") << ",\n";

    outputFile << "  \"shortest_path\": [";
    for (std::size_t i = 0; i < result.path.size(); ++i) {
        int nodeId = result.path[i];
        std::map<int, std::string>::const_iterator it = nodeNames.find(nodeId);
        std::string nodeName = (it != nodeNames.end()) ? it->second : ("Node " + std::to_string(nodeId));
        outputFile << "\"" << nodeName << "\"";
        if (i + 1 < result.path.size()) {
            outputFile << ", ";
        }
    }
    outputFile << "],\n";
    outputFile << "  \"total_distance\": " << result.totalDistance << "\n";
    outputFile << "}\n";

    return true;
}

int main(int argc, char* argv[]) {
    if (argc < 3) {
        std::cout << "Usage: nav_app <start_id> <end_id>" << std::endl;
        return 1;
    }

    int start = std::atoi(argv[1]);
    int end = std::atoi(argv[2]);

    Graph graph;
    std::map<int, std::string> nodeNames;

    if (!loadGraphFromJson("data.json", graph, nodeNames)) {
        std::cout << "Failed to load graph from data.json" << std::endl;
        return 1;
    }

    DijkstraResult result = dijkstraShortestPath(graph, start, end);

    if (!writeResultJson("result.json", result, nodeNames)) {
        std::cout << "Failed to write result.json" << std::endl;
        return 1;
    }

    if (!result.found) {
        std::cout << "No route found between nodes " << start << " and " << end << std::endl;
        return 0;
    }

    std::cout << "Route calculated and saved to result.json" << std::endl;
    std::cout << "Total Distance: " << result.totalDistance << std::endl;

    return 0;
}
