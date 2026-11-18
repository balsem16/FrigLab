from django.db import models
from django.contrib.auth.models import User


class Ingredient(models.Model):

    CATEGORY_CHOICES = [
        ("fruits", "Fruits"),
        ("vegetables", "Légumes"),
        ("dairy", "Produits laitiers"),
        ("meat", "Viandes"),
        ("fish", "Poissons"),
        ("grains", "Céréales"),
        ("other", "Autres"),
    ]

    FRESHNESS_CHOICES = [
        ("fresh", "Fresh"),
        ("medium", "Medium"),
        ("poor", "Poor"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES,
        default="other"
    )
    quantity = models.FloatField(default=1)
    unit = models.CharField(max_length=50, blank=True)
    expiration_date = models.DateField(null=True, blank=True)
    freshness = models.CharField(
        max_length=20,
        choices=FRESHNESS_CHOICES,
        null=True,
        blank=True
    )
    confidence_score = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.name


class IngredientHistory(models.Model):

    ACTION_CHOICES = [
        ("created", "Added"),
        ("updated", "Updated"),
        ("deleted", "Deleted"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    ingredient = models.ForeignKey(
        Ingredient,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    ingredient_name = models.CharField(max_length=100)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.ingredient_name} - {self.action}"
