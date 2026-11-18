
from rest_framework.routers import DefaultRouter

from .views import ShoppingItemViewSet


router = DefaultRouter()

router.register(
    r"shopping-items",
    ShoppingItemViewSet,
    basename="shopping-item"
)

urlpatterns = router.urls
