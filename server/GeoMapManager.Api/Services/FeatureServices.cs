using GeoMapManager.Api.Dtos;
using GeoMapManager.Api.Models;
using GeoMapManager.Api.Repositories;

namespace GeoMapManager.Api.Services;

/// <summary>Business logic and DTO/model mapping for a feature type.</summary>
public interface IFeatureService<TDto>
{
    Task<List<TDto>> GetAllAsync();
    /// <summary>Validates and stores new features; returns them with server-assigned Ids.</summary>
    Task<List<TDto>> CreateAsync(List<TDto> items);
    Task<bool> DeleteAsync(string id);
    Task<long> DeleteAllAsync();
}

/// <summary>Thrown for invalid client input; mapped to HTTP 400.</summary>
public class ValidationException(string message) : Exception(message);

internal static class Coordinates
{
    public static bool InRange(double lon, double lat) => Math.Abs(lon) <= 180 && Math.Abs(lat) <= 90;
}

public class PolygonService(IFeatureRepository<PolygonDocument> repo) : IFeatureService<PolygonDto>
{
    public async Task<List<PolygonDto>> GetAllAsync() => (await repo.GetAllAsync()).Select(ToDto).ToList();

    public async Task<List<PolygonDto>> CreateAsync(List<PolygonDto> items)
    {
        foreach (var p in items)
        {
            var ring = p.Geometry.Coordinates;
            if (p.Geometry.Type != "Polygon" || ring.Length != 1 || ring[0].Length < 4 ||
                ring[0].Any(c => c.Length != 2) || !ring[0][0].SequenceEqual(ring[0][^1]))
                throw new ValidationException("Polygon must be a closed ring of at least 3 [lon, lat] vertices.");
            if (!ring[0].All(c => Coordinates.InRange(c[0], c[1])))
                throw new ValidationException("Polygon vertices must have valid [lon, lat] values.");
        }

        var docs = items.Select(p => new PolygonDocument
        {
            Geometry = new Geometry<double[][][]> { Type = "Polygon", Coordinates = p.Geometry.Coordinates },
            Properties = new PolygonProperties { Name = p.Properties.Name },
        }).ToList();
        return (await repo.InsertManyAsync(docs)).Select(ToDto).ToList();
    }

    public Task<bool> DeleteAsync(string id) => repo.DeleteAsync(id);
    public Task<long> DeleteAllAsync() => repo.DeleteAllAsync();

    private static PolygonDto ToDto(PolygonDocument d) => new()
    {
        Id = d.Id,
        Geometry = new GeometryDto<double[][][]> { Type = d.Geometry.Type, Coordinates = d.Geometry.Coordinates },
        Properties = new PolygonPropertiesDto { Name = d.Properties.Name },
    };
}

public class ObjectService(IFeatureRepository<ObjectDocument> repo) : IFeatureService<ObjectDto>
{
    public async Task<List<ObjectDto>> GetAllAsync() => (await repo.GetAllAsync()).Select(ToDto).ToList();

    public async Task<List<ObjectDto>> CreateAsync(List<ObjectDto> items)
    {
        foreach (var o in items)
        {
            var c = o.Geometry.Coordinates;
            if (o.Geometry.Type != "Point" || c.Length != 2 || !Coordinates.InRange(c[0], c[1]))
                throw new ValidationException("Object must be a Point with valid [lon, lat].");
        }

        var docs = items.Select(o => new ObjectDocument
        {
            Geometry = new Geometry<double[]> { Type = "Point", Coordinates = o.Geometry.Coordinates },
            Properties = new ObjectProperties { Name = o.Properties.Name, Symbol = o.Properties.Symbol },
        }).ToList();
        return (await repo.InsertManyAsync(docs)).Select(ToDto).ToList();
    }

    public Task<bool> DeleteAsync(string id) => repo.DeleteAsync(id);
    public Task<long> DeleteAllAsync() => repo.DeleteAllAsync();

    private static ObjectDto ToDto(ObjectDocument d) => new()
    {
        Id = d.Id,
        Geometry = new GeometryDto<double[]> { Type = d.Geometry.Type, Coordinates = d.Geometry.Coordinates },
        Properties = new ObjectPropertiesDto { Name = d.Properties.Name, Symbol = d.Properties.Symbol },
    };
}
