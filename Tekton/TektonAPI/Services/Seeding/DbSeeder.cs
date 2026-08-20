using Microsoft.EntityFrameworkCore;
using TektonAPI.Data;
using TektonAPI.Enums;
using TektonAPI.Models;
using TektonAPI.Models.Auth;

namespace TektonAPI.Services.Seeding;

public static class DbSeeder
{
    private record CategorySeed(string Name, string NameAr, string Slug, string Icon, string Accent);
    private record BrandSeed(string Name, string LogoFile);
    private record SpecSeed(string Key, string Value);
    private record ProductSeed(
        string Name,
        string NameAr,
        string ProductNumber,
        string CategorySlug,
        string BrandName,
        string CarModel,
        string Description,
        string DescriptionAr,
        bool IsFeatured,
        bool IsOnOffer,
        SpecSeed[] Specs);

    private static readonly CategorySeed[] Categories =
    {
        new("Engine", "المحرك", "engine", "gear", "#e11d2c"),
        new("Braking System", "نظام الفرامل", "braking-system", "disc", "#e11d2c"),
        new("Electrical", "كهرباء", "electrical", "bolt", "#e11d2c"),
        new("Suspension", "نظام التعليق", "suspension", "spring", "#e11d2c"),
        new("Cooling System", "نظام التبريد", "cooling-system", "fan", "#e11d2c"),
        new("Filters", "الفلاتر", "filters", "funnel", "#e11d2c"),
        new("Ignition", "الإشعال", "ignition", "plug", "#e11d2c"),
        new("Lighting", "الإضاءة", "lighting", "light", "#e11d2c"),
        new("Transmission", "ناقل الحركة", "transmission", "gear", "#e11d2c"),
        new("Steering", "نظام التوجيه", "steering", "wheel", "#e11d2c"),
    };

    private static readonly BrandSeed[] Brands =
    {
        new("Bosch", "bosch.svg"),
        new("Denso", "denso.svg"),
        new("Mahle", "mahle.svg"),
        new("Valeo", "valeo.svg"),
        new("Hitachi", "hitachi.svg"),
        new("Mitsubishi Electric", "mitsubishi.svg"),
        new("INA", "ina.svg"),
        new("SEG", "seg.svg"),
        new("Litens", "litens.svg"),
        new("Delco Remy", "delco-remy.svg"),
    };

