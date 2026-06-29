from django.urls import path
from .views import MenuItemView
from rest_framework.routers import DefaultRouter
router = DefaultRouter()
router.register("menu", MenuItemView, basename="menu")
urlpatterns = router.urls       