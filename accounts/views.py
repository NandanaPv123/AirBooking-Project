from rest_framework import generics
from rest_framework.permissions import IsAdminUser
from rest_framework.permissions import AllowAny
from .serializers import RegisterSerializer,ApprovalSerializer,PendingUserSerializer
from .models import User
from .tasks import send_approval_email


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class ApprovalView(generics.UpdateAPIView):
    queryset = User.objects.all()
    serializer_class = ApprovalSerializer
    permission_classes = [IsAdminUser]

    def perform_update(self, serializer):
        user = serializer.save()

        if user.approval_status == 'approved':
            send_approval_email.delay(user.email)
            

class PendingUsersView(generics.ListAPIView):
    serializer_class = PendingUserSerializer
    permission_classes = [IsAdminUser]
    
    def get_queryset(self):
        return User.objects.filter(approval_status='pending')
