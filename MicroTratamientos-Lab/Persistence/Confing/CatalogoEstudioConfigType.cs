using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class CatalogoEstudioConfigType : IEntityTypeConfiguration<CatalogoEstudio>
    {
        public void Configure(EntityTypeBuilder<CatalogoEstudio> builder)
        {
            builder.HasKey(x => x.IdCatalogoEstudio);

            builder.Property(x => x.Codigo).IsRequired();
            builder.Property(x => x.NombreEstudio).IsRequired();
            builder.Property(x => x.Categoria).IsRequired();

            builder.Property(x => x.Precio)
                .HasPrecision(10, 2)
                .IsRequired();

            builder.HasMany(x => x.SolicitudEstudioDetalles)
                .WithOne(x => x.CatalogoEstudio)
                .HasForeignKey(x => x.IdCatalogoEstudio)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}