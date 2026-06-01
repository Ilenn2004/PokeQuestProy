from rest_framework import status, serializers
from rest_framework.viewsets import ModelViewSet
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from django.db import IntegrityError

from apps.tenants.permissions import IsTenantMember, IsQuestReviewer, IsAssigner
from .models import Quest, QuestTask, QuestAssignment, Comment, Evidence, ActivityLog, TrainerReward
from .serializers import ( QuestSerializer, QuestTaskSerializer, QuestAssignmentSerializer, CommentSerializer, EvidenceSerializer)
from .services import log_activity, assign_reward_on_approval

from django.db.models import Count, Sum
from django.utils import timezone
from datetime import timedelta


class QuestAssignmentViewSet(ModelViewSet):
    serializer_class   = QuestAssignmentSerializer
    permission_classes = [IsAssigner] # solo quest_master y team_admin

    def get_queryset(self):
        return QuestAssignment.objects.filter(
            tenant=self.request.user.tenant,
            quest_id=self.kwargs.get('quest_pk')
        ).select_related('trainer', 'assigned_by')

    def perform_create(self, serializer):
        quest = Quest.objects.get(
            pk=self.kwargs['quest_pk'],
            tenant=self.request.user.tenant
        )
        try:
            serializer.save(
                tenant=self.request.user.tenant,
                quest=quest,
                assigned_by=self.request.user,
            )
        except IntegrityError:
            raise serializers.ValidationError(
                {'trainer': 'Este trainer ya está asignado a esta misión.'}
            )


class CommentViewSet(ModelViewSet):
    serializer_class   = CommentSerializer
    permission_classes = [IsTenantMember]        # cualquier miembro del tenant
    http_method_names  = ['get', 'post', 'delete']   # no se editan comentarios

    def get_queryset(self):
        return Comment.objects.filter(
            tenant=self.request.user.tenant,
            quest_id=self.kwargs.get('quest_pk')
        ).select_related('author')

    def perform_create(self, serializer):
        quest = Quest.objects.get(
            pk=self.kwargs['quest_pk'],
            tenant=self.request.user.tenant
        )
        comment = serializer.save(
        tenant=self.request.user.tenant,
        quest=quest,
        author=self.request.user,
        )
        log_activity(self.request, 'comment_added', 'quest', quest.id,
                     {'comment_id': comment.id})


class EvidenceViewSet(ModelViewSet):
    serializer_class   = EvidenceSerializer
    permission_classes = [IsTenantMember]
    http_method_names  = ['get', 'post', 'delete']

    def get_queryset(self):
        return Evidence.objects.filter(
            tenant=self.request.user.tenant,
            quest_id=self.kwargs.get('quest_pk')
        ).select_related('uploaded_by')

    def perform_create(self, serializer):
        quest = Quest.objects.get(
            pk=self.kwargs['quest_pk'],
            tenant=self.request.user.tenant
        )
        serializer.save(
            tenant=self.request.user.tenant,
            quest=quest,
            uploaded_by=self.request.user,
        )

