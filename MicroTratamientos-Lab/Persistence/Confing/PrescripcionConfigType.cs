using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class PrescripcionConfigType : IEntityTypeConfiguration<Prescripcion>
    {
        public void Configure(EntityTypeBuilder<Prescripcion> builder)
        {
            builder.HasKey(x => x.IdPrescripcion);

            builder.Property(x => x.FechaEmision)
                .IsRequired();

            builder.Property(x => x.Estado)
                .IsRequired();

            builder.HasMany(x => x.Detalles)
                .WithOne(x => x.Prescripcion)
                .HasForeignKey(x => x.IdPrescripcion)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}