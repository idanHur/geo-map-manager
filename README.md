# GeoMapManager

Client/server app for managing polygons and objects (markers / custom symbols) on an interactive map.

- **Client** – React + TypeScript (Vite), Leaflet / react-leaflet, leaflet-draw
- **Server** – ASP.NET Core 8 Web API (Controller → Service → Repository)
- **Database** – MongoDB, features stored as GeoJSON (2dsphere index on `geometry`)

## Run with Docker

```bash
docker compose up -d --build   # MongoDB + API + client
```

Open http://localhost:8080. Stop with `docker compose down` (data is kept in a volume).

## Run for development

```bash
docker compose up -d mongo                  # MongoDB on :27017
cd server/GeoMapManager.Api && dotnet run   # API on http://localhost:5000 (Swagger at /swagger)
cd client && npm install && npm run dev     # UI on http://localhost:5173
```

Server tests: `cd server/GeoMapManager.Api.Tests && dotnet test` (service validation, no MongoDB needed).

## Usage

- **Polygon → Add**: click the map to add vertices, click the first point to close. Drafts are orange/dashed.
- **Objects**: pick a symbol (Marker, Jeep, Tank, Helicopter), press **Add**, click the map. Drafts are semi-transparent.
- **Save** POSTs the drafts; the Map Data table (Object / Lat / Lon) shows saved objects.
- **Delete**: click a polygon/object to select it, then Delete. With nothing selected it deletes all (after a confirm).

## REST API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/polygons`, `/api/objects` | List |
| POST | same | Create a list of features; returns them with ids |
| DELETE | `/api/{polygons\|objects}/{id}` | Delete one |
| DELETE | `/api/{polygons\|objects}` | Delete all |

Features are GeoJSON `Feature`s; coordinates are `[lon, lat]`. Objects carry `properties.symbol`.

## Layout

```
server/GeoMapManager.Api  Controllers/ Services/ Repositories/ Models/ (DB) Dtos/ (API)
client/src                api/ hooks/ components/ symbols/ types/ utils/
```
