using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class ExpedienesClinicosConfigType : IEntityTypeConfiguration<ExpedientesClinicos>
    {
        public void Configure(EntityTypeBuilder<ExpedientesClinicos> builder)
        {
            builder.HasKey(x => x.ExpedienteId);

            builder.Property(x => x.NumeroExpediente).IsRequired();
            builder.Property(x => x.Estado).IsRequired();

            builder.Property(x => x.FechaApertura).IsRequired();
            builder.Property(x => x.CreadoEn).IsRequired();
            builder.Property(x => x.ActualizadoEn).IsRequired();

            // PacienteId pertenece a PacientesAgendas.
        }
    }
}