    private static readonly ProductSeed[] Products =
    {
        new("Timing Belt Kit", "طقم سير الكاتينة", "TK-10021", "engine", "INA",
            "Toyota Corolla 2014-2019", "Complete timing belt kit including tensioner and idler pulleys for reliable engine synchronization.",
            "طقم سير كاتينة كامل يشمل الجنزير والبكرات لضمان توقيت محرك موثوق.", true, false,
            new[] { new SpecSeed("Material", "Reinforced rubber"), new SpecSeed("Warranty", "24 months") }),
        new("Full Synthetic Oil Filter", "فلتر زيت صناعي كامل", "TK-10045", "filters", "Mahle",
            "Honda Civic 2016-2022", "High-flow oil filter with anti-drain-back valve for extended engine protection.",
            "فلتر زيت عالي التدفق بصمام مانع للتسرب لحماية أطول للمحرك.", true, false,
            new[] { new SpecSeed("Filtration Rating", "99.5% @ 20 microns"), new SpecSeed("Thread Size", "3/4-16 UNF") }),
        new("Iridium Spark Plug Set (4pc)", "طقم بوجيهات إيريديوم", "TK-10078", "ignition", "Denso",
            "Nissan Sunny 2013-2020", "Long-life iridium spark plugs for smoother idle and improved fuel efficiency.",
            "بوجيهات إيريديوم طويلة العمر لتشغيل أكثر سلاسة وكفاءة أعلى في الوقود.", true, true,
            new[] { new SpecSeed("Electrode", "Iridium"), new SpecSeed("Gap", "1.1mm"), new SpecSeed("Set Size", "4 pieces") }),
        new("Front Brake Pad Set", "طقم تيل فرامل أمامي", "TK-20014", "braking-system", "Bosch",
            "Hyundai Elantra 2017-2023", "Low-dust ceramic brake pads engineered for consistent stopping power.",
            "تيل فرامل سيراميك منخفض الغبار لأداء توقف ثابت.", true, true,
            new[] { new SpecSeed("Compound", "Ceramic"), new SpecSeed("Position", "Front axle") }),
        new("Ventilated Brake Disc", "دسك فرامل مهوى", "TK-20033", "braking-system", "Mahle",
            "Kia Cerato 2016-2021", "Ventilated brake disc for improved heat dissipation under heavy braking.",
            "دسك فرامل مهوى لتبديد أفضل للحرارة عند الفرملة الشديدة.", false, true,
            new[] { new SpecSeed("Diameter", "280mm"), new SpecSeed("Type", "Ventilated") }),
        new("Alternator 90A", "دينامو 90 أمبير", "TK-30012", "electrical", "Bosch",
            "Toyota Yaris 2012-2018", "Remanufactured 90A alternator, tested to OEM output and durability standards.",
            "دينامو معاد تصنيعه 90 أمبير مطابق لمواصفات المصنع الأصلي.", true, false,
            new[] { new SpecSeed("Output", "90A"), new SpecSeed("Voltage", "12V") }),
        new("Starter Motor", "مارش (سلف)", "TK-30045", "electrical", "Hitachi",
            "Mitsubishi Lancer 2010-2016", "High-torque starter motor for dependable cold starts.",
            "مارش عالي العزم لبدء تشغيل موثوق في الطقس البارد.", false, false,
            new[] { new SpecSeed("Voltage", "12V"), new SpecSeed("Teeth Count", "9T") }),
        new("Ignition Coil Pack", "كويل إشعال", "TK-30067", "ignition", "Delco Remy",
            "Chevrolet Optra 2008-2015", "Direct-fit ignition coil delivering a strong, consistent spark.",
            "كويل إشعال مطابق يوفر شرارة قوية وثابتة.", false, false,
            new[] { new SpecSeed("Primary Resistance", "0.5-0.7 ohm") }),
        new("Front Gas Shock Absorber", "مساعد أمامي غاز", "TK-40011", "suspension", "Mitsubishi Electric",
            "Nissan Sunny 2013-2020", "Gas-charged shock absorber tuned for a balanced, comfortable ride.",
            "مساعد مشحون بالغاز لتوازن أفضل وراحة في القيادة.", true, false,
            new[] { new SpecSeed("Type", "Gas-charged"), new SpecSeed("Position", "Front") }),
        new("Lower Control Arm", "ذراع تحكم سفلي", "TK-40028", "suspension", "INA",
            "Honda Civic 2016-2022", "Lower control arm with pre-fitted bushings for precise wheel alignment.",
            "ذراع تحكم سفلي مع جلب مثبتة مسبقاً لدقة ضبط الاتجاه.", false, false,
            new[] { new SpecSeed("Material", "Forged steel") }),
        new("Aluminum Radiator", "رادياتير ألومنيوم", "TK-50019", "cooling-system", "Valeo",
            "Hyundai Elantra 2017-2023", "High-efficiency aluminum radiator for consistent engine temperature control.",
            "رادياتير ألومنيوم عالي الكفاءة للحفاظ على حرارة المحرك.", true, false,
            new[] { new SpecSeed("Core Material", "Aluminum"), new SpecSeed("Rows", "2") }),
        new("Water Pump", "طرمبة مياه", "TK-50034", "cooling-system", "SEG",
            "Kia Cerato 2016-2021", "OEM-matched water pump ensuring steady coolant circulation.",
            "طرمبة مياه مطابقة للأصلي لضمان دوران ثابت لسائل التبريد.", false, true,
            new[] { new SpecSeed("Impeller", "Composite") }),
        new("Engine Air Filter", "فلتر هواء المحرك", "TK-60013", "filters", "Mahle",
            "Toyota Corolla 2014-2019", "Panel air filter that balances airflow and particulate protection.",
            "فلتر هواء بانورامي يوازن بين تدفق الهواء والحماية من الشوائب.", false, false,
            new[] { new SpecSeed("Filtration Media", "Pleated paper") }),
        new("Halogen Headlight Assembly", "طقم كشاف أمامي هالوجين", "TK-70021", "lighting", "Valeo",
            "Chevrolet Optra 2008-2015", "Direct-fit headlight assembly restoring factory beam pattern and clarity.",
            "طقم كشاف أمامي مطابق يعيد شكل وقوة الإضاءة الأصلية.", true, false,
            new[] { new SpecSeed("Bulb Type", "Halogen H4") }),
        new("Drive Belt Tensioner", "جنزير تنشيط الحزام", "TK-80016", "transmission", "Litens",
            "Nissan Sunny 2013-2020", "Automatic belt tensioner that maintains correct accessory belt tension.",
            "جنزير تنشيط أوتوماتيكي يحافظ على شد الحزام الصحيح.", false, false,
            new[] { new SpecSeed("Type", "Automatic") }),
        new("Power Steering Pump", "طرمبة تيمون هيدروليك", "TK-90011", "steering", "Bosch",
            "Mitsubishi Lancer 2010-2016", "Hydraulic power steering pump for smooth, responsive steering feel.",
            "طرمبة تيمون هيدروليك لتوجيه سلس ومتجاوب.", false, true,
            new[] { new SpecSeed("Type", "Hydraulic") }),
    };

