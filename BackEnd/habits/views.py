from datetime import datetime, timedelta, time
from django.utils import timezone
from django.contrib.auth import authenticate, login
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from rest_framework import status, permissions, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Habit, HabitLog, UserProfile
from .serializers import (
    UserSerializer, RegisterSerializer, HabitSerializer, HabitLogSerializer, UserProfileSerializer
)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])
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
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])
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


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def profile_view(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    if request.method in ['PUT', 'PATCH']:
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(request.user).data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    return Response(UserProfileSerializer(profile).data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def test_sms_notification_view(request):
    user = request.user
    profile, _ = UserProfile.objects.get_or_create(user=user)
    today = timezone.localdate()

    habits = Habit.objects.filter(owner=user)
    logs = HabitLog.objects.filter(habit__in=habits, date=today, is_done=True)
    completed_ids = set(logs.values_list('habit_id', flat=True))
    incomplete_habits = [h for h in habits if h.id not in completed_ids]

    phone_display = f"{profile.phone_country_code} {profile.phone_number}".strip() if profile.phone_number else None

    if not profile.phone_number:
        return Response({
            'success': False,
            'message': 'No phone number configured. Please save your phone number in Profile Settings first.',
            'incomplete_count': len(incomplete_habits),
        }, status=status.HTTP_400_BAD_REQUEST)

    habit_names = [h.name for h in incomplete_habits]
    if habit_names:
        sms_text = (
            f"HabitFlow End-of-Day Alert: Hey {user.username}! You have {len(incomplete_habits)} uncompleted habit(s) "
            f"today: {', '.join(habit_names)}. Complete them before midnight to keep your streak! 🔥"
        )
    else:
        sms_text = (
            f"HabitFlow End-of-Day Alert: Great job {user.username}! All your habits for today are completed. "
            f"Your streak is glowing! 🎉"
        )

    return Response({
        'success': True,
        'simulated': True,
        'recipient_phone': phone_display,
        'sms_text': sms_text,
        'incomplete_habits': [{'id': h.id, 'name': h.name, 'icon': h.icon} for h in incomplete_habits],
        'incomplete_count': len(incomplete_habits),
        'timestamp': timezone.now().strftime('%Y-%m-%d %H:%M:%S')
    }, status=status.HTTP_200_OK)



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
            today = timezone.localdate()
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
                'description': habit.description,
                'icon': habit.icon,
                'reminder_enabled': habit.reminder_enabled,
                'reminder_time': habit.reminder_time.strftime('%H:%M') if habit.reminder_time else None,
                'created_at': habit.created_at,
                'logs': logs_dict
            })

        return Response(result, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='reminders/today')
    def today_reminders(self, request):
        today = timezone.localdate()
        current_time = timezone.localtime().time()
        habits = self.get_queryset()
        
        logs = HabitLog.objects.filter(habit__in=habits, date=today)
        log_map = {log.habit_id: log for log in logs}

        reminders_list = []
        for habit in habits:
            log = log_map.get(habit.id)
            is_done = log.is_done if log else False
            
            # Determine status: completed, missed, upcoming, or pending
            if is_done:
                status_str = 'completed'
            elif habit.reminder_enabled and habit.reminder_time:
                if habit.reminder_time <= current_time:
                    status_str = 'missed'
                else:
                    status_str = 'upcoming'
            else:
                status_str = 'pending'

            reminders_list.append({
                'id': habit.id,
                'name': habit.name,
                'description': habit.description,
                'icon': habit.icon,
                'reminder_enabled': habit.reminder_enabled,
                'reminder_time': habit.reminder_time.strftime('%H:%M') if habit.reminder_time else None,
                'is_done': is_done,
                'status': status_str,
            })

        # Sort: upcoming & missed first by time, then completed
        return Response(reminders_list, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='toggle')
    def toggle_log(self, request, pk=None):
        habit = self.get_object()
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
            defaults={'is_done': True, 'completed_at': timezone.now()}
        )

        if not created:
            log.is_done = not log.is_done
            log.completed_at = timezone.now() if log.is_done else None
            log.save()

        return Response({
            'habit': habit.id,
            'date': date_str,
            'is_done': log.is_done,
            'completed_at': log.completed_at
        }, status=status.HTTP_200_OK)


# ==========================================
# SUPERUSER / ADMIN ACCOUNTABILITY ENDPOINTS
# ==========================================

def calculate_user_risk(user, today, current_time):
    habits = list(user.habits.all())
    total_today = len(habits)
    if total_today == 0:
        return {
            'total_today': 0,
            'completed_today': 0,
            'completion_percentage': 0,
            'missed_habits': 0,
            'risk_level': 'LOW',
            'streak': 0
        }

    today_logs = {log.habit_id: log.is_done for log in HabitLog.objects.filter(habit__in=habits, date=today)}
    completed_today = sum(1 for h in habits if today_logs.get(h.id, False))
    
    missed_habits = 0
    for h in habits:
        is_done = today_logs.get(h.id, False)
        if not is_done and h.reminder_enabled and h.reminder_time and h.reminder_time <= current_time:
            missed_habits += 1

    completion_percentage = round((completed_today / total_today) * 100)

    # Streak calculation
    streak = 0
    for i in range(30):
        check_date = today - timedelta(days=i)
        day_logs = HabitLog.objects.filter(habit__in=habits, date=check_date, is_done=True)
        if day_logs.exists():
            streak += 1
        else:
            if i == 0:
                continue
            break

    # Risk level formula:
    # HIGH: completed < 50% or missed_habits >= 2 (if near evening or missed reminders)
    # MEDIUM: incomplete habits with 1 missed reminder or completed < 80%
    # LOW: 100% completed or on track with no missed reminders
    if completed_today == total_today:
        risk_level = 'LOW'
    elif missed_habits >= 2 or (total_today > 0 and completed_today == 0 and current_time >= time(17, 0)):
        risk_level = 'HIGH'
    elif missed_habits >= 1 or (completion_percentage < 50 and current_time >= time(14, 0)):
        risk_level = 'MEDIUM'
    else:
        risk_level = 'LOW'

    return {
        'total_today': total_today,
        'completed_today': completed_today,
        'completion_percentage': completion_percentage,
        'missed_habits': missed_habits,
        'risk_level': risk_level,
        'streak': streak
    }


