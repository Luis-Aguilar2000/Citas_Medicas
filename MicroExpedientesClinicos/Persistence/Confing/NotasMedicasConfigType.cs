using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class NotasMedicasConfigType : IEntityTypeConfiguration<NotasMedicas>
    {
        public void Configure(EntityTypeBuilder<NotasMedicas> builder)
        {
            builder.HasKey(x => x.NotaId);

            builder.Property(x => x.FechaCreacion).IsRequired();

            builder.HasOne<Atenciones>()
                .WithMany()
                .HasForeignKey(x => x.AtencionId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}