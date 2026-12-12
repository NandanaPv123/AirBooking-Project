from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )
    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Email already exists"
            )
        return value

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class ApprovalSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=['approval_status']

class CustomTokenSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        if self.user.approval_status != 'approved':
            raise serializers.ValidationError(
                "Your account is not approved yet."
            )

        return data

class PendingUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'approval_status']