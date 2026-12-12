from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'approval_status', 'is_staff')
    list_filter = ('approval_status', 'is_staff')

    fieldsets = UserAdmin.fieldsets + (
        ('Approval Details', {'fields': ('approval_status',)}),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Approval Details', {'fields': ('approval_status',)}),
    )


admin.site.register(User, CustomUserAdmin)


