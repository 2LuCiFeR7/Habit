from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Habit, HabitLog, UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    end_of_day_reminder_time = serializers.TimeField(format='%H:%M', required=False, allow_null=True)

    class Meta:
        model = UserProfile
        fields = [
            'phone_number', 'phone_country_code',
            'sms_notifications_enabled', 'end_of_day_reminder_time'
        ]


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'is_staff', 'is_superuser',
            'date_joined', 'last_login', 'profile'
        ]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    email = serializers.EmailField(required=False, allow_blank=True)
    phone_number = serializers.CharField(required=False, allow_blank=True, write_only=True)
    phone_country_code = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'phone_number', 'phone_country_code']

    def create(self, validated_data):
        phone_number = validated_data.pop('phone_number', '')
        phone_country_code = validated_data.pop('phone_country_code', '+1')
        
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        if phone_number:
            user.profile.phone_number = phone_number
            user.profile.phone_country_code = phone_country_code or '+1'
            user.profile.save()
        return user



class HabitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Habit
        fields = [
            'id', 'name', 'description', 'icon',
            'reminder_enabled', 'reminder_time', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class HabitLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = HabitLog
        fields = ['id', 'habit', 'date', 'is_done', 'completed_at', 'created_at']
        read_only_fields = ['id', 'created_at']
