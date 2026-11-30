using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class AtencionSintomasConfigType : IEntityTypeConfiguration<AtencionSintoma>
    {
        public void Configure(EntityTypeBuilder<AtencionSintoma> builder)
        {
            builder.HasKey(x => x.AtencionSintomaId);

            builder.HasOne<Atenciones>()
                .WithMany()
                .HasForeignKey(x => x.AtencionId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne<Sintomas>()
                .WithMany()
                .HasForeignKey(x => x.SintomaId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}