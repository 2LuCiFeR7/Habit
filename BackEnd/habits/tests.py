from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from datetime import datetime, timedelta
from .models import Habit, HabitLog


class HabitTrackerAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(username='testuser1', password='password123')
        self.user2 = User.objects.create_user(username='testuser2', password='password123')
        
        # Authenticate as user1
        res = self.client.post('/api/auth/login/', {'username': 'testuser1', 'password': 'password123'})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.token = res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token}')

    def test_habit_crud_and_privacy(self):
        # 1. Create habit for user1
        res = self.client.post('/api/habits/', {'name': 'Drink Water'})
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        habit1_id = res.data['id']

        # 2. Get habits for user1
        res = self.client.get('/api/habits/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['name'], 'Drink Water')

        # 3. User2 should not see user1's habit
        client2 = APIClient()
        res2 = client2.post('/api/auth/login/', {'username': 'testuser2', 'password': 'password123'})
        client2.credentials(HTTP_AUTHORIZATION=f'Bearer {res2.data["access"]}')
        
        res_u2 = client2.get('/api/habits/')
        self.assertEqual(res_u2.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_u2.data), 0)

        # 4. User2 cannot toggle user1's habit
        res_u2_toggle = client2.post(f'/api/habits/{habit1_id}/toggle/', {'date': '2026-08-14'})
        self.assertEqual(res_u2_toggle.status_code, status.HTTP_404_NOT_FOUND)

        # 5. User1 toggles completion on 2026-08-14
        res_toggle1 = self.client.post(f'/api/habits/{habit1_id}/toggle/', {'date': '2026-08-14'})
        self.assertEqual(res_toggle1.status_code, status.HTTP_200_OK)
        self.assertTrue(res_toggle1.data['is_done'])

        # Toggle back to false
        res_toggle2 = self.client.post(f'/api/habits/{habit1_id}/toggle/', {'date': '2026-08-14'})
        self.assertEqual(res_toggle2.status_code, status.HTTP_200_OK)
        self.assertFalse(res_toggle2.data['is_done'])

        # Toggle back to true
        self.client.post(f'/api/habits/{habit1_id}/toggle/', {'date': '2026-08-14'})

        # 6. Check weekly summary for requested date
        res_week = self.client.get('/api/habits/week/?start=2026-08-10')
        self.assertEqual(res_week.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_week.data), 1)
        self.assertTrue(res_week.data[0]['logs']['2026-08-14'])
        self.assertFalse(res_week.data[0]['logs']['2026-08-10'])

        # 7. Delete habit
        res_del = self.client.delete(f'/api/habits/{habit1_id}/')
        self.assertEqual(res_del.status_code, status.HTTP_204_NO_CONTENT)

        # Verify list is empty
        res_list_after = self.client.get('/api/habits/')
        self.assertEqual(len(res_list_after.data), 0)