    public static async Task SeedAsync(AppDbContext context, IWebHostEnvironment env, IConfiguration config, ILogger logger)
    {
        await context.Database.MigrateAsync();

        await SeedAdminUserAsync(context, config, logger);
        var categoriesBySlug = await SeedCategoriesAsync(context);
        var brandsByName = await SeedBrandsAsync(context);
        await SeedProductsAsync(context, env, logger, categoriesBySlug, brandsByName);
    }

    private static async Task SeedAdminUserAsync(AppDbContext context, IConfiguration config, ILogger logger)
    {
        if (context.AdminUsers.Any())
        {
            return;
        }

        var username = config["AdminSeed:Username"] ?? "admin";
        var password = config["AdminSeed:Password"] ?? "Tekton@2026!";

        context.AdminUsers.Add(new AdminUser
        {
            Username = username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            DisplayName = "Store Administrator",
            Role = "Admin",
        });

        await context.SaveChangesAsync();
        logger.LogWarning(
            "Seeded default admin user '{Username}'. Change the password after first login.",
            username);
    }

    private static async Task<Dictionary<string, Category>> SeedCategoriesAsync(AppDbContext context)
    {
        if (!context.Categories.Any())
        {
            foreach (var seed in Categories)
            {
                context.Categories.Add(new Category
                {
                    Name = seed.Name,
                    NameAr = seed.NameAr,
                    Slug = seed.Slug,
                    IconUrl = $"/seed/icon-{seed.Slug}.svg",
                });
            }

            await context.SaveChangesAsync();
        }

        return context.Categories.ToList().ToDictionary(c => c.Slug);
    }

    private static async Task<Dictionary<string, Brand>> SeedBrandsAsync(AppDbContext context)
    {
        if (!context.Brands.Any())
        {
            foreach (var seed in Brands)
            {
                context.Brands.Add(new Brand
                {
                    Name = seed.Name,
                    LogoUrl = $"/uploads/brands/{seed.LogoFile}",
                });
            }

            await context.SaveChangesAsync();
        }

        return context.Brands.ToList().ToDictionary(b => b.Name);
    }

    private static async Task SeedProductsAsync(
        AppDbContext context,
        IWebHostEnvironment env,
        ILogger logger,
        Dictionary<string, Category> categoriesBySlug,
        Dictionary<string, Brand> brandsByName)
    {
        if (context.Products.Any())
        {
            return;
        }

        var seedFolder = Path.Combine(env.ContentRootPath, "wwwroot", "seed");
        Directory.CreateDirectory(seedFolder);

        foreach (var category in Categories)
        {
            var filePath = Path.Combine(seedFolder, $"icon-{category.Slug}.svg");
            if (!File.Exists(filePath))
            {
                var svg = PlaceholderImageGenerator.BuildSvg(category.Name, category.Accent, category.Icon);
                await File.WriteAllTextAsync(filePath, svg);
            }
        }

        var index = 0;
        foreach (var seed in Products)
        {
            index++;
            categoriesBySlug.TryGetValue(seed.CategorySlug, out var category);
            brandsByName.TryGetValue(seed.BrandName, out var brand);

            var product = new Product
            {
                Name = seed.Name,
                NameAr = seed.NameAr,
                ProductNumber = seed.ProductNumber,
                Slug = ToSlug($"{seed.Name}-{seed.ProductNumber}"),
                Description = seed.Description,
                DescriptionAr = seed.DescriptionAr,
                CategoryId = category?.Id,
                BrandId = brand?.Id,
                CarModel = seed.CarModel,
                IsFeatured = seed.IsFeatured,
                IsOnOffer = seed.IsOnOffer,
                CreatedAt = DateTime.UtcNow.AddDays(-index),
            };

            product.Images.Add(new ProductImage
            {
                ImageUrl = $"/seed/icon-{seed.CategorySlug}.svg",
                ImageType = ProductImageType.Primary,
                SortOrder = 0,
            });

            var specOrder = 0;
            foreach (var spec in seed.Specs)
            {
                product.Specifications.Add(new ProductSpecification
                {
                    Key = spec.Key,
                    Value = spec.Value,
                });
                specOrder++;
            }

            context.Products.Add(product);
        }

        await context.SaveChangesAsync();
        logger.LogInformation("Seeded {Count} demo products.", Products.Length);
    }

    private static string ToSlug(string value)
    {
        var slug = value.ToLowerInvariant().Trim();
        slug = System.Text.RegularExpressions.Regex.Replace(slug, @"[^a-z0-9]+", "-");
        return slug.Trim('-');
    }
}
