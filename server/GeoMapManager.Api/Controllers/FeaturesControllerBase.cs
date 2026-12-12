using GeoMapManager.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace GeoMapManager.Api.Controllers;

/// <summary>Shared REST endpoints (list, create, delete one, delete all) for a feature type.</summary>
[ApiController]
public abstract class FeaturesControllerBase<TDto>(IFeatureService<TDto> service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<TDto>>> GetAll() => await service.GetAllAsync();

    /// <summary>Saves a list of new features and returns them with their Ids.</summary>
    [HttpPost]
    public async Task<ActionResult<List<TDto>>> Create([FromBody] List<TDto> items)
    {
        try { return Ok(await service.CreateAsync(items)); }
        catch (ValidationException ex) { return BadRequest(new { error = ex.Message }); }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id) =>
        await service.DeleteAsync(id) ? NoContent() : NotFound();

    [HttpDelete]
    public async Task<IActionResult> DeleteAll()
    {
        await service.DeleteAllAsync();
        return NoContent();
    }
}
