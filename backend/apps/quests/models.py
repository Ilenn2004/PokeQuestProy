from django.db   import models
from django.conf import settings


class Quest(models.Model):

    class Status(models.TextChoices):
        DRAFT       = 'draft',       'Draft'
        OPEN        = 'open',        'Open'
        IN_PROGRESS = 'in_progress', 'In Progress'
        SUBMITTED   = 'submitted',   'Submitted'
        APPROVED    = 'approved',    'Approved'
        REJECTED    = 'rejected',    'Rejected'
        CLOSED      = 'closed',      'Closed'

    class Priority(models.TextChoices):
        LOW      = 'low',      'Low'
        MEDIUM   = 'medium',   'Medium'
        HIGH     = 'high',     'High'
        CRITICAL = 'critical', 'Critical'

    tenant      = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='quests'
    )
    title       = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    status      = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.DRAFT
    )
    priority    = models.CharField(
        max_length=30,
        choices=Priority.choices,
        default=Priority.MEDIUM
    )
    created_by  = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='created_quests'
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='assigned_quests'
    )
    due_date    = models.DateField(null=True, blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes  = [
            models.Index(fields=['tenant', 'status']),
            models.Index(fields=['tenant', 'priority']),
            models.Index(fields=['tenant', 'assigned_to']),
        ]

    def __str__(self):
        return f'[{self.get_status_display()}] {self.title}'


class QuestTask(models.Model):
    tenant      = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='tasks'
    )
    quest       = models.ForeignKey(
        Quest,
        on_delete=models.CASCADE,
        related_name='tasks'
    )
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    is_done     = models.BooleanField(default=False)
    position    = models.PositiveIntegerField(default=0)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['position', 'created_at']

    def __str__(self):
        return f'{"✅" if self.is_done else "⬜"} {self.title}'
    
class QuestAssignment(models.Model):

    class AssignmentStatus(models.TextChoices):
        PENDING   = 'pending',   'Pending'
        ACCEPTED  = 'accepted',  'Accepted'
        COMPLETED = 'completed', 'Completed'

    tenant      = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='assignments'
    )
    quest       = models.ForeignKey(
        Quest,
        on_delete=models.CASCADE,
        related_name='assignments'
    )
    trainer     = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='quest_assignments'
    )
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='assignments_given'
    )
    assigned_at = models.DateTimeField(auto_now_add=True)
    status      = models.CharField(
        max_length=20,
        choices=AssignmentStatus.choices,
        default=AssignmentStatus.PENDING
    )

    class Meta:
        unique_together = ('quest', 'trainer') #un trainer no puede estar asignado dos veces a la misma misión

    def __str__(self):
        return f'{self.trainer.email} → {self.quest.title}'


class Comment(models.Model):
    tenant     = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='comments'
    )
    quest      = models.ForeignKey(
        Quest,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    author     = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    content    = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.author.email}: {self.content[:50]}'


class Evidence(models.Model):
    tenant      = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='evidences'
    )
    quest       = models.ForeignKey(
        Quest,
        on_delete=models.CASCADE,
        related_name='evidences'
    )
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='evidences'
    )
    file        = models.FileField(
        upload_to='evidences/%Y/%m/',
        null=True, blank=True
    )
    notes       = models.TextField(blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Evidencia de {self.uploaded_by.email} — {self.quest.title}'
    
    
class Reward(models.Model):
    tenant     = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='rewards'
    )
    name       = models.CharField(max_length=150)
    points     = models.PositiveIntegerField(default=0)
    badge_name = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f'{self.name} ({self.points} pts)'


class TrainerReward(models.Model):
    """Registro de recompensas obtenidas por cada trainer."""
    tenant     = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='trainer_rewards'
    )
    trainer    = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='rewards_earned'
    )
    reward     = models.ForeignKey(
        Reward,
        on_delete=models.CASCADE,
        related_name='trainers'
    )
    quest      = models.ForeignKey(
        Quest,
        on_delete=models.CASCADE,
        related_name='rewards_given'
    )
    earned_at  = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.trainer.email} ganó {self.reward.name}'


class ActivityLog(models.Model):
    tenant      = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='activity_logs'
    )
    actor       = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='activity_logs'
    )
    action      = models.CharField(max_length=100)
    entity_type = models.CharField(max_length=50)
    entity_id   = models.PositiveIntegerField()
    metadata    = models.JSONField(default=dict, blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.actor} → {self.action} ({self.entity_type}:{self.entity_id})'