from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    """
    Manager custom necesario porque usamos email como campo
    de autenticación en lugar de username.
    """
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('El email es obligatorio')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):

    class Role(models.TextChoices):
        TEAM_ADMIN   = 'team_admin',   'Team Admin'
        QUEST_MASTER = 'quest_master', 'Quest Master'
        TRAINER      = 'trainer',      'Trainer'
        REVIEWER     = 'reviewer',     'Reviewer'

    # Eliminamos username — usamos email como identificador
    username   = None
    email      = models.EmailField(unique=True, verbose_name='Email')
    tenant     = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='users',
        verbose_name='Tenant'
    )
    role       = models.CharField(
        max_length=30,
        choices=Role.choices,
        default=Role.TRAINER,
        verbose_name='Rol'
    )

    USERNAME_FIELD  = 'email'     # login con email
    REQUIRED_FIELDS = []          # sin campos extra al crear superuser

    objects = UserManager()

    class Meta:
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'

    def __str__(self):
        return f'{self.email} ({self.get_role_display()})'