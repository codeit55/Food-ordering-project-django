from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from .serializers import RegisterSerializer
from rest_framework.response import Response
from rest_framework import status

class RegisterView(APIView):
    def post(self, request):
        serializers = RegisterSerializer(data = request.data)
        if serializers.is_valid():
            serializers.save()

            return Response({"message" : "User created successfully"}, status = status.HTTP_201_CREATED)
        
        return Response(serializers.errors, status = status.HTTP_400_BAD_REQUEST)