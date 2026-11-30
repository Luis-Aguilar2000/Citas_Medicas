using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class AtencionDiagnosticoConfigType : IEntityTypeConfiguration<AtencionDiagnostico>
    {
        public void Configure(EntityTypeBuilder<AtencionDiagnostico> builder)
        {
            builder.HasKey(x => x.AtencionDiagnosticoId);

            builder.HasOne<Atenciones>()
                .WithMany()
                .HasForeignKey(x => x.AtencionId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne<Diagnosticos>()
                .WithMany()
                .HasForeignKey(x => x.DiagnosticoId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}