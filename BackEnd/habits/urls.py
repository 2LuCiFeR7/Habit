from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import register_view, login_view, me_view, HabitViewSet

router = DefaultRouter()
router.register(r'habits', HabitViewSet, basename='habit')

urlpatterns = [
    path('auth/register/', register_view, name='auth_register'),
    path('auth/login/', login_view, name='auth_login'),
    path('auth/me/', me_view, name='auth_me'),
    path('', include(router.urls)),
]
