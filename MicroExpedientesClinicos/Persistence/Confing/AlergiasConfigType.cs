using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class AlergiasConfigType : IEntityTypeConfiguration<Alergias>
    {
        public void Configure(EntityTypeBuilder<Alergias> builder)
        {
            builder.HasKey(x => x.AlergiaId);

            builder.Property(x => x.Sustancia).IsRequired();
            builder.Property(x => x.Estado).IsRequired();

            builder.HasOne<ExpedientesClinicos>()
                .WithMany()
                .HasForeignKey(x => x.ExpedienteId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}