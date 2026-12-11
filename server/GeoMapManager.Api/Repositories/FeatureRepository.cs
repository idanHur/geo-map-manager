using GeoMapManager.Api.Models;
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
        if (items.Count > 0) await _collection.InsertManyAsync(items); // driver fills in Ids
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
