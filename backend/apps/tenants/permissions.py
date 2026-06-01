from rest_framework.permissions import BasePermission


class IsTenantMember(BasePermission):
    """
    Permiso de dos niveles:

    1. has_permission     → el usuario está autenticado (cualquier request)
    2. has_object_permission → el objeto pertenece al mismo tenant del usuario

    Uso en ViewSets:
        permission_classes = [IsTenantMember]
    """
    message = 'No tienes acceso a este recurso.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        return obj.tenant_id == request.user.tenant_id
    
class IsQuestReviewer(IsTenantMember):
    """
    Solo usuarios con rol reviewer o quest_master
    pueden aprobar o rechazar misiones.
    """
    message = 'Solo un Reviewer o Quest Master puede realizar esta acción.'

    ALLOWED_ROLES = ('reviewer', 'quest_master', 'team_admin')

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.role in self.ALLOWED_ROLES
        )


class IsAssigner(IsTenantMember):
    """
    Solo quest_master o team_admin pueden asignar misiones.
    """
    message = 'Solo un Quest Master o Team Admin puede asignar misiones.'

    ALLOWED_ROLES = ('quest_master', 'team_admin')

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.role in self.ALLOWED_ROLES
        )