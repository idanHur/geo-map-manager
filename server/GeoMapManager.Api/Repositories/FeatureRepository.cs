using GeoMapManager.Api.Models;
using GeoMapManager.Api.Services;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GeoMapManager.Api.Repositories;

public interface IFeatureRepository<T> where T : IFeatureDocument
{
    Task<List<T>> GetAllAsync();
    Task<List<T>> InsertManyAsync(List<T> items);
    Task<bool> DeleteAsync(string id);
    Task<long> DeleteAllAsync();
}

/// <summary>MongoDB access for one collection of GeoJSON features.</summary>
public class FeatureRepository<T> : IFeatureRepository<T> where T : IFeatureDocument
{
    /// <summary>MongoDB "Can't extract geo keys": the 2dsphere index rejected the geometry.</summary>
    private const int InvalidGeometryCode = 16755;

    private readonly IMongoCollection<T> _collection;

    public FeatureRepository(IMongoCollection<T> collection)
    {
        _collection = collection;
        // 2dsphere index enables geospatial queries on the GeoJSON geometry.
        _collection.Indexes.CreateOne(new CreateIndexModel<T>(
            Builders<T>.IndexKeys.Geo2DSphere("geometry")));
    }

    public Task<List<T>> GetAllAsync() => _collection.Find(FilterDefinition<T>.Empty).ToListAsync();

    public async Task<List<T>> InsertManyAsync(List<T> items)
    {
        if (items.Count == 0) return items;
        try
        {
            await _collection.InsertManyAsync(items); // driver fills in Ids
        }
        catch (MongoBulkWriteException<T> ex) when (ex.WriteErrors.Any(e => e.Code == InvalidGeometryCode))
        {
            // Items before the invalid one are already stored: remove them so a save is all-or-nothing.
            await _collection.DeleteManyAsync(Builders<T>.Filter.In(x => x.Id, items.Select(i => i.Id)));
            throw new ValidationException("Invalid shape: polygon edges must not cross each other.");
        }
        return items;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _)) return false;
        var result = await _collection.DeleteOneAsync(Builders<T>.Filter.Eq("_id", ObjectId.Parse(id)));
        return result.DeletedCount > 0;
    }

    public async Task<long> DeleteAllAsync() =>
        (await _collection.DeleteManyAsync(FilterDefinition<T>.Empty)).DeletedCount;
}
