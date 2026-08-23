using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TektonAPI.Data;
using TektonAPI.DTOs;
using TektonAPI.Models;

namespace TektonAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public ProductsController(AppDbContext context, IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? name,
        [FromQuery] string? productNumber,
        [FromQuery] int? categoryId,
        [FromQuery] int? brandId,
        [FromQuery] string? carModel,
        [FromQuery] string? sort,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        page = page < 1 ? 1 : page;
        pageSize = pageSize is < 1 or > 500 ? 20 : pageSize;

        var query = _context.Products
            .AsNoTracking()
            .AsSplitQuery()
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(name))
        {
            var term = name.Trim();
            query = query.Where(p =>
                p.Name.Contains(term) || p.NameAr.Contains(term) || p.ProductNumber.Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(productNumber))
            query = query.Where(p => p.ProductNumber.Contains(productNumber));

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId);

        if (brandId.HasValue)
            query = query.Where(p => p.BrandId == brandId);

        if (!string.IsNullOrWhiteSpace(carModel))
            query = query.Where(p => p.CarModel.Contains(carModel));

        query = sort switch
        {
            "oldest" => query.OrderBy(p => p.CreatedAt),
            "name" => query.OrderBy(p => p.Name),
            _ => query.OrderByDescending(p => p.CreatedAt),
        };

        var totalCount = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return Ok(new PagedResultDto<Product>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
        });
    }

    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured()
    {
        var products = await _context.Products
            .AsNoTracking()
            .AsSplitQuery()
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Where(p => p.IsFeatured)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return Ok(products);
    }

    [HttpGet("offers")]
    public async Task<IActionResult> GetOffers()
    {
        var products = await _context.Products
            .AsNoTracking()
            .AsSplitQuery()
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Where(p => p.IsOnOffer)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return Ok(products);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        // Single-row fetch: one round trip (no AsSplitQuery) is faster here than the
        // 3 separate round trips AsSplitQuery would issue for Images/Specifications.
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Images)
            .Include(p => p.Specifications)
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null)
            return NotFound();

        // Reflect the view immediately in the response...
        product.ViewCount++;

        // ...and persist it without making the client wait on the write.
        _ = Task.Run(async () =>
        {
            try
            {
                using var scope = HttpContext.RequestServices.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                await db.Products
                    .Where(p => p.Id == id)
                    .ExecuteUpdateAsync(s => s.SetProperty(p => p.ViewCount, p => p.ViewCount + 1));
            }
            catch
            {
                // Best-effort view count tracking; failures here shouldn't affect the request.
            }
        });

        return Ok(product);
    }

    [HttpGet("{id:int}/related")]
    public async Task<IActionResult> GetRelated(int id)
    {
        var product = await _context.Products.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (product is null)
            return NotFound();

        var related = await _context.Products
            .AsNoTracking()
            .Include(p => p.Images)
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Where(p => p.Id != id && p.CategoryId == product.CategoryId)
            .OrderByDescending(p => p.CreatedAt)
            .Take(4)
            .ToListAsync();

        return Ok(related);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create(ProductCreateDto dto)
    {
        var product = new Product
        {
            Name = dto.Name,
            NameAr = dto.NameAr,
            ProductNumber = dto.ProductNumber,
            Slug = Slugify($"{dto.Name}-{dto.ProductNumber}"),
            Description = dto.Description,
            DescriptionAr = dto.DescriptionAr,
            CategoryId = dto.CategoryId,
            BrandId = dto.BrandId,
            CarModel = dto.CarModel,
            IsFeatured = dto.IsFeatured,
            IsOnOffer = dto.IsOnOffer,
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, ProductCreateDto dto)
    {
        var product = await _context.Products.FindAsync(id);

        if (product is null)
            return NotFound();

        product.Name = dto.Name;
        product.NameAr = dto.NameAr;
        product.ProductNumber = dto.ProductNumber;
        product.Slug = Slugify($"{dto.Name}-{dto.ProductNumber}");
        product.Description = dto.Description;
        product.DescriptionAr = dto.DescriptionAr;
        product.CategoryId = dto.CategoryId;
        product.BrandId = dto.BrandId;
        product.CarModel = dto.CarModel;
        product.IsFeatured = dto.IsFeatured;
        product.IsOnOffer = dto.IsOnOffer;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [Authorize]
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

    [Authorize]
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
            _environment.ContentRootPath,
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
            SortOrder = product.Images.Count,
            ProductId = productId,
        };

        _context.ProductImages.Add(image);
        await _context.SaveChangesAsync();

        return Ok(image);
    }

    [Authorize]
    [HttpPut("{productId:int}/images/{imageId:int}")]
    public async Task<IActionResult> UpdateImage(int productId, int imageId, ProductImageUpdateDto dto)
    {
        var image = await _context.ProductImages
            .FirstOrDefaultAsync(i => i.Id == imageId && i.ProductId == productId);

        if (image is null)
            return NotFound("Image not found");

        image.ImageType = dto.ImageType;
        if (dto.SortOrder.HasValue)
            image.SortOrder = dto.SortOrder.Value;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{productId:int}/images/{imageId:int}")]
    public async Task<IActionResult> DeleteImage(int productId, int imageId)
    {
        var image = await _context.ProductImages
            .FirstOrDefaultAsync(i => i.Id == imageId && i.ProductId == productId);

        if (image is null)
            return NotFound("Image not found");

        if (image.ImageUrl.StartsWith("/uploads/products/"))
        {
            var filePath = Path.Combine(_environment.ContentRootPath, "wwwroot", image.ImageUrl.TrimStart('/'));
            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);
        }

        _context.ProductImages.Remove(image);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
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
            Value = dto.Value,
        };

        _context.ProductSpecifications.Add(specification);
        await _context.SaveChangesAsync();

        return Ok(specification);
    }

    [Authorize]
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

    [Authorize]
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

    private static string Slugify(string value)
    {
        var slug = value.ToLowerInvariant().Trim();
        slug = System.Text.RegularExpressions.Regex.Replace(slug, @"[^a-z0-9]+", "-");
        return slug.Trim('-');
    }
}
