from rest_framework_nested import routers
from .views import (
    QuestViewSet, QuestTaskViewSet,
    QuestAssignmentViewSet, CommentViewSet, EvidenceViewSet
)

router = routers.SimpleRouter()
router.register(r'quests', QuestViewSet, basename='quest')

# Rutas anidadas bajo /api/quests/{quest_pk}/
quests_router = routers.NestedSimpleRouter(router, r'quests', lookup='quest')
quests_router.register(r'tasks',       QuestTaskViewSet,       basename='quest-tasks')
quests_router.register(r'assignments', QuestAssignmentViewSet, basename='quest-assignments')
quests_router.register(r'comments',    CommentViewSet,         basename='quest-comments')
quests_router.register(r'evidences',   EvidenceViewSet,        basename='quest-evidences')

urlpatterns = router.urls + quests_router.urls