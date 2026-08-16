from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from datetime import datetime, timedelta, time
from django.utils import timezone
from .models import Habit, HabitLog


class HabitFlowPlatformAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(username='alex', password='password123', email='alex@example.com')
        self.user2 = User.objects.create_user(username='sarah', password='password123', email='sarah@example.com')
        self.admin = User.objects.create_superuser(username='admin', password='adminpassword', email='admin@example.com')
        
        # Authenticate as user1 (alex)
        res = self.client.post('/api/auth/login/', {'username': 'alex', 'password': 'password123'})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.token1 = res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')

    def test_habits_and_reminders_crud(self):
        # 1. Create habit with reminder & icon
        res = self.client.post('/api/habits/', {
            'name': 'Drink Water',
            'description': 'Drink 8 glasses',
            'icon': '💧',
            'reminder_enabled': True,
            'reminder_time': '10:00'
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        habit_id = res.data['id']
        self.assertEqual(res.data['icon'], '💧')
        self.assertEqual(res.data['reminder_time'], '10:00:00')

        # 2. Get today's reminders
        res_reminders = self.client.get('/api/habits/reminders/today/')
        self.assertEqual(res_reminders.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_reminders.data), 1)
        self.assertEqual(res_reminders.data[0]['name'], 'Drink Water')

        # 3. Toggle completion
        today_str = timezone.localdate().strftime('%Y-%m-%d')
        res_toggle = self.client.post(f'/api/habits/{habit_id}/toggle/', {'date': today_str})
        self.assertEqual(res_toggle.status_code, status.HTTP_200_OK)
        self.assertTrue(res_toggle.data['is_done'])
        self.assertIsNotNone(res_toggle.data['completed_at'])

        # 4. Check reminders status is now 'completed'
        res_reminders2 = self.client.get('/api/habits/reminders/today/')
        self.assertEqual(res_reminders2.data[0]['status'], 'completed')

    def test_admin_accountability_permissions_and_stats(self):
        today_str = timezone.localdate().strftime('%Y-%m-%d')
        
        # User1 creates a habit
        self.client.post('/api/habits/', {'name': 'Exercise', 'icon': '🏃', 'reminder_enabled': True, 'reminder_time': '08:00'})

        # Non-staff user1 tries to access admin endpoints -> Must receive 403 Forbidden
        res_admin_dash = self.client.get('/api/admin/dashboard/')
        self.assertEqual(res_admin_dash.status_code, status.HTTP_403_FORBIDDEN)

        res_admin_users = self.client.get('/api/admin/users/')
        self.assertEqual(res_admin_users.status_code, status.HTTP_403_FORBIDDEN)

        # Authenticate as admin user
        admin_client = APIClient()
        res_login = admin_client.post('/api/auth/login/', {'username': 'admin', 'password': 'adminpassword'})
        self.assertEqual(res_login.status_code, status.HTTP_200_OK)
        self.assertTrue(res_login.data['user']['is_staff'])
        admin_client.credentials(HTTP_AUTHORIZATION=f'Bearer {res_login.data["access"]}')

        # Admin accesses admin dashboard -> 200 OK
        res_dash = admin_client.get('/api/admin/dashboard/')
        self.assertEqual(res_dash.status_code, status.HTTP_200_OK)
        self.assertIn('total_users', res_dash.data)
        self.assertIn('at_risk', res_dash.data)

        # Admin accesses user list -> 200 OK
        res_users = admin_client.get('/api/admin/users/')
        self.assertEqual(res_users.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res_users.data), 3)

        # Admin accesses user details
        res_detail = admin_client.get(f'/api/admin/users/{self.user1.id}/')
        self.assertEqual(res_detail.status_code, status.HTTP_200_OK)
        self.assertEqual(res_detail.data['username'], 'alex')
        self.assertIn('weekly_activity', res_detail.data)

    def test_user_profile_and_end_of_day_sms_notification(self):
        # 1. Fetch current profile
        res_profile = self.client.get('/api/auth/profile/')
        self.assertEqual(res_profile.status_code, status.HTTP_200_OK)
        self.assertEqual(res_profile.data['phone_number'], '')

        # 2. Try sending SMS without phone number -> Should fail with 400
        res_sms_fail = self.client.post('/api/notifications/test-sms/')
        self.assertEqual(res_sms_fail.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res_sms_fail.data['success'])

        # 3. Update phone number & preferences
        res_update = self.client.put('/api/auth/profile/', {
            'phone_number': '5551234567',
            'phone_country_code': '+1',
            'sms_notifications_enabled': True,
            'end_of_day_reminder_time': '20:30'
        })
        self.assertEqual(res_update.status_code, status.HTTP_200_OK)
        self.assertEqual(res_update.data['profile']['phone_number'], '5551234567')

        # 4. Create an uncompleted habit for today
        self.client.post('/api/habits/', {'name': 'Read Book', 'icon': '📚'})

        # 5. Send test SMS notification -> Should succeed
        res_sms_success = self.client.post('/api/notifications/test-sms/')
        self.assertEqual(res_sms_success.status_code, status.HTTP_200_OK)
        self.assertTrue(res_sms_success.data['success'])
        self.assertIn('Read Book', res_sms_success.data['sms_text'])
        self.assertEqual(res_sms_success.data['incomplete_count'], 1)

