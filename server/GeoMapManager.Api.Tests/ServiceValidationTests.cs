using GeoMapManager.Api.Dtos;
using GeoMapManager.Api.Models;
using GeoMapManager.Api.Repositories;
using GeoMapManager.Api.Services;

namespace GeoMapManager.Api.Tests;

/// <summary>In-memory repository so services can be tested without MongoDB.</summary>
internal class FakeRepository<T> : IFeatureRepository<T> where T : IFeatureDocument
{
    public List<T> Stored { get; } = [];
    public Task<List<T>> GetAllAsync() => Task.FromResult(Stored.ToList());
    public Task<List<T>> InsertManyAsync(List<T> items)
    {
        foreach (var i in items) i.Id = Guid.NewGuid().ToString("N")[..24];
        Stored.AddRange(items);
        return Task.FromResult(items);
    }
    public Task<bool> DeleteAsync(string id) => Task.FromResult(Stored.RemoveAll(i => i.Id == id) > 0);
    public Task<long> DeleteAllAsync() { var n = Stored.Count; Stored.Clear(); return Task.FromResult((long)n); }
}

public class PolygonServiceTests
{
    private static PolygonDto Polygon(double[][][] coords, string type = "Polygon") =>
        new() { Geometry = new GeometryDto<double[][][]> { Type = type, Coordinates = coords } };

    private static readonly double[][][] Triangle = [[[34, 32], [35, 32], [35, 33], [34, 32]]];

    [Fact]
    public async Task Create_ValidPolygon_StoresAndReturnsId()
    {
        var repo = new FakeRepository<PolygonDocument>();
        var result = await new PolygonService(repo).CreateAsync([Polygon(Triangle)]);

        Assert.Single(repo.Stored);
        Assert.False(string.IsNullOrEmpty(result[0].Id));
    }

    [Fact]
    public async Task Create_UnclosedRing_Throws()
    {
        double[][][] open = [[[34, 32], [35, 32], [35, 33], [36, 34]]];
        await Assert.ThrowsAsync<ValidationException>(() =>
            new PolygonService(new FakeRepository<PolygonDocument>()).CreateAsync([Polygon(open)]));
    }

    [Fact]
    public async Task Create_TooFewVertices_Throws()
    {
        double[][][] line = [[[34, 32], [35, 32], [34, 32]]];
        await Assert.ThrowsAsync<ValidationException>(() =>
            new PolygonService(new FakeRepository<PolygonDocument>()).CreateAsync([Polygon(line)]));
    }

    [Fact]
    public async Task Create_WrongGeometryType_Throws()
    {
        await Assert.ThrowsAsync<ValidationException>(() =>
            new PolygonService(new FakeRepository<PolygonDocument>()).CreateAsync([Polygon(Triangle, "Point")]));
    }

    [Theory]
    [InlineData(181.0, 32.0)]   // longitude out of range
    [InlineData(35.0, 91.0)]    // latitude out of range
    public async Task Create_OutOfRangeVertex_Throws(double lon, double lat)
    {
        double[][][] ring = [[[34, 32], [lon, lat], [35, 33], [34, 32]]];
        await Assert.ThrowsAsync<ValidationException>(() =>
            new PolygonService(new FakeRepository<PolygonDocument>()).CreateAsync([Polygon(ring)]));
    }

    [Fact]
    public async Task Create_InvalidItem_StoresNothing()
    {
        var repo = new FakeRepository<PolygonDocument>();
        double[][][] open = [[[34, 32], [35, 32], [35, 33], [36, 34]]];
        await Assert.ThrowsAsync<ValidationException>(() =>
            new PolygonService(repo).CreateAsync([Polygon(Triangle), Polygon(open)]));
        Assert.Empty(repo.Stored);
    }
}

public class ObjectServiceTests
{
    private static ObjectDto Obj(double[] coords, string type = "Point", string symbol = "jeep") => new()
    {
        Geometry = new GeometryDto<double[]> { Type = type, Coordinates = coords },
        Properties = new ObjectPropertiesDto { Name = "Jeep 1", Symbol = symbol },
    };

    [Fact]
    public async Task Create_ValidPoint_KeepsSymbol()
    {
        var repo = new FakeRepository<ObjectDocument>();
        var result = await new ObjectService(repo).CreateAsync([Obj([34.78, 32.08])]);

        Assert.Equal("jeep", result[0].Properties.Symbol);
        Assert.Equal([34.78, 32.08], result[0].Geometry.Coordinates);
    }

    [Theory]
    [InlineData(181.0, 10.0)]   // longitude out of range
    [InlineData(10.0, -91.0)]   // latitude out of range
    public async Task Create_OutOfRangeCoordinates_Throws(double lon, double lat)
    {
        await Assert.ThrowsAsync<ValidationException>(() =>
            new ObjectService(new FakeRepository<ObjectDocument>()).CreateAsync([Obj([lon, lat])]));
    }

    [Fact]
    public async Task Create_WrongArity_Throws()
    {
        await Assert.ThrowsAsync<ValidationException>(() =>
            new ObjectService(new FakeRepository<ObjectDocument>()).CreateAsync([Obj([34.0])]));
    }

    [Fact]
    public async Task Create_WrongGeometryType_Throws()
    {
        await Assert.ThrowsAsync<ValidationException>(() =>
            new ObjectService(new FakeRepository<ObjectDocument>()).CreateAsync([Obj([34, 32], "Polygon")]));
    }

    [Fact]
    public async Task Delete_UnknownId_ReturnsFalse()
    {
        Assert.False(await new ObjectService(new FakeRepository<ObjectDocument>()).DeleteAsync("nope"));
    }
}
