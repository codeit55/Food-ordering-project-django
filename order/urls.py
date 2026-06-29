from rest_framework.routers import DefaultRouter
from .views import (
    OrderView,
    OrderItemView
)

router = DefaultRouter()

router.register(
    "orders",
    OrderView,
    basename="orders"
)

router.register(
    "order-items",
    OrderItemView
)

urlpatterns = router.urls