from django.shortcuts import render

# Create your views here.
from rest_framework.viewsets import ModelViewSet
from .serializers import MenuItemSerializer
from .models import MenuItem
from .permissions import IsAdminOrReadOnly
class MenuItemView(ModelViewSet):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer

    permission_classes = [IsAdminOrReadOnly]
    
