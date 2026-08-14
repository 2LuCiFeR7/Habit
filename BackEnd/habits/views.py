from datetime import datetime, timedelta
from rest_framework import status, permissions, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.shortcuts import get_object_or_404
from .models import Habit, HabitLog
from .serializers import (
    UserSerializer, RegisterSerializer, HabitSerializer, HabitLogSerializer
)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'detail': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if user is not None:
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_200_OK)
    
    return Response({'detail': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def me_view(request):
    return Response(UserSerializer(request.user).data)


class HabitViewSet(viewsets.ModelViewSet):
    serializer_class = HabitSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Habit.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=False, methods=['get'], url_path='week')
    def week_summary(self, request):
        start_str = request.query_params.get('start')
        
        if start_str:
            try:
                start_date = datetime.strptime(start_str, '%Y-%m-%d').date()
            except ValueError:
                return Response({'detail': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            today = datetime.now().date()
            start_date = today - timedelta(days=today.weekday())

        week_dates = [start_date + timedelta(days=i) for i in range(7)]
        week_date_strs = [d.strftime('%Y-%m-%d') for d in week_dates]

        habits = self.get_queryset()
        
        logs = HabitLog.objects.filter(
            habit__in=habits,
            date__range=[week_dates[0], week_dates[-1]]
        )

        logs_map = {}
        for log in logs:
            if log.habit_id not in logs_map:
                logs_map[log.habit_id] = {}
            logs_map[log.habit_id][log.date.strftime('%Y-%m-%d')] = log.is_done

        result = []
        for habit in habits:
            habit_logs = logs_map.get(habit.id, {})
            logs_dict = {
                date_str: habit_logs.get(date_str, False)
                for date_str in week_date_strs
            }
            result.append({
                'id': habit.id,
                'name': habit.name,
                'created_at': habit.created_at,
                'logs': logs_dict
            })

        return Response(result, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='toggle')
    def toggle_log(self, request, pk=None):
        habit = self.get_object()  # Ensures habit belongs to request.user
        date_str = request.data.get('date')

        if not date_str:
            return Response({'detail': 'Date is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response({'detail': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        log, created = HabitLog.objects.get_or_create(
            habit=habit,
            date=target_date,
            defaults={'is_done': True}
        )

        if not created:
            log.is_done = not log.is_done
            log.save()

        return Response({
            'habit': habit.id,
            'date': date_str,
            'is_done': log.is_done
        }, status=status.HTTP_200_OK)
