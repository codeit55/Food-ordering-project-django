from django.db import models

# Create your models here.
from django.contrib.auth.models import User
from menu.models import MenuItem

class Order(models.Model):

    STATUS_CHOICE = (
        ("pending", "Pending"),
        ("preparing", "Preparing"),
        ("completed", "Completed"),
    )

    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="order")
    status = models.CharField(max_length=20, choices=STATUS_CHOICE, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)
    total_price = models.DecimalField(max_digits=5, decimal_places=2)

class OrderItem(models.Model):

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="orderitem")
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name="orderitem")
    quantity = models.IntegerField()
    price = models.DecimalField(max_digits=5, decimal_places=2)


    