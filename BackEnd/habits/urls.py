from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    register_view, login_view, me_view, profile_view, test_sms_notification_view,
    HabitViewSet, admin_dashboard_view, admin_users_view, admin_user_detail_view
)

router = DefaultRouter()
router.register(r'habits', HabitViewSet, basename='habit')

urlpatterns = [
    # Authentication & User Profile
    path('auth/register/', register_view, name='auth_register'),
    path('auth/login/', login_view, name='auth_login'),
    path('auth/me/', me_view, name='auth_me'),
    path('auth/profile/', profile_view, name='auth_profile'),

    # End-of-Day Notifications & SMS
    path('notifications/test-sms/', test_sms_notification_view, name='test_sms_notification'),

    # Admin Accountability Center (Staff/Superuser only)
    path('admin/dashboard/', admin_dashboard_view, name='admin_dashboard'),
    path('admin/users/', admin_users_view, name='admin_users'),
    path('admin/users/<int:user_id>/', admin_user_detail_view, name='admin_user_detail'),

    # Habits & logs router
    path('', include(router.urls)),
]
