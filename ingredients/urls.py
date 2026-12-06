from django.urls import path
from .views import (
    IngredientListCreateView,
    IngredientDetailView,
    ExpiringIngredientsView,
    IngredientHistoryView
)

urlpatterns = [
    # CRUD
    path('', IngredientListCreateView.as_view(), name='ingredients'),
    path('<int:pk>/', IngredientDetailView.as_view(), name='ingredient-detail'),

    # Expiration alerts
    path('expiring/', ExpiringIngredientsView.as_view(), name='expiring-ingredients'),

    # History
    path('history/', IngredientHistoryView.as_view(), name='ingredient-history'),
]
