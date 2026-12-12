from celery import shared_task
from django.core.mail import send_mail

@shared_task
def send_approval_email(user_email):
    send_mail(
        'Account Approved',
        'Congratulations! Your account has been approved.',
        'admin@gmail.com',
        [user_email],
        fail_silently=False,
    )