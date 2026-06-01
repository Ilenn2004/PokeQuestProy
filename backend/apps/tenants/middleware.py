from .models import Tenant


class TenantMiddleware:
    """
    Lee el header X-Tenant-ID de cada request y adjunta
    el objeto Tenant correspondiente en request.tenant.

    Si el header no viene o el tenant no existe/está inactivo,
    request.tenant queda en None.

    Las vistas que requieran tenant deben verificar este valor.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        tenant_id = request.headers.get('X-Tenant-ID')

        if tenant_id:
            request.tenant = Tenant.objects.filter(
                id=tenant_id,
                is_active=True
            ).first()
        else:
            request.tenant = None

        return self.get_response(request)