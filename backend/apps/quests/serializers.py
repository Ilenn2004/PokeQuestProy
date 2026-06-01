from rest_framework import serializers
from .models import Quest, QuestTask, QuestAssignment, Comment, Evidence

class QuestTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model  = QuestTask
        fields = [
            'id', 'quest', 'title', 'description',
            'is_done', 'position', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class QuestAssignmentSerializer(serializers.ModelSerializer):
    trainer_email     = serializers.EmailField(source='trainer.email',     read_only=True)
    assigned_by_email = serializers.EmailField(source='assigned_by.email', read_only=True)
    status_display    = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model  = QuestAssignment
        fields = [
            'id', 'quest', 'trainer', 'trainer_email',
            'assigned_by', 'assigned_by_email',
            'assigned_at', 'status', 'status_display',
        ]
        read_only_fields = ['id', 'quest', 'assigned_by', 'assigned_at']


class CommentSerializer(serializers.ModelSerializer):
    author_email = serializers.EmailField(source='author.email', read_only=True)

    class Meta:
        model  = Comment
        fields = ['id', 'quest', 'author', 'author_email', 'content', 'created_at']
        read_only_fields = ['id', 'quest', 'author', 'created_at']


class EvidenceSerializer(serializers.ModelSerializer):
    uploaded_by_email = serializers.EmailField(source='uploaded_by.email', read_only=True)

    class Meta:
        model  = Evidence
        fields = [
            'id', 'quest', 'uploaded_by', 'uploaded_by_email',
            'file', 'notes', 'created_at',
        ]
        read_only_fields = ['id', 'quest', 'uploaded_by', 'created_at']


class QuestSerializer(serializers.ModelSerializer):
    tasks             = QuestTaskSerializer(many=True, read_only=True)
    comments          = CommentSerializer(many=True, read_only=True)
    evidences         = EvidenceSerializer(many=True, read_only=True)
    assignments       = QuestAssignmentSerializer(many=True, read_only=True)
    created_by_email  = serializers.EmailField(source='created_by.email', read_only=True)
    assigned_to_email = serializers.EmailField(
        source='assigned_to.email', read_only=True, allow_null=True
    )
    status_display    = serializers.CharField(source='get_status_display',   read_only=True)
    priority_display  = serializers.CharField(source='get_priority_display', read_only=True)

    class Meta:
        model  = Quest
        fields = [
            'id', 'title', 'description',
            'status', 'status_display',
            'priority', 'priority_display',
            'created_by', 'created_by_email',
            'assigned_to', 'assigned_to_email',
            'due_date', 'created_at', 'updated_at',
            'tasks', 'comments', 'evidences', 'assignments',
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']