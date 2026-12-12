from django.db import models

class Flight(models.Model):

    flight_number = models.CharField(max_length=20)
    airline = models.CharField(max_length=100)
    departure_airport = models.CharField(max_length=100)
    arrival_airport = models.CharField(max_length=100)
    departure_time = models.DateTimeField()
    arrival_time = models.DateTimeField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    available_seats = models.PositiveIntegerField(default=0)

    STATUS_CHOICES = (
        ('on_time', 'On Time'),
        ('delayed', 'Delayed'),
        ('cancelled', 'Cancelled'),
    )

    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='on_time'
    )

    def __str__(self):
        return self.flight_number
