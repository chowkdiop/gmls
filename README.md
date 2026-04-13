# Dynamic Navigation System (College Mini Project)

Simple Google Maps-style navigation demo using:
- C++ backend (`Graph + Dijkstra`)
- HTML/CSS/Vanilla JS frontend
- JSON file exchange (`data.json`, `result.json`)
- Tiny Node.js server for integration

## Project Structure

```text
navigation-project/
  backend/
    main.cpp
    Graph.h
    Graph.cpp
    Dijkstra.h
    Dijkstra.cpp
    nav_app(.exe)   <- generated after compile
  frontend/
    index.html
    style.css
    script.js
  data.json
  result.json
  server.js
  README.md
```

## Compile Backend (g++)

Run from `navigation-project`:

```bash
g++ backend/main.cpp backend/Graph.cpp backend/Dijkstra.cpp -o backend/nav_app
```

On Windows, this creates `backend/nav_app.exe`.

## Run Backend Directly (optional)

```bash
backend/nav_app 1 6
```

This reads `data.json` and writes `result.json`.

## Run Full Project (Frontend + Backend Integration)

1. Compile backend first (command above).
2. Start server:

```bash
node server.js
```

3. Open browser:

[http://localhost:3000](http://localhost:3000)

## How It Works

1. Frontend loads nodes/roads from `/api/data`.
2. User edits road weights in table.
3. **Update Roads** saves new weights to `data.json` via `/api/update-roads`.
4. **Find Route** sends start/end to `/api/find-route`.
5. Server runs C++ program (`nav_app start end`).
6. C++ writes `result.json`; server returns result; UI displays:
   - shortest path
   - total distance

## Example Test Case

From UI:
- Start: `College Gate`
- Destination: `Bus Stop`

Try these two runs:
1. Keep default weights.
2. Increase weight of road `Library -> Cafeteria` from `5` to `50`, then click **Update Roads**, then **Find Route** again.

You should see a different shortest path due to dynamic weights.
