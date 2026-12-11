using GeoMapManager.Api.Dtos;
using GeoMapManager.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace GeoMapManager.Api.Controllers;

[Route("api/polygons")]
public class PolygonsController(IFeatureService<PolygonDto> service)
    : FeaturesControllerBase<PolygonDto>(service);
