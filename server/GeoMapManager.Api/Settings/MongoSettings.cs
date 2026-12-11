namespace GeoMapManager.Api.Settings;

/// <summary>Bound from the "Mongo" section of appsettings.json.</summary>
public class MongoSettings
{
    public string ConnectionString { get; set; } = "mongodb://localhost:27017";
    public string Database { get; set; } = "geomap";
    public string PolygonsCollection { get; set; } = "polygons";
    public string ObjectsCollection { get; set; } = "objects";
}
