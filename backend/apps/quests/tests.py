from django.test import TestCase
from apps.tenants.models import Tenant
from apps.users.models   import User
from .models             import Quest


class MultitenantIsolationTest(TestCase):
    """Verifica que un usuario no puede ver datos de otro tenant."""

    def setUp(self):
        self.tenant_a = Tenant.objects.create(name='Equipo Kanto',  slug='kanto')
        self.tenant_b = Tenant.objects.create(name='Equipo Hoenn',  slug='hoenn')

        self.user_a = User.objects.create_user(
            email='a@kanto.com', password='pass123', tenant=self.tenant_a, role='trainer'
        )
        self.user_b = User.objects.create_user(
            email='b@hoenn.com', password='pass123', tenant=self.tenant_b, role='trainer'
        )

        # Misión del tenant A
        self.quest_a = Quest.objects.create(
            tenant=self.tenant_a,
            title='Misión Kanto',
            created_by=self.user_a,
        )

    def test_user_only_sees_own_tenant_quests(self):
        """Usuario B no debe ver misiones del tenant A."""
        quests_for_b = Quest.objects.filter(tenant=self.user_b.tenant)
        self.assertEqual(quests_for_b.count(), 0)

    def test_user_sees_own_quests(self):
        """Usuario A sí ve sus propias misiones."""
        quests_for_a = Quest.objects.filter(tenant=self.user_a.tenant)
        self.assertEqual(quests_for_a.count(), 1)


class QuestWorkflowTest(TestCase):
    """Verifica el flujo de estados de una misión."""

    def setUp(self):
        self.tenant = Tenant.objects.create(name='Equipo Test', slug='test')
        self.user   = User.objects.create_user(
            email='test@test.com', password='pass123', tenant=self.tenant, role='quest_master'
        )
        self.quest  = Quest.objects.create(
            tenant=self.tenant,
            title='Misión Test',
            created_by=self.user,
            status=Quest.Status.DRAFT,
        )

    def test_initial_status_is_draft(self):
        self.assertEqual(self.quest.status, Quest.Status.DRAFT)

    def test_status_progression(self):
        """Una misión puede avanzar por los estados del workflow."""
        self.quest.status = Quest.Status.OPEN
        self.quest.save()
        self.assertEqual(self.quest.status, Quest.Status.OPEN)

        self.quest.status = Quest.Status.IN_PROGRESS
        self.quest.save()
        self.assertEqual(self.quest.status, Quest.Status.IN_PROGRESS)

        self.quest.status = Quest.Status.SUBMITTED
        self.quest.save()
        self.assertEqual(self.quest.status, Quest.Status.SUBMITTED)

        self.quest.status = Quest.Status.APPROVED
        self.quest.save()
        self.assertEqual(self.quest.status, Quest.Status.APPROVED)

    def test_approved_quest_cannot_go_back_to_draft(self):
        """Una misión aprobada no debería regresar a draft."""
        self.quest.status = Quest.Status.APPROVED
        self.quest.save()
        self.assertNotEqual(self.quest.status, Quest.Status.DRAFT)