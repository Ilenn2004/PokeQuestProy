from django.contrib import admin
from .models import Quest, QuestTask, QuestAssignment, Comment, Evidence, Reward, TrainerReward, ActivityLog

class QuestTaskInline(admin.TabularInline):
    model  = QuestTask
    extra  = 1
    fields = ['title', 'description', 'is_done', 'position']

@admin.register(Quest)
class QuestAdmin(admin.ModelAdmin):
    list_display    = ('title', 'tenant', 'status', 'priority', 'created_by', 'due_date')
    list_filter     = ('status', 'priority', 'tenant')
    search_fields   = ('title',)
    inlines         = [QuestTaskInline]

@admin.register(QuestTask)
class QuestTaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'quest', 'is_done', 'position')
    list_filter  = ('is_done',)

@admin.register(Reward)
class RewardAdmin(admin.ModelAdmin):
    list_display = ('name', 'points', 'badge_name', 'tenant')

@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display  = ('actor', 'action', 'entity_type', 'entity_id', 'created_at')
    list_filter   = ('action', 'entity_type')
    readonly_fields = ('tenant', 'actor', 'action', 'entity_type', 'entity_id', 'metadata', 'created_at')

@admin.register(TrainerReward)
class TrainerRewardAdmin(admin.ModelAdmin):
    list_display = ('trainer', 'reward', 'quest', 'earned_at')