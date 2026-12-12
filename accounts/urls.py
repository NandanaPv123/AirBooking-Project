from django.urls import path
from .views import RegisterView,ApprovalView,PendingUsersView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('approve/<int:pk>/',ApprovalView.as_view(),name='approve-user'),
    path('pending-users/', PendingUsersView.as_view(), name='pending-users'),
]