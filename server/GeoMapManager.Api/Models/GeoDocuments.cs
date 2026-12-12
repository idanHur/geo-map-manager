using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace GeoMapManager.Api.Models;

/// <summary>Common shape of every stored document: a GeoJSON Feature with an ObjectId key.</summary>
public interface IFeatureDocument
{
    string? Id { get; set; }
}

/// <summary>GeoJSON geometry. Coordinates follow the GeoJSON order: [longitude, latitude].</summary>
public class Geometry<TCoordinates>
{
    [BsonElement("type")] public string Type { get; set; } = string.Empty;
    [BsonElement("coordinates")] public TCoordinates Coordinates { get; set; } = default!;
}

/// <summary>A polygon feature. Coordinates: one linear ring of [lon, lat] positions.</summary>
[BsonIgnoreExtraElements]
public class PolygonDocument : IFeatureDocument
{
    [BsonId, BsonRepresentation(BsonType.ObjectId)] public string? Id { get; set; }
    [BsonElement("type")] public string Type { get; set; } = "Feature";
    [BsonElement("geometry")] public Geometry<double[][][]> Geometry { get; set; } = new();
    [BsonElement("properties")] public PolygonProperties Properties { get; set; } = new();
}

public class PolygonProperties
{
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
}

/// <summary>A point feature (a marker or a custom symbol such as a jeep).</summary>
[BsonIgnoreExtraElements]
public class ObjectDocument : IFeatureDocument
{
    [BsonId, BsonRepresentation(BsonType.ObjectId)] public string? Id { get; set; }
    [BsonElement("type")] public string Type { get; set; } = "Feature";
    [BsonElement("geometry")] public Geometry<double[]> Geometry { get; set; } = new();
    [BsonElement("properties")] public ObjectProperties Properties { get; set; } = new();
}

public class ObjectProperties
{
    [BsonElement("name")] public string Name { get; set; } = string.Empty;
    /// <summary>Symbol key understood by the client, e.g. "marker", "jeep".</summary>
    [BsonElement("symbol")] public string Symbol { get; set; } = "marker";
}