class QuestViewSet(ModelViewSet):
    serializer_class   = QuestSerializer
    permission_classes = [IsTenantMember]

    def get_queryset(self):
        """
        Punto crítico de la arquitectura multitenant:
        SIEMPRE filtramos por el tenant del usuario autenticado.
        Ningún usuario puede ver misiones de otro equipo.
        """
        queryset = Quest.objects.filter(
            tenant=self.request.user.tenant
        ).select_related('created_by', 'assigned_to').prefetch_related('tasks')

        # Filtros opcionales por query params
        status_param   = self.request.query_params.get('status')
        priority_param = self.request.query_params.get('priority')

        if status_param:
            queryset = queryset.filter(status=status_param)
        if priority_param:
            queryset = queryset.filter(priority=priority_param)

        return queryset

    def perform_create(self, serializer):
        """
        Al crear una misión, asignamos automáticamente
        el tenant y el creador desde el request.
        El frontend nunca envía estos campos — el backend los impone.
        """
        quest = serializer.save(
        tenant=self.request.user.tenant,
        created_by=self.request.user,
        )
        log_activity(self.request, 'quest_created', 'quest', quest.id,
                     {'title': quest.title})

    # Acción custom para cambiar estado — /api/quests/{id}/change_status/
    @action(detail=True, methods=['post'], url_path='change_status')
    def change_status(self, request, pk=None):
        quest      = self.get_object()
        new_status = request.data.get('status')

        valid_statuses = [s.value for s in Quest.Status]
        if new_status not in valid_statuses:
            return Response(
                {'detail': f'Estado inválido. Opciones: {valid_statuses}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        old_status   = quest.status
        quest.status = new_status
        quest.save(update_fields=['status', 'updated_at'])
        
        log_activity(request, 'status_changed', 'quest', quest.id,
                     {'from': old_status, 'to': new_status})
        return Response(QuestSerializer(quest).data)
    

    @action(detail=True, methods=['post'], url_path='review', permission_classes=[IsQuestReviewer])
    def review(self, request, pk=None):
        quest  = self.get_object()
        action_type = request.data.get('action')   # 'approve' o 'reject'

        # Solo se puede revisar una misión que esté en submitted
        if quest.status != Quest.Status.SUBMITTED:
            return Response(
                {'detail': 'Solo se pueden revisar misiones en estado submitted.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if action_type == 'approve':
            quest.status = Quest.Status.APPROVED
            quest.save(update_fields=['status', 'updated_at'])
            log_activity(request, 'quest_approved', 'quest', quest.id,
                         {'title': quest.title})
            assign_reward_on_approval(quest, request)
            
        elif action_type == 'reject':
            quest.status = Quest.Status.REJECTED
            quest.save(update_fields=['status', 'updated_at'])
            log_activity(request, 'quest_rejected', 'quest', quest.id,
                         {'title': quest.title})
        
        else:
            return Response(
                {'detail': 'Acción inválida. Usa "approve" o "reject".'},
                status=status.HTTP_400_BAD_REQUEST
                )
            
        return Response(QuestSerializer(quest).data)

class QuestTaskViewSet(ModelViewSet):
    serializer_class   = QuestTaskSerializer
    permission_classes = [IsTenantMember]

    def get_queryset(self):
        return QuestTask.objects.filter(
            tenant=self.request.user.tenant,
            quest_id=self.kwargs.get('quest_pk')  # anidado bajo /quests/{id}/tasks/
        )

    def perform_create(self, serializer):
        quest = Quest.objects.get(
            pk=self.kwargs['quest_pk'],
            tenant=self.request.user.tenant
        )
        serializer.save(
            tenant=self.request.user.tenant,
            quest=quest,
        )

    @action(detail=True, methods=['post'])
    def toggle(self, request, pk=None, quest_pk=None):
        task         = self.get_object()
        task.is_done = not task.is_done
        task.save(update_fields=['is_done'])
        return Response(QuestTaskSerializer(task).data)
    

class DashboardView(APIView):
    permission_classes = [IsTenantMember]

    def get(self, request):
        tenant = request.user.tenant
        today  = timezone.now().date()

        # Misiones por estado
        quests_by_status = (
            Quest.objects.filter(tenant=tenant)
            .values('status')
            .annotate(count=Count('id'))
        )

        # Misiones con vencimiento en los próximos 3 días
        upcoming_due = Quest.objects.filter(
            tenant=tenant,
            due_date__range=[today, today + timedelta(days=3)],
        ).exclude(
            status__in=['approved', 'closed', 'rejected']
        ).values('id', 'title', 'due_date', 'status', 'priority')

        # Actividad reciente — últimos 10 eventos
        recent_activity = ActivityLog.objects.filter(
            tenant=tenant
        ).values(
            'action', 'entity_type', 'entity_id',
            'metadata', 'created_at',
            'actor__email'
        )[:10]

        top_trainers = (
            TrainerReward.objects.filter(tenant=tenant)
            .values('trainer__email')
            .annotate(total_points=Sum('reward__points'))
            .order_by('-total_points')[:5]
        )

        return Response({
            'quests_by_status': list(quests_by_status),
            'upcoming_due':     list(upcoming_due),
            'recent_activity':  list(recent_activity),
            'top_trainers':     list(top_trainers),
        })