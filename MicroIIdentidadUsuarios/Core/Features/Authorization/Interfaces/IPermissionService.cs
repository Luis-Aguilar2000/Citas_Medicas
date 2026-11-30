namespace Core.Features.Authorization.Interfaces
{
    public interface IPermissionService
    {
        Task<bool> TienePermisoAsync(
            int idUsuario,
            string permiso,
            CancellationToken cancellationToken);
    }
}
