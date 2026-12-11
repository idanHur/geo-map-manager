using GeoMapManager.Api.Dtos;
using GeoMapManager.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace GeoMapManager.Api.Controllers;

[Route("api/objects")]
public class ObjectsController(IFeatureService<ObjectDto> service)
    : FeaturesControllerBase<ObjectDto>(service);
