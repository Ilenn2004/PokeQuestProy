from django.contrib import admin
from django.urls    import path, include
from apps.quests.views import DashboardView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/', include('apps.quests.urls')),
    path('api/dashboard/', DashboardView.as_view(), name='dashboard'),
]