@api_view(['GET'])
@permission_classes([permissions.IsAdminUser])
def admin_dashboard_view(request):
    users = User.objects.all()
    today = timezone.localdate()
    current_time = timezone.localtime().time()

    total_users = users.count()
    active_today = 0
    at_risk = 0
    completed_all = 0
    total_missed_habits = 0

    for user in users:
        stats = calculate_user_risk(user, today, current_time)
        if stats['total_today'] > 0:
            if stats['completed_today'] > 0:
                active_today += 1
            if stats['risk_level'] in ['HIGH', 'MEDIUM']:
                at_risk += 1
            if stats['total_today'] > 0 and stats['completed_today'] == stats['total_today']:
                completed_all += 1
            total_missed_habits += stats['missed_habits']

    return Response({
        'total_users': total_users,
        'active_today': active_today,
        'at_risk': at_risk,
        'completed_all': completed_all,
        'missed_habits': total_missed_habits
    })


@api_view(['GET'])
@permission_classes([permissions.IsAdminUser])
def admin_users_view(request):
    users = User.objects.all().order_by('-date_joined')
    today = timezone.localdate()
    current_time = timezone.localtime().time()

    user_list = []
    for user in users:
        stats = calculate_user_risk(user, today, current_time)
        
        # Calculate human-friendly last active
        last_active_str = "Never"
        if user.last_login:
            diff = timezone.now() - user.last_login
            if diff.total_seconds() < 3600:
                mins = max(1, int(diff.total_seconds() / 60))
                last_active_str = f"{mins} min ago"
            elif diff.total_seconds() < 86400:
                hours = int(diff.total_seconds() / 3600)
                last_active_str = f"{hours} hour{'s' if hours > 1 else ''} ago"
            else:
                days = int(diff.total_seconds() / 86400)
                last_active_str = f"{days} day{'s' if days > 1 else ''} ago"

        user_list.append({
            'id': user.id,
            'username': user.username,
            'name': user.get_full_name() or user.username,
            'email': user.email or 'No email provided',
            'is_staff': user.is_staff,
            'date_joined': user.date_joined.strftime('%b %d, %Y'),
            'last_active': last_active_str,
            'completed_today': stats['completed_today'],
            'total_today': stats['total_today'],
            'completion_percentage': stats['completion_percentage'],
            'streak': stats['streak'],
            'missed_habits': stats['missed_habits'],
            'risk_level': stats['risk_level']
        })

    return Response(user_list)


@api_view(['GET'])
@permission_classes([permissions.IsAdminUser])
def admin_user_detail_view(request, user_id):
    user = get_object_or_404(User, id=user_id)
    today = timezone.localdate()
    current_time = timezone.localtime().time()

    habits = list(user.habits.all())
    stats = calculate_user_risk(user, today, current_time)

    # 7-day weekly activity grid
    monday = today - timedelta(days=today.weekday())
    week_activity = []
    days_short = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    
    for i in range(7):
        day_date = monday + timedelta(days=i)
        day_logs = HabitLog.objects.filter(habit__in=habits, date=day_date, is_done=True)
        completed_count = day_logs.count()
        is_past_or_today = day_date <= today
        
        week_activity.append({
            'day': days_short[i],
            'date': day_date.strftime('%Y-%m-%d'),
            'day_num': day_date.day,
            'is_today': day_date == today,
            'is_past_or_today': is_past_or_today,
            'completed_count': completed_count,
            'total_habits': len(habits),
            'status': 'completed' if len(habits) > 0 and completed_count == len(habits) else (
                'partial' if completed_count > 0 else ('incomplete' if is_past_or_today else 'future')
            )
        })

    # Habit details
    today_logs = {log.habit_id: log.is_done for log in HabitLog.objects.filter(habit__in=habits, date=today)}
    habits_data = []
    for h in habits:
        is_done = today_logs.get(h.id, False)
        habits_data.append({
            'id': h.id,
            'name': h.name,
            'description': h.description,
            'icon': h.icon,
            'reminder_enabled': h.reminder_enabled,
            'reminder_time': h.reminder_time.strftime('%H:%M') if h.reminder_time else None,
            'today_done': is_done
        })

    return Response({
        'id': user.id,
        'username': user.username,
        'name': user.get_full_name() or user.username,
        'email': user.email or 'No email provided',
        'is_staff': user.is_staff,
        'date_joined': user.date_joined.strftime('%B %d, %Y'),
        'last_login': user.last_login.strftime('%b %d, %Y %I:%M %p') if user.last_login else 'Never',
        'stats': stats,
        'weekly_activity': week_activity,
        'habits': habits_data
    })
