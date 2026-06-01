from .models import ActivityLog, TrainerReward, QuestAssignment


def log_activity(request, action: str, entity_type: str, entity_id: int, metadata: dict = {}):
    """
    Registra una acción en el log de actividad del tenant.
    Se llama desde los ViewSets, no desde el frontend.
    """
    ActivityLog.objects.create(
        tenant=request.user.tenant,
        actor=request.user,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        metadata=metadata,
    )


def assign_reward_on_approval(quest, request):
    """
    Al aprobar una misión, busca los trainers asignados
    y les otorga la recompensa vinculada a la misión si existe.
    """
    if not hasattr(quest, 'reward') or quest.reward is None:
        return

    assignments = QuestAssignment.objects.filter(
        quest=quest,
        tenant=quest.tenant
    ).select_related('trainer')

    for assignment in assignments:
        TrainerReward.objects.get_or_create(
            tenant=quest.tenant,
            trainer=assignment.trainer,
            reward=quest.reward,
            quest=quest,
        )
        log_activity(
            request,
            action='reward_earned',
            entity_type='quest',
            entity_id=quest.id,
            metadata={
                'trainer': assignment.trainer.email,
                'reward':  quest.reward.name,
                'points':  quest.reward.points,
            }
        )