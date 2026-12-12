using GeoMapManager.Api.Dtos;
using GeoMapManager.Api.Models;
using GeoMapManager.Api.Repositories;
using GeoMapManager.Api.Services;
using GeoMapManager.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<MongoSettings>(builder.Configuration.GetSection("Mongo"));
builder.Services.AddSingleton<IMongoDatabase>(sp =>
{
    var s = sp.GetRequiredService<IOptions<MongoSettings>>().Value;
    return new MongoClient(s.ConnectionString).GetDatabase(s.Database);
});

// One repository per collection, one service per feature type.
builder.Services.AddSingleton<IFeatureRepository<PolygonDocument>>(sp =>
    new FeatureRepository<PolygonDocument>(sp.GetRequiredService<IMongoDatabase>()
        .GetCollection<PolygonDocument>(sp.GetRequiredService<IOptions<MongoSettings>>().Value.PolygonsCollection)));
builder.Services.AddSingleton<IFeatureRepository<ObjectDocument>>(sp =>
    new FeatureRepository<ObjectDocument>(sp.GetRequiredService<IMongoDatabase>()
        .GetCollection<ObjectDocument>(sp.GetRequiredService<IOptions<MongoSettings>>().Value.ObjectsCollection)));
builder.Services.AddSingleton<IFeatureService<PolygonDto>, PolygonService>();
builder.Services.AddSingleton<IFeatureService<ObjectDto>, ObjectService>();

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Allow the Vite dev client.
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins(builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:5173"])
     .AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.MapControllers();
app.Run();
