from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User


class LoginSerializer(serializers.Serializer):
    email    = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email    = attrs.get('email')
        password = attrs.get('password')

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError('Credenciales inválidas.')

        if not user.check_password(password):
            raise serializers.ValidationError('Credenciales inválidas.')

        if not user.is_active:
            raise serializers.ValidationError('Usuario inactivo.')

        if not user.tenant or not user.tenant.is_active:
            raise serializers.ValidationError('Tenant inactivo o no asignado.')

        attrs['user'] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    tenant_id   = serializers.IntegerField(source='tenant.id',   read_only=True)
    tenant_name = serializers.CharField(source='tenant.name',    read_only=True)
    tenant_slug = serializers.CharField(source='tenant.slug',    read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model  = User
        fields = [
            'id', 'email', 'first_name', 'last_name',
            'role', 'role_display',
            'tenant_id', 'tenant_name', 'tenant_slug',
        ]