using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TektonAPI.Data;
using TektonAPI.DTOs;
using TektonAPI.Filters;
using TektonAPI.Models;

namespace TektonAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? name,
        [FromQuery] string? productNumber,
        [FromQuery] string? category,
        [FromQuery] string? carModel)
    {
        var query = _context.Products
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(name))
            query = query.Where(p => p.Name.Contains(name));

        if (!string.IsNullOrWhiteSpace(productNumber))
            query = query.Where(p => p.ProductNumber.Contains(productNumber));

        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(p => p.Category == category);

        if (!string.IsNullOrWhiteSpace(carModel))
            query = query.Where(p => p.CarModel == carModel);

        var products = await query
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return Ok(products);
    }

    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured()
    {
        var products = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .Where(p => p.IsFeatured)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return Ok(products);
    }

    [HttpGet("offers")]
    public async Task<IActionResult> GetOffers()
    {
        var products = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .Where(p => p.IsOnOffer)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return Ok(products);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var product = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null)
            return NotFound();

        return Ok(product);
    }

    [AdminKey]
    [HttpPost]
    public async Task<IActionResult> Create(ProductCreateDto dto)
    {
        var product = new Product
        {
            Name = dto.Name,
            ProductNumber = dto.ProductNumber,
            Description = dto.Description,
            Category = dto.Category,
            CarModel = dto.CarModel,
            IsFeatured = dto.IsFeatured,
            IsOnOffer = dto.IsOnOffer
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
    }

    [AdminKey]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, ProductCreateDto dto)
    {
        var product = await _context.Products.FindAsync(id);

        if (product is null)
            return NotFound();

        product.Name = dto.Name;
        product.ProductNumber = dto.ProductNumber;
        product.Description = dto.Description;
        product.Category = dto.Category;
        product.CarModel = dto.CarModel;
        product.IsFeatured = dto.IsFeatured;
        product.IsOnOffer = dto.IsOnOffer;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [AdminKey]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await _context.Products.FindAsync(id);

        if (product is null)
            return NotFound();

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [AdminKey]
    [HttpPost("{productId:int}/upload-image")]
    public async Task<IActionResult> UploadImage(
        int productId,
        [FromForm] ProductImageUploadDto dto)
    {
        var product = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product is null)
            return NotFound("Product not found");

        if (dto.File == null || dto.File.Length == 0)
            return BadRequest("Invalid file");

        var uploadsFolder = Path.Combine(
            Directory.GetCurrentDirectory(),
            "wwwroot",
            "uploads",
            "products");

        if (!Directory.Exists(uploadsFolder))
            Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.File.FileName)}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using var stream = new FileStream(filePath, FileMode.Create);
        await dto.File.CopyToAsync(stream);

        var image = new ProductImage
        {
            ImageUrl = $"/uploads/products/{fileName}",
            ImageType = dto.ImageType,
            ProductId = productId
        };

        _context.ProductImages.Add(image);
        await _context.SaveChangesAsync();

        return Ok(image);
    }

    [AdminKey]
    [HttpPost("{productId:int}/specifications")]
    public async Task<IActionResult> AddSpecification(
        int productId,
        ProductSpecificationDto dto)
    {
        var productExists = await _context.Products.AnyAsync(p => p.Id == productId);

        if (!productExists)
            return NotFound("Product not found");

        var specification = new ProductSpecification
        {
            ProductId = productId,
            Key = dto.Key,
            Value = dto.Value
        };

        _context.ProductSpecifications.Add(specification);
        await _context.SaveChangesAsync();

        return Ok(specification);
    }

    [AdminKey]
    [HttpPut("specifications/{specificationId:int}")]
    public async Task<IActionResult> UpdateSpecification(
        int specificationId,
        ProductSpecificationDto dto)
    {
        var specification = await _context.ProductSpecifications.FindAsync(specificationId);

        if (specification is null)
            return NotFound("Specification not found");

        specification.Key = dto.Key;
        specification.Value = dto.Value;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [AdminKey]
    [HttpDelete("specifications/{specificationId:int}")]
    public async Task<IActionResult> DeleteSpecification(int specificationId)
    {
        var specification = await _context.ProductSpecifications.FindAsync(specificationId);

        if (specification is null)
            return NotFound("Specification not found");

        _context.ProductSpecifications.Remove(specification);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("filters/car-models")]
    public async Task<IActionResult> GetCarModels()
    {
        var carModels = await _context.Products
            .Where(p => p.CarModel != "")
            .Select(p => p.CarModel)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        return Ok(carModels);
    }

    [HttpGet("filters/categories")]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _context.Products
            .Where(p => p.Category != "")
            .Select(p => p.Category)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        return Ok(categories);
    }

    [HttpGet("filters/product-numbers")]
    public async Task<IActionResult> GetProductNumbers()
    {
        var productNumbers = await _context.Products
            .Where(p => p.ProductNumber != "")
            .Select(p => p.ProductNumber)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        return Ok(productNumbers);
    }
}   