using System.ComponentModel.DataAnnotations;

namespace GeoMapManager.Api.Dtos;

/// <summary>API contract for a GeoJSON geometry. Kept separate from the DB model.</summary>
public class GeometryDto<TCoordinates>
{
    [Required] public string Type { get; set; } = string.Empty;
    [Required] public TCoordinates Coordinates { get; set; } = default!;
}

public class PolygonDto
{
    /// <summary>Null on create; set by the server.</summary>
    public string? Id { get; set; }
    public string Type { get; set; } = "Feature";
    [Required] public GeometryDto<double[][][]> Geometry { get; set; } = new();
    public PolygonPropertiesDto Properties { get; set; } = new();
}

public class PolygonPropertiesDto
{
    public string Name { get; set; } = string.Empty;
}

public class ObjectDto
{
    public string? Id { get; set; }
    public string Type { get; set; } = "Feature";
    [Required] public GeometryDto<double[]> Geometry { get; set; } = new();
    public ObjectPropertiesDto Properties { get; set; } = new();
}

public class ObjectPropertiesDto
{
    public string Name { get; set; } = string.Empty;
    public string Symbol { get; set; } = "marker";
}
