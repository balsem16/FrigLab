
from django.conf import settings
from django.db import models


class ShoppingItem(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="shopping_items"
    )

    name = models.CharField(max_length=120)

    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=1
    )

    unit = models.CharField(
        max_length=30,
        blank=True,
        default="pièce"
    )

    estimated_price = models.DecimalField(
        max_digits=10,
        decimal_places=3,
        null=True,
        blank=True
    )

    is_purchased = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["is_purchased", "-created_at"]

    def __str__(self):
        return self.name

