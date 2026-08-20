using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TektonAPI.Data;
using TektonAPI.DTOs;
using TektonAPI.Models;

namespace TektonAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BrandsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public BrandsController(AppDbContext context, IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var brands = await _context.Brands.OrderBy(b => b.Name).ToListAsync();
        return Ok(brands);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var brand = await _context.Brands.FindAsync(id);
        return brand is null ? NotFound() : Ok(brand);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create(BrandDto dto)
    {
        var brand = new Brand { Name = dto.Name, LogoUrl = dto.LogoUrl };
        _context.Brands.Add(brand);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = brand.Id }, brand);
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, BrandDto dto)
    {
        var brand = await _context.Brands.FindAsync(id);
        if (brand is null)
        {
            return NotFound();
        }

        brand.Name = dto.Name;
        brand.LogoUrl = dto.LogoUrl;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var brand = await _context.Brands.FindAsync(id);
        if (brand is null)
        {
            return NotFound();
        }

        _context.Brands.Remove(brand);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpPost("{id:int}/logo")]
    public async Task<IActionResult> UploadLogo(int id, IFormFile file)
    {
        var brand = await _context.Brands.FindAsync(id);
        if (brand is null)
        {
            return NotFound();
        }

        if (file is null || file.Length == 0)
        {
            return BadRequest("Invalid file");
        }

        var uploadsFolder = Path.Combine(_environment.ContentRootPath, "wwwroot", "uploads", "brands");
        Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        brand.LogoUrl = $"/uploads/brands/{fileName}";
        await _context.SaveChangesAsync();

        return Ok(brand);
    }
